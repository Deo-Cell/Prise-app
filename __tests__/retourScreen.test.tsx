import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { demoAnalysis } from '../src/features/prise/analysis';
import { buildResult } from '../src/features/prise/transcript';
import { RetourScreen } from '../src/screens/RetourScreen';
import { CoachSheet } from '../src/screens/CoachSheet';
import { TranscriptSheet } from '../src/screens/TranscriptSheet';
import { fontHeight } from '../src/theme/theme';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { StyleSheet } from 'react-native';
import { coachFixture } from '../test-utils/coachFixture';
import { memoryStore } from '../test-utils/memoryStore';

jest.useFakeTimers();

const TOPIC = 'Racontez le jour où vous avez surmonté votre plus grande peur.';
const result = demoAnalysis({ elapsedSec: 96, durationSec: 120 });

async function mount({ uri = 'file:///prise.m4a' as string | null, prepSeen = false, r = result } = {}) {
  const cb = { onAgain: jest.fn(), onNext: jest.fn(), onHelp: jest.fn(), onTranscript: jest.fn(), onCoach: jest.fn() };
  await render(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
      <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
        <RetourScreen prise={{ topic: TOPIC, durationSec: 120, level: 3 }} result={r} uri={uri} prepSeen={prepSeen} {...cb} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return cb;
}

describe('RetourScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('prise muette (011, barème 012) : Partition vide, score 0, déclic du Point', async () => {
    await mount({ r: buildResult({ tokens: [], envelope: [], elapsedSec: 30, durationSec: 120 }) });
    expect(screen.getByTestId('score').props.children).toBe(0);
    expect(screen.getByText('Il manque votre Point.')).toBeTruthy();
    expect(screen.queryAllByTestId('bar')).toHaveLength(0);
  });

  it('vrais mots (011) : une barre par mot, un repère par tic', async () => {
    const tokens = 'Du coup euh je pense que la lecture rend libre voilà'.split(' ').map((text, i) => ({ text, start: i * 0.5, end: i * 0.5 + 0.4 }));
    const r = buildResult({ tokens, envelope: [], elapsedSec: 20, durationSec: 20 });
    await mount({ r });
    expect(screen.getAllByTestId('bar')).toHaveLength(r.words.length);
    expect(r.tics).toBe(3);
    expect(screen.getAllByLabelText(/^tic /)).toHaveLength(3);
  });

  it('sujet, score /100 et phrase-déclic', async () => {
    await mount();
    expect(screen.getByText(TOPIC)).toBeTruthy();
    expect(screen.getByTestId('score').props.children).toBe(result.score);
    expect(screen.getByText('/100')).toBeTruthy();
    expect(screen.getByText('Il manque la conclusion : revenez au Point.')).toBeTruthy();
  });

  it('capsules : 3 présentes, Point final absent et pulsant', async () => {
    await mount();
    for (const name of ['Point, présent', 'Raison, présent', 'Exemple, présent', 'Point final, absent']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
    expect(screen.getAllByTestId('capsule-absent')).toHaveLength(1);
  });

  it('capsule absente : bulle magenta 2,2 s + impact ; présente : bulle + effleurement', async () => {
    await mount();
    await fireEvent.press(screen.getByRole('button', { name: 'Point final, absent' }));
    expect(screen.getByTestId('capsule-bubble').props.children).toBe('Point final · Redites l’idée, plus fort.');
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith(Haptics.ImpactFeedbackStyle.Rigid);
    await act(async () => jest.advanceTimersByTime(2_300));
    expect(screen.queryByTestId('capsule-bubble')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Raison, présent' }));
    expect(screen.getByTestId('capsule-bubble').props.children).toBe('Raison · Pourquoi c’est vrai.');
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });

  it('« ? » : anneau tant que la feuille n’a jamais été vue, ouvre la feuille', async () => {
    const cb = await mount();
    expect(screen.getByTestId('prep-hint')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Méthode PREP' }));
    expect(cb.onHelp).toHaveBeenCalled();
  });

  it('feuille déjà vue : pas d’anneau', async () => {
    await mount({ prepSeen: true });
    expect(screen.queryByTestId('prep-hint')).toBeNull();
  });

  it('Partition : bande, une barre par mot, 3 repères, karaoké au début', async () => {
    await mount();
    expect(screen.getAllByTestId('bar')).toHaveLength(result.words.length);
    expect(screen.getAllByRole('button', { name: /^tic / })).toHaveLength(3);
    expect(screen.getByText('Le')).toBeTruthy();
    expect(screen.getByText('jour')).toBeTruthy();
  });

  it('Réécouter : libellé avec la durée, puis « Pause » pendant la lecture', async () => {
    await mount();
    await fireEvent.press(screen.getByText('Réécouter · 1:36'));
    expect(screen.getByText('Pause')).toBeTruthy();
  });

  it('sans enregistrement : Réécouter indisponible', async () => {
    await mount({ uri: null });
    const btn = screen.getByRole('button', { name: 'Réécouter · 1:36' });
    expect(btn.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(btn);
    expect(screen.queryByText('Pause')).toBeNull();
  });

  it('repère de tic : bulle « euh » puis disparition', async () => {
    await mount();
    await fireEvent.press(screen.getByRole('button', { name: 'tic euh' }));
    expect(screen.getByTestId('tic-bubble').props.children).toBe('« euh »');
    await act(async () => jest.advanceTimersByTime(20_000));
    expect(screen.queryByTestId('tic-bubble')).toBeNull();
  });

  it('Transcription, Reprendre, Sujet suivant', async () => {
    const cb = await mount();
    await fireEvent.press(screen.getByText('Transcription'));
    expect(cb.onTranscript).toHaveBeenCalledWith(result.words);
    await fireEvent.press(screen.getByLabelText('Reprendre'));
    expect(cb.onAgain).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Sujet suivant'));
    expect(cb.onNext).toHaveBeenCalled();
  });
});

describe('Retour — Coach (012)', () => {
  it('sans coach : pas de bouton « Coach »', async () => {
    await mount();
    expect(screen.queryByText('Coach')).toBeNull();
  });

  it('avec coach : bouton magenta d’un mot, ouvre la feuille avec le verdict', async () => {
    const coach = coachFixture();
    const cb = await mount({ r: { ...result, coach } });
    const btn = screen.getByText('Coach');
    expect(StyleSheet.flatten(btn.props.style).color).toBe('#F0509A');
    await fireEvent.press(btn);
    expect(cb.onCoach).toHaveBeenCalledWith(coach);
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });
});

describe('CoachSheet (012)', () => {
  it('critique, éléments de réponse, version corrigée balisée, suggestions', async () => {
    await render(
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
          <CoachSheet coach={coachFixture()} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
    expect(screen.getByTestId('coach-critique').props.children).toBe(coachFixture().critique);
    expect(screen.getAllByTestId('coach-axis')).toHaveLength(2);
    expect(screen.getAllByTestId('coach-suggestion')).toHaveLength(2);
    const tags = screen.getAllByTestId('coach-tag');
    expect(tags.map((t) => t.props.children)).toEqual(['Point ', 'Raison ', 'Exemple ', 'Point final ']);
    expect(StyleSheet.flatten(tags[0].props.style).color).toBe('#F0509A');
  });

  it('sans axes ni suggestions : sections masquées', async () => {
    await render(
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
          <CoachSheet coach={coachFixture({ axes: [], suggestions: [] })} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
    expect(screen.queryByText('Éléments de réponse')).toBeNull();
    expect(screen.queryByText('Suggestions')).toBeNull();
  });
});

describe('Retour — finitions (009)', () => {
  it('prise courte (12 s / 120) : onde dense de 62 barres et 3 repères de tics', async () => {
    await mount({ r: demoAnalysis({ elapsedSec: 12, durationSec: 120 }) });
    expect(screen.getAllByTestId('bar')).toHaveLength(62);
    expect(screen.getAllByRole('button', { name: /^tic / })).toHaveLength(3);
  });

  it('score et lettres PREP : interligne ≥ hauteur de police', async () => {
    await mount();
    const score = StyleSheet.flatten(screen.getByTestId('score').props.style);
    expect(score.lineHeight).toBeGreaterThanOrEqual(fontHeight * score.fontSize);
    for (const l of ['P', 'R', 'E', '?']) {
      const st = StyleSheet.flatten(screen.getAllByText(l)[0].props.style);
      expect(st.lineHeight).toBeGreaterThanOrEqual(fontHeight * st.fontSize);
      expect(st.includeFontPadding).toBe(false);
    }
  });
});

describe('TranscriptSheet', () => {
  it('texte intégral, tics soulignés', async () => {
    await render(
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={memoryStore({ theme: 'dark' }).store}>
          <TranscriptSheet words={result.words} />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
    const tics = screen.getAllByTestId('transcript-tic');
    expect(tics).toHaveLength(3);
    expect(tics[0].props.style).toMatchObject({ textDecorationLine: 'underline' });
  });
});
