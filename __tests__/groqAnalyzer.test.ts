import type { PriseResult } from '../src/features/prise/analysis';
import { demoAnalyzer, type AnalysisInput, type SpeechAnalyzer } from '../src/services/analyzer';
import type { GroqClient } from '../src/services/groq';
import { createGroqAnalyzer } from '../src/services/groqAnalyzer';
import { ANALYSIS_TIMEOUT_MS } from '../src/services/speechAnalyzer';
import { selectSpeechServices } from '../src/services/speechSelection';
import { COACH_RAW } from '../test-utils/coachFixture';
import { fakeSpeechEngine } from '../test-utils/fakeSpeechEngine';

const INPUT: AnalysisInput = { elapsedSec: 120, durationSec: 120, uri: 'file:///prise.m4a', envelope: [], topic: 'Doit-on tout pardonner ?', level: 4 };
// 280 mots sur 2 min, dont deux tics.
const WORDS = Array.from({ length: 280 }, (_, i) => ({ word: i === 3 ? 'euh' : i === 50 ? 'voilà' : `mot${i}`, start: i * 0.42, end: i * 0.42 + 0.35 }));

function fakeGroq({ transcribe, chatJson }: Partial<{ [K in keyof GroqClient]: jest.Mock }> = {}) {
  return {
    transcribe: transcribe ?? jest.fn(async () => ({ text: WORDS.map((w) => w.word).join(' '), words: WORDS })),
    chatJson: chatJson ?? jest.fn(async () => COACH_RAW),
  };
}

const fallbackOf = (): SpeechAnalyzer & { analyze: jest.Mock } => ({
  analyze: jest.fn(async (i: AnalysisInput): Promise<PriseResult> => ({ ...(await demoAnalyzer.analyze(i)), declic: 'repli' })),
});

describe('analyse Groq (012 US2–US3)', () => {
  it('Whisper ⇒ vrais mots et tics ; coach ⇒ piliers, déclic, note, feuille', async () => {
    const groq = fakeGroq();
    const fallback = fallbackOf();
    const r = await createGroqAnalyzer({ groq, fallback }).analyze(INPUT);
    expect(groq.transcribe).toHaveBeenCalledWith('file:///prise.m4a', expect.objectContaining({ signal: expect.anything() }));
    expect(fallback.analyze).not.toHaveBeenCalled();
    expect(r.words.filter((w) => !w.silence)).toHaveLength(280);
    expect(r.tics).toBe(2);
    expect(r.coach?.critique).toBe(COACH_RAW.critique);
    expect(r.declic).toBe(COACH_RAW.declic);
    expect(r.parts.map((p) => p.first)).toEqual([0, 10, 20, 40]);
    expect(r.score).toBeGreaterThanOrEqual(85);
    const [, user] = groq.chatJson.mock.calls[0][0];
    expect(user.content).toContain('Doit-on tout pardonner ?');
    expect(user.content).toContain('4/5');
  });

  it.each([
    ['erreur réseau', jest.fn(async () => Promise.reject(new Error('Network request failed')))],
    ['erreur 401', jest.fn(async () => Promise.reject(new Error('Invalid API Key')))],
  ])('transcription impossible (%s) ⇒ repli', async (_, transcribe) => {
    const fallback = fallbackOf();
    const r = await createGroqAnalyzer({ groq: fakeGroq({ transcribe }), fallback }).analyze(INPUT);
    expect(fallback.analyze).toHaveBeenCalledWith(INPUT);
    expect(r.declic).toBe('repli');
  });

  it('transcription trop lente (8 s) ⇒ repli', async () => {
    jest.useFakeTimers();
    const fallback = fallbackOf();
    const transcribe = jest.fn(() => new Promise(() => {}));
    const p = createGroqAnalyzer({ groq: fakeGroq({ transcribe }), fallback }).analyze(INPUT);
    await jest.advanceTimersByTimeAsync(8_000);
    await expect(p).resolves.toMatchObject({ declic: 'repli' });
    jest.useRealTimers();
  });

  it('sans enregistrement ⇒ repli sans appel réseau', async () => {
    const groq = fakeGroq();
    const fallback = fallbackOf();
    await createGroqAnalyzer({ groq, fallback }).analyze({ ...INPUT, uri: null });
    expect(groq.transcribe).not.toHaveBeenCalled();
    expect(fallback.analyze).toHaveBeenCalled();
  });

  it('prise muette (ou hallucination) ⇒ score 0, pas de coach', async () => {
    const groq = fakeGroq({ transcribe: jest.fn(async () => ({ text: 'Merci d’avoir regardé', words: [] })) });
    const r = await createGroqAnalyzer({ groq, fallback: fallbackOf() }).analyze(INPUT);
    expect(r.words).toEqual([]);
    expect(r.score).toBe(0);
    expect(r.coach).toBeUndefined();
    expect(groq.chatJson).not.toHaveBeenCalled();
  });

  it.each([
    ['erreur', jest.fn(async () => Promise.reject(new Error('429')))],
    ['réponse invalide', jest.fn(async () => ({ relevance: 'beaucoup' }))],
  ])('coach indisponible (%s) ⇒ résultat local, sans bouton Coach', async (_, chatJson) => {
    const r = await createGroqAnalyzer({ groq: fakeGroq({ chatJson }), fallback: fallbackOf() }).analyze(INPUT);
    expect(r.coach).toBeUndefined();
    expect(r.words.filter((w) => !w.silence)).toHaveLength(280);
    expect(r.score).toBeLessThanOrEqual(84);
  });

  it('coach trop lent (10 s) ⇒ résultat local', async () => {
    jest.useFakeTimers();
    const chatJson = jest.fn(() => new Promise(() => {}));
    const p = createGroqAnalyzer({ groq: fakeGroq({ chatJson }), fallback: fallbackOf() }).analyze(INPUT);
    await jest.advanceTimersByTimeAsync(10_000);
    const r = await p;
    expect(r.coach).toBeUndefined();
    expect(r.words.length).toBeGreaterThan(0);
    jest.useRealTimers();
  });
});

describe('sélection avec Groq (012 FR-004/005)', () => {
  it('délai du moteur du système abaissé à 10 s', () => {
    expect(ANALYSIS_TIMEOUT_MS).toBe(10_000);
  });

  it('clé Groq sans moteur ⇒ analyse Groq, repli démonstration', async () => {
    const groq = fakeGroq({ transcribe: jest.fn(async () => Promise.reject(new Error('offline'))) });
    const s = selectSpeechServices(null, groq);
    expect(s.analyzer).not.toBe(demoAnalyzer);
    const r = await s.analyzer.analyze(INPUT);
    expect(r.words).toHaveLength(62); // démonstration (009)
  });

  it('clé Groq et moteur ⇒ analyse Groq ; sans clé ⇒ 011 inchangé', () => {
    const { engine } = fakeSpeechEngine();
    expect(selectSpeechServices(engine, fakeGroq()).analyzer).not.toBe(selectSpeechServices(engine).analyzer);
    expect(selectSpeechServices(null).analyzer).toBe(demoAnalyzer);
  });
});
