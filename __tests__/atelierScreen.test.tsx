import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DEFAULT_PROGRESS, type AtelierProgress } from '../src/features/atelier/stations';
import { AtelierScreen } from '../src/screens/AtelierScreen';
import { demoHistory } from '../src/services/practice';
import { stationColor } from '../src/theme/theme';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { memoryStore } from '../test-utils/memoryStore';

const TODAY = '2026-10-30';

async function mount(progress: AtelierProgress = DEFAULT_PROGRESS, history = demoHistory(TODAY)) {
  const cb = { onSelect: jest.fn(), onStartDefi: jest.fn(), onOpenProfile: jest.fn() };
  await render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
      <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
        <AtelierScreen progress={progress} history={history} today={TODAY} sealProgress={0.72} initial="A" {...cb} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return cb;
}

describe('AtelierScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('en-tête : titre et Sceau', async () => {
    const cb = await mount();
    expect(screen.getByRole('header', { name: 'Atelier' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Profil' }));
    expect(cb.onOpenProfile).toHaveBeenCalled();
  });

  it('6 stations avec progression, verrou et sélection', async () => {
    await mount();
    for (const name of ['Souffle, 3 sur 3', 'Silence, 2 sur 4', 'Structure, 1 sur 4', 'Rythme, 0 sur 3', 'Intonation, 0 sur 3, verrouillée', 'Impro, 0 sur 3, verrouillée']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: 'Silence, 2 sur 4' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(StyleSheet.flatten(screen.getByTestId('station-selected').props.style).borderColor).toBe(stationColor.silence);
    expect(screen.getByText('2/4')).toBeTruthy();
  });

  it('station débloquée : cran + sélection ; verrouillée : impact seul', async () => {
    const cb = await mount();
    await fireEvent.press(screen.getByRole('button', { name: 'Structure, 1 sur 4' }));
    expect(cb.onSelect).toHaveBeenCalledWith('structure');
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Light);
    await fireEvent.press(screen.getByRole('button', { name: 'Intonation, 0 sur 3, verrouillée' }));
    expect(cb.onSelect).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Rigid);
  });

  it('défis de la station : statuts, titres, durées', async () => {
    await mount();
    expect(screen.getAllByTestId('defi-done')).toHaveLength(2);
    expect(screen.getAllByTestId('defi-current')).toHaveLength(1);
    expect(screen.getAllByTestId('defi-upcoming')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Pause avant la chute, en cours, 90 secondes' })).toBeTruthy();
    expect(screen.getByText('Le silence qui conclut')).toBeTruthy();
    expect(screen.getAllByText('90 s')).toHaveLength(2);
  });

  it('défi en cours ou fait : lance ; à venir : impact seul', async () => {
    const cb = await mount();
    await fireEvent.press(screen.getByRole('button', { name: 'Le silence qui conclut, verrouillé, 90 secondes' }));
    expect(cb.onStartDefi).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Pause avant la chute, en cours, 90 secondes' }));
    expect(cb.onStartDefi).toHaveBeenCalledWith({ station: 'silence', index: 2 });
    await fireEvent.press(screen.getByRole('button', { name: 'Trois silences de 2 s, fait, 60 secondes' }));
    expect(cb.onStartDefi).toHaveBeenLastCalledWith({ station: 'silence', index: 0 });
  });

  it('Mémoire : 3 prises, dates courtes, signature et score', async () => {
    await mount();
    expect(screen.getByText('Mémoire')).toBeTruthy();
    expect(screen.getByText('Hier')).toBeTruthy();
    expect(screen.getByText('24 oct.')).toBeTruthy();
    expect(screen.getByText('84')).toBeTruthy();
    const sig = screen.getAllByTestId('memory-signature');
    expect(sig).toHaveLength(3);
    expect(sig[0].children).toHaveLength(28);
  });

  it('Mémoire vide : carte « Aucune prise enregistrée » (013)', async () => {
    await mount(DEFAULT_PROGRESS, []);
    expect(screen.getByTestId('memory')).toBeTruthy();
    expect(screen.getByTestId('memory-empty')).toBeTruthy();
    expect(screen.getByText('Aucune prise enregistrée')).toBeTruthy();
  });
});
