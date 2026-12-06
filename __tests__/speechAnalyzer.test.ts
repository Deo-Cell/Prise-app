import { demoAnalysis } from '../src/features/prise/analysis';
import { SCORE_EMPTY } from '../src/features/prise/transcript';
import { createSpeechAnalyzer, transcribeFile } from '../src/services/speechAnalyzer';
import { fakeSpeechEngine } from '../test-utils/fakeSpeechEngine';

jest.useFakeTimers();

const URI = 'file:///prise.m4a';
const input = { elapsedSec: 20, durationSec: 20, uri: URI, envelope: [{ t: 0.2, v: 1 }] };
const segs = (words: string[]) => words.map((segment, i) => ({ segment, startTimeMillis: i * 500, endTimeMillis: i * 500 + 400 }));
const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('transcribeFile (011 R4)', () => {
  it('transcrit le fichier en français, tics en contexte ; résultats finaux recollés', async () => {
    const fake = fakeSpeechEngine();
    const p = transcribeFile(fake.engine, URI);
    expect(fake.engine.start).toHaveBeenCalledWith(
      expect.objectContaining({ lang: 'fr-FR', audioSource: { uri: URI }, continuous: true, contextualStrings: expect.arrayContaining(['du coup']) }),
    );
    fake.result('Du coup', true, segs(['Du', 'coup']));
    fake.result('Du coup je pense', true, segs(['Du', 'coup', 'je', 'pense']));
    fake.end();
    const t = await p;
    expect(t.kind === 'ok' && t.chunk.segments.map((s) => s.text)).toEqual(['Du', 'coup', 'je', 'pense']);
    expect(fake.listeners()).toBe(0);
  });

  it('aucune parole ⇒ empty ; panne ⇒ failed ; délai sans mot ⇒ failed', async () => {
    const a = fakeSpeechEngine();
    const pa = transcribeFile(a.engine, URI);
    a.error('no-speech');
    a.end();
    await expect(pa).resolves.toEqual({ kind: 'empty' });

    const b = fakeSpeechEngine({ onDevice: false });
    const pb = transcribeFile(b.engine, URI);
    b.error('audio-capture');
    b.end();
    await expect(pb).resolves.toEqual({ kind: 'failed' });

    const c = fakeSpeechEngine();
    const pc = transcribeFile(c.engine, URI, { timeoutMs: 1000 });
    jest.advanceTimersByTime(1000);
    await expect(pc).resolves.toEqual({ kind: 'failed' });
    expect(c.engine.abort).toHaveBeenCalled();
  });

  it('délai dépassé avec des mots ⇒ ces mots', async () => {
    const fake = fakeSpeechEngine();
    const p = transcribeFile(fake.engine, URI, { timeoutMs: 1000 });
    fake.result('Bonjour', true, segs(['Bonjour']));
    jest.advanceTimersByTime(1000);
    await expect(p).resolves.toMatchObject({ kind: 'ok' });
  });

  it('sur l’appareil indisponible ⇒ seconde tentative standard', async () => {
    const fake = fakeSpeechEngine();
    const p = transcribeFile(fake.engine, URI);
    fake.error('language-not-supported');
    fake.end();
    expect(fake.engine.start).toHaveBeenLastCalledWith(expect.objectContaining({ requiresOnDeviceRecognition: false }));
    fake.result('Bonjour', true, segs(['Bonjour']));
    fake.end();
    await expect(p).resolves.toMatchObject({ kind: 'ok' });
  });
});

describe('createSpeechAnalyzer (011 US2, US3)', () => {
  it('vrais mots, vrais tics, énergie relevée', async () => {
    const fake = fakeSpeechEngine();
    const p = createSpeechAnalyzer(fake.engine).analyze(input);
    await flush();
    fake.result('Du coup euh je pense', true, segs(['Du', 'coup', 'euh', 'je', 'pense']));
    fake.end();
    const r = await p;
    expect(r.words.map((w) => w.text)).toEqual(['Du coup', 'euh', 'je', 'pense']);
    expect(r.tics).toBe(2);
    expect(r.words[0].energy).toBe(42);
  });

  it('prise muette ⇒ Partition vide, score 44', async () => {
    const fake = fakeSpeechEngine();
    const p = createSpeechAnalyzer(fake.engine).analyze(input);
    await flush();
    fake.error('no-speech');
    fake.end();
    const r = await p;
    expect(r.words).toEqual([]);
    expect(r.score).toBe(SCORE_EMPTY);
  });

  it('sans enregistrement, permission refusée ou panne ⇒ démonstration', async () => {
    const demo = demoAnalysis(input);
    const ok = fakeSpeechEngine();
    expect(await createSpeechAnalyzer(ok.engine).analyze({ ...input, uri: null })).toEqual(demo);
    expect(ok.engine.start).not.toHaveBeenCalled();

    expect(await createSpeechAnalyzer(fakeSpeechEngine({ granted: false }).engine).analyze(input)).toEqual(demo);

    const broken = fakeSpeechEngine({ onDevice: false });
    const p = createSpeechAnalyzer(broken.engine).analyze(input);
    await flush();
    broken.error('busy');
    broken.end();
    expect(await p).toEqual(demo);
  });
});
