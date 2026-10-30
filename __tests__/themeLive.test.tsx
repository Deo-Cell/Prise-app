import { act, render, screen } from '@testing-library/react-native';
import { Appearance, AppState, Text, type AppStateStatus, type ColorSchemeName } from 'react-native';
import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { memoryStore } from '../test-utils/memoryStore';

type Listener = (p: { colorScheme: ColorSchemeName }) => void;

let system: ColorSchemeName = 'light';
let appearanceListener: Listener | null = null;
let appStateListener: ((s: AppStateStatus) => void) | null = null;
const removeAppearance = jest.fn();

beforeEach(() => {
  system = 'light';
  jest.spyOn(Appearance, 'getColorScheme').mockImplementation(() => system);
  jest.spyOn(Appearance, 'addChangeListener').mockImplementation((l) => {
    appearanceListener = l as Listener;
    return { remove: removeAppearance } as never;
  });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_e, l) => {
    appStateListener = l as (s: AppStateStatus) => void;
    return { remove: jest.fn() } as never;
  });
});

afterEach(() => jest.restoreAllMocks());

function Probe() {
  return <Text testID="scheme">{useTheme().scheme}</Text>;
}

async function mount(theme: 'system' | 'dark' | 'light' = 'system') {
  const view = await render(
    <ThemeProvider store={memoryStore({ theme }).store}>
      <Probe />
    </ThemeProvider>,
  );
  await act(async () => {});
  return view;
}

const scheme = () => screen.getByTestId('scheme').props.children;

describe('thème en temps réel', () => {
  it('Système : suit l’apparence iOS au démarrage', async () => {
    await mount();
    expect(scheme()).toBe('light');
  });

  it('Système : applique le changement iOS immédiatement', async () => {
    await mount();
    await act(async () => appearanceListener?.({ colorScheme: 'dark' }));
    expect(scheme()).toBe('dark');
  });

  it('Système : relit l’apparence au retour au premier plan', async () => {
    await mount();
    system = 'dark';
    await act(async () => appStateListener?.('active'));
    expect(scheme()).toBe('dark');
  });

  it('Sombre forcé : ignore iOS', async () => {
    await mount('dark');
    await act(async () => appearanceListener?.({ colorScheme: 'light' }));
    expect(scheme()).toBe('dark');
  });

  it('se désabonne au démontage', async () => {
    const view = await mount();
    await view.unmount();
    expect(removeAppearance).toHaveBeenCalled();
  });
});
