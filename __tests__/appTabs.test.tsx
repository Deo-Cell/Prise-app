import { act, screen } from '@testing-library/react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { TAB_ICONS } from '../src/navigation/tabIcons';
import { MockAuthService } from '../src/services/auth';
import { memoryPractice } from '../test-utils/memoryPractice';
import { memoryStore } from '../test-utils/memoryStore';
import { renderApp } from '../test-utils/renderApp';

jest.useFakeTimers();

const glass = (on: boolean) => {
  (isLiquidGlassAvailable as jest.Mock).mockReturnValue(on);
  (isGlassEffectAPIAvailable as jest.Mock).mockReturnValue(on);
};

const session = { method: 'biometric' as const, token: 'local-x', createdAt: '2026-10-27T00:00:00.000Z' };
const profile = { firstName: 'Alex', createdAt: '2026-10-27T00:00:00.000Z' };

// Onglets (src/app/(tabs)/_layout.tsx) : application connectée, après le splash.
async function mount() {
  const { store } = memoryStore({ session, profile });
  const view = await renderApp({
    store,
    overrides: { store, auth: new MockAuthService({ latencyMs: 0 }), practice: memoryPractice().practice },
  });
  await act(async () => {});
  await act(async () => jest.advanceTimersByTime(2700));
  await act(async () => {});
  return view;
}

describe('onglets', () => {
  afterEach(() => glass(false));

  it('sans Liquid Glass : Dock 003 avec 2 onglets (Q1 : B)', async () => {
    glass(false);
    await mount();
    expect(screen.getByTestId('dock')).toBeTruthy();
    expect(screen.getAllByRole('tab').map((t) => t.props.accessibilityLabel)).toEqual(['Aujourd’hui', 'Atelier']);
    expect(screen.getByTestId('today')).toBeTruthy();
  });

  it('iOS 26 : barre système, pas de Dock dessiné', async () => {
    glass(true);
    const view = await mount();
    expect(screen.queryByTestId('dock')).toBeNull();
    expect(screen.getByTestId('today')).toBeTruthy();
    const json = JSON.stringify(view.toJSON());
    expect(json).toContain('Aujourd’hui');
    expect(json).toContain('Atelier');
  });
});

describe('icônes de la barre système (006)', () => {
  it.each([
    ['index', 'today'],
    ['atelier', 'atelier'],
  ] as const)('%s : contour au repos, plein à la sélection', (tab, file) => {
    expect(TAB_ICONS[tab]).toEqual({
      default: require(`../assets/icons/${file}.png`),
      selected: require(`../assets/icons/${file}-selected.png`),
    });
    expect(TAB_ICONS[tab].default).not.toEqual(TAB_ICONS[tab].selected);
  });
});
