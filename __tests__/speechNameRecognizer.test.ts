import type { SharedValue } from 'react-native-reanimated';
import { NAME_END_SILENCE_MS, NAME_NO_SPEECH_MS, SpeechNameRecognizer } from '../src/services/speechNameRecognizer';
import { fakeSpeechEngine } from '../test-utils/fakeSpeechEngine';

jest.useFakeTimers();

const level = () => ({ value: 0 }) as SharedValue<number>;

async function listening(opts?: Parameters<typeof fakeSpeechEngine>[0]) {
  const fake = fakeSpeechEngine(opts);
  const lvl = level();
  const ctrl = new AbortController();
  const pending = new SpeechNameRecognizer(fake.engine).listen({ level: lvl, signal: ctrl.signal });
  await Promise.resolve();
  await Promise.resolve();
  return { ...fake, lvl, ctrl, pending };
}

describe('SpeechNameRecognizer (011 US1)', () => {
  it('capte lui-même le micro', () => {
    expect(new SpeechNameRecognizer(fakeSpeechEngine().engine).capturesAudio).toBe(true);
  });

  it('écoute en français, sur l’appareil, avec le niveau de la voix', async () => {
    const { engine, emit, lvl } = await listening();
    expect(engine.start).toHaveBeenCalledWith(
      expect.objectContaining({ lang: 'fr-FR', interimResults: true, requiresOnDeviceRecognition: true }),
    );
    emit('volumechange', { value: 5 });
    expect(lvl.value).toBe(0.5);
  });

  it('« Je m’appelle Déogratias » ⇒ arrêt 0,9 s après la dernière parole ⇒ prénom', async () => {
    const { engine, result, end, pending, listeners, lvl } = await listening();
    result('Je m’appelle');
    jest.advanceTimersByTime(NAME_END_SILENCE_MS - 100);
    result('Je m’appelle Déogratias');
    jest.advanceTimersByTime(NAME_END_SILENCE_MS - 100);
    expect(engine.stop).not.toHaveBeenCalled();
    jest.advanceTimersByTime(100);
    expect(engine.stop).toHaveBeenCalled();
    end();
    await expect(pending).resolves.toEqual({ kind: 'name', firstName: 'Déogratias' });
    expect(listeners()).toBe(0);
    expect(lvl.value).toBe(0);
  });

  it('silence 6 s ⇒ aucune parole, écoute abandonnée', async () => {
    const { engine, pending } = await listening();
    jest.advanceTimersByTime(NAME_NO_SPEECH_MS);
    await expect(pending).resolves.toEqual({ kind: 'no-speech' });
    expect(engine.abort).toHaveBeenCalled();
  });

  it('rien d’exploitable ⇒ aucune parole', async () => {
    const { result, end, pending } = await listening();
    result('Je m’appelle', true);
    end();
    await expect(pending).resolves.toEqual({ kind: 'no-speech' });
  });

  it('permission refusée ⇒ denied, sans écoute', async () => {
    const fake = fakeSpeechEngine({ granted: false });
    const res = await new SpeechNameRecognizer(fake.engine).listen({ level: level(), signal: new AbortController().signal });
    expect(res).toEqual({ kind: 'denied' });
    expect(fake.engine.start).not.toHaveBeenCalled();
  });

  it('annulation ⇒ cancelled, moteur arrêté', async () => {
    const { ctrl, engine, pending } = await listening();
    ctrl.abort();
    await expect(pending).resolves.toEqual({ kind: 'cancelled' });
    expect(engine.abort).toHaveBeenCalled();
  });

  it('reconnaissance sur l’appareil indisponible ⇒ seconde tentative standard', async () => {
    const { engine, error, end, result, pending } = await listening();
    error('language-not-supported');
    end();
    expect(engine.start).toHaveBeenCalledTimes(2);
    expect(engine.start).toHaveBeenLastCalledWith(expect.objectContaining({ requiresOnDeviceRecognition: false }));
    result('Camille', true);
    await expect(pending).resolves.toEqual({ kind: 'name', firstName: 'Camille' });
  });
});
