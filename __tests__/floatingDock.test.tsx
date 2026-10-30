import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { size } from '../src/theme/theme';
import { FloatingDock } from '../src/ui/FloatingDock';
import { memoryStore } from '../test-utils/memoryStore';

const TABS = [
  { key: 'today', label: 'Aujourd’hui' },
  { key: 'atelier', label: 'Atelier' },
] as const;

async function mount(onChange = jest.fn()) {
  await render(
    <GestureHandlerRootView>
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
      <ThemeProvider store={memoryStore().store}>
        <FloatingDock tabs={TABS} active="today" onChange={onChange} visible />
      </ThemeProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
  return onChange;
}

describe('FloatingDock', () => {
  beforeEach(() => jest.clearAllMocks());

  it('affiche deux onglets, l’actif sélectionné', async () => {
    await mount();
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(2);
    expect(screen.getByRole('tab', { name: 'Aujourd’hui' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByRole('tab', { name: 'Atelier' }).props.accessibilityState).toMatchObject({ selected: false });
  });

  it('toucher l’onglet inactif : effleurement + changement', async () => {
    const onChange = await mount();
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    expect(onChange).toHaveBeenCalledWith('atelier');
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });

  it('toucher l’onglet actif : sans effet', async () => {
    const onChange = await mount();
    await fireEvent.press(screen.getByRole('tab', { name: 'Aujourd’hui' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('affiche la lentille d’onglet (recette hors iOS 26)', async () => {
    await mount();
    expect(screen.getByTestId('dock-lens')).toBeTruthy();
  });

  it('libellés remontés du jeton dockLabelLift (métrique Outfit), centrés à mi-hauteur', async () => {
    expect(size.dockLabelLift).toBeGreaterThan(0);
    await mount();
    for (const label of ['Aujourd’hui', 'Atelier']) {
      const style = StyleSheet.flatten(screen.getByText(label).props.style);
      expect(style.transform).toEqual([{ translateY: -size.dockLabelLift }]);
      expect(style.includeFontPadding).toBe(false);
    }
  });
});
