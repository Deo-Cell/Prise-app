import { act, render, renderHook, screen } from '@testing-library/react-native';
import * as GlassEffect from 'expo-glass-effect';
import { AccessibilityInfo, Platform, StyleSheet, Text } from 'react-native';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { dark } from '../src/theme/theme';
import { Glass } from '../src/ui/Glass';
import { useGlassMode } from '../src/ui/glassMode';
import { memoryStore } from '../test-utils/memoryStore';

const available = GlassEffect.isLiquidGlassAvailable as jest.Mock;
const apiAvailable = GlassEffect.isGlassEffectAPIAvailable as jest.Mock;

function setup({ glass, reduce }: { glass: boolean; reduce: boolean }) {
  available.mockReturnValue(glass);
  apiAvailable.mockReturnValue(glass);
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(reduce);
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove: jest.fn() } as never);
}

const originalOS = Platform.OS;
beforeEach(() => Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true }));
afterEach(() => {
  Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
  jest.restoreAllMocks();
});

describe('useGlassMode', () => {
  it.each([
    [{ glass: true, reduce: false }, 'native'],
    [{ glass: false, reduce: false }, 'recipe'],
    [{ glass: true, reduce: true }, 'opaque'],
  ] as const)('%o ⇒ %s', async (env, expected) => {
    setup(env);
    const { result } = await renderHook(() => useGlassMode());
    await act(async () => {});
    expect(result.current).toBe(expected);
  });
});

describe('Glass selon le mode', () => {
  const mount = async (level: 'thin' | 'thick' = 'thick') => {
    await render(
      <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
        <Glass level={level}>
          <Text>contenu</Text>
        </Glass>
      </ThemeProvider>,
    );
    await act(async () => {});
  };

  it('iOS 26 : les cartes gardent la recette flou + matière, sans liseré (005)', async () => {
    setup({ glass: true, reduce: false });
    await mount('thin');
    expect(screen.queryByTestId('glass-native')).toBeNull();
    expect(screen.getByTestId('blur').props.intensity).toBe(40);
    expect(screen.getByTestId('gradient')).toBeTruthy();
    expect(screen.queryByTestId('glass-specular')).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId('glass').props.style).borderColor).toBe(dark.cardBorder);
  });

  it('opaque : aplat sheet', async () => {
    setup({ glass: true, reduce: true });
    await mount('thin');
    expect(screen.queryByTestId('glass-native')).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId('glass-fill').props.style).backgroundColor).toBe(dark.sheet);
  });

  it('recette : flou + dégradé', async () => {
    setup({ glass: false, reduce: false });
    await mount('thin');
    expect(screen.getByTestId('blur')).toBeTruthy();
    expect(screen.getByTestId('gradient')).toBeTruthy();
  });
});
