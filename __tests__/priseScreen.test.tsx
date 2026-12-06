import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { AppState, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PriseScreen } from '../src/screens/PriseScreen';
import { ServicesProvider } from '../src/services/ServicesProvider';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { fakeMic } from '../test-utils/fakeMic';
import { memoryStore } from '../test-utils/memoryStore';

jest.useFakeTimers();

const ExpoAudio = jest.requireMock('expo-audio') as { useAudioPlayer: () => unknown };

const TOPIC = 'Défendez une idée impopulaire que vous croyez juste.';

async function mount({ durationSec = 120, permission = 'granted' }: { durationSec?: number; permission?: 'granted' | 'denied' } = {}) {
  const mic = fakeMic(permission);
  const onFinish = jest.fn();
  const { store } = memoryStore();
  await render(
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={store}>
          <ServicesProvider overrides={{ store, mic }}>
            <PriseScreen params={{ topic: TOPIC, durationSec, level: 3 }} onFinish={onFinish} />
          </ServicesProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
  return { mic, onFinish };
}

const clock = () => screen.getByTestId('prise-clock').props.children;
const tick = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

describe('PriseScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('départ : sujet, 0:00 « sur 2:00 », points éteints, impact, micro démarré', async () => {
    const { mic } = await mount();
    expect(screen.getByText(TOPIC)).toBeTruthy();
    expect(clock()).toBe('0:00');
    expect(screen.getByText('sur 2:00')).toBeTruthy();
    expect(screen.getAllByTestId('prep-dot-off')).toHaveLength(4);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Rigid);
    expect(mic.start).toHaveBeenCalled();
  });

  it('le chrono avance et les points PREP s’allument au fil de la prise', async () => {
    await mount();
    await tick(20_000);
    expect(clock()).toBe('0:20');
    expect(screen.getAllByTestId('prep-dot-on')).toHaveLength(1);
    await tick(40_000);
    expect(screen.getAllByTestId('prep-dot-on')).toHaveLength(2);
    await tick(10_000);
    expect(screen.getAllByTestId('prep-dot-on')).toHaveLength(3);
  });

  it('pause : chrono figé, « En pause », micro suspendu ; reprise', async () => {
    const { mic } = await mount();
    await tick(10_000);
    await fireEvent.press(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText('En pause')).toBeTruthy();
    expect(mic.pause).toHaveBeenCalled();
    await tick(15_000);
    expect(clock()).toBe('0:10');
    await fireEvent.press(screen.getByRole('button', { name: 'Reprendre' }));
    expect(mic.resume).toHaveBeenCalled();
    await tick(5_000);
    expect(clock()).toBe('0:15');
  });

  it('Terminer : micro arrêté, succès, durée hors pause et enregistrement transmis', async () => {
    const { mic, onFinish } = await mount();
    await tick(20_000);
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(mic.stop).toHaveBeenCalled();
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0].elapsedSec).toBeCloseTo(20, 0);
    expect(onFinish.mock.calls[0][0].uri).toBe('file:///prise.m4a');
    expect(onFinish.mock.calls[0][0].envelope).toEqual([{ t: 0, v: 0.5 }]); // niveau relevé ⇒ énergie des mots (011)
  });

  it('fin automatique à la durée prévue, une seule fois', async () => {
    const { onFinish } = await mount({ durationSec: 60 });
    await tick(62_000);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0][0].elapsedSec).toBe(60);
  });

  it('micro refusé : chrono seul, pas d’enregistrement', async () => {
    const { mic, onFinish } = await mount({ permission: 'denied' });
    expect(mic.start).not.toHaveBeenCalled();
    await tick(5_000);
    expect(clock()).toBe('0:05');
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(onFinish.mock.calls[0][0].uri).toBeNull();
    expect(onFinish.mock.calls[0][0].envelope).toEqual([]);
  });

  it('fin de prise : indicateur d’analyse, chrono et boutons masqués jusqu’au Retour', async () => {
    const { onFinish } = await mount();
    expect(screen.queryByTestId('prise-analysing')).toBeNull();
    await tick(5_000);
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('prise-analysing')).toBeTruthy();
    expect(screen.getByText('Analyse de votre prise…')).toBeTruthy();
    expect(screen.queryByLabelText('Terminer')).toBeNull(); // masqué et retiré de l'accessibilité
  });

  it('fin du temps : indicateur d’analyse aussi', async () => {
    await mount({ durationSec: 60 });
    await tick(61_000);
    expect(screen.getByTestId('prise-analysing')).toBeTruthy();
  });

  it('10 dernières secondes (012) : son unique, Impact, chrono magenta ; enregistrement intact', async () => {
    const cue = { play: jest.fn(), seekTo: jest.fn(), pause: jest.fn(), release: jest.fn() };
    const spy = jest.spyOn(ExpoAudio, 'useAudioPlayer').mockReturnValue(cue as never);
    const { mic } = await mount({ durationSec: 60 });
    const color = () => StyleSheet.flatten(screen.getByTestId('prise-clock').props.style).color;
    await tick(49_000);
    expect(cue.play).not.toHaveBeenCalled();
    expect(color()).toBe('#F3F2F8');
    const impacts = (Haptics.impactAsync as jest.Mock).mock.calls.length;
    await tick(1_200);
    expect(cue.play).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(impacts + 1);
    expect(color()).toBe('#F0509A');
    expect(mic.pause).not.toHaveBeenCalled();
    expect(mic.stop).not.toHaveBeenCalled();
    // Pause puis reprise : pas de second signal.
    await fireEvent.press(screen.getByLabelText('Pause'));
    await fireEvent.press(screen.getByLabelText('Reprendre'));
    await tick(3_000);
    expect(cue.play).toHaveBeenCalledTimes(1);
    expect(color()).toBe('#F0509A');
    spy.mockRestore();
  });

  it('Terminer avant les 10 dernières secondes : aucun signal', async () => {
    const cue = { play: jest.fn(), seekTo: jest.fn(), pause: jest.fn(), release: jest.fn() };
    const spy = jest.spyOn(ExpoAudio, 'useAudioPlayer').mockReturnValue(cue as never);
    await mount({ durationSec: 60 });
    await tick(20_000);
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await tick(40_000);
    expect(cue.play).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  // En dernier : la restauration de l'espion AppState retire l'implémentation du mock.
  it('arrière-plan : la prise se met en pause', async () => {
    const listeners: ((s: string) => void)[] = [];
    const spy = jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
      listeners.push(fn as (s: string) => void);
      return { remove: jest.fn() } as never;
    });
    await mount();
    await tick(3_000);
    await act(async () => listeners.forEach((l) => l('background')));
    expect(screen.getByText('En pause')).toBeTruthy();
    spy.mockRestore();
  });
});
