import { act, render, screen } from '@testing-library/react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppTabs } from '../src/navigation/AppTabs';
import { SessionActionsProvider } from '../src/navigation/session';
import { tabIcon } from '../src/navigation/tabIcons';
import { MockAuthService } from '../src/services/auth';
import { ServicesProvider } from '../src/services/ServicesProvider';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { memoryPractice } from '../test-utils/memoryPractice';
import { memoryStore } from '../test-utils/memoryStore';

const glass = (on: boolean) => {
  (isLiquidGlassAvailable as jest.Mock).mockReturnValue(on);
  (isGlassEffectAPIAvailable as jest.Mock).mockReturnValue(on);
};

async function mount() {
  const { store } = memoryStore();
  const actions = { signOut: jest.fn(async () => undefined), deleteAccount: jest.fn(async () => ({ ok: true }) as const), startPrise: jest.fn() };
  const view = await render(
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={store}>
          <ServicesProvider overrides={{ store, auth: new MockAuthService({ latencyMs: 0 }), practice: memoryPractice().practice }}>
            <SessionActionsProvider value={actions}>
              <NavigationContainer>
                <AppTabs />
              </NavigationContainer>
            </SessionActionsProvider>
          </ServicesProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
  return view;
}

describe('AppTabs', () => {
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
    ['Today', false, 'today.png'],
    ['Today', true, 'today-selected.png'],
    ['Atelier', false, 'atelier.png'],
    ['Atelier', true, 'atelier-selected.png'],
  ] as const)('%s focused=%s ⇒ %s, teintée par iOS', (tab, focused, file) => {
    expect(tabIcon(tab, focused)).toEqual({
      type: 'image',
      source: require(`../assets/icons/${file}`),
      tinted: true,
    });
  });

  it('contour au repos ≠ plein à la sélection', () => {
    for (const tab of ['Today', 'Atelier'] as const) {
      expect(tabIcon(tab, true)).not.toEqual(tabIcon(tab, false));
    }
  });
});

