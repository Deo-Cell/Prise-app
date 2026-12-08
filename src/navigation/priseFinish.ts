import { completeDefi } from '../features/atelier/stations';
import type { PriseResult } from '../features/prise/analysis';
import type { PriseOutcome } from '../screens/PriseScreen';
import type { SpeechAnalyzer } from '../services/analyzer';
import { localDate, type PracticeRepository } from '../services/practice';
import type { PriseParams, RetourParams } from './types';

/** Fin de prise en cours : étapes déjà faites mémorisées, « Réessayer » ne rejoue que les manquantes (013 FR-008). */
export type PriseState = {
  prise: PriseParams;
  outcome: PriseOutcome;
  result?: PriseResult;
  saved?: boolean;
  done?: boolean;
  defi?: boolean;
};

// Fin de prise (008 FR-018, 010 FR-012) : analyse, Mémoire (durée parlée, tics), jour fait (Sceau, série), défi coché.
// Rejette à la première étape en échec ; l'état garde ce qui a réussi.
export async function finishPrise(
  { practice, analyzer }: { practice: PracticeRepository; analyzer: SpeechAnalyzer },
  s: PriseState,
): Promise<RetourParams> {
  const { prise } = s;
  const { elapsedSec, uri, envelope } = s.outcome;
  s.result ??= await analyzer.analyze({ elapsedSec, durationSec: prise.durationSec, uri, envelope, topic: prise.topic, level: prise.level });
  const result = s.result;
  const today = localDate();
  if (!s.saved) {
    await practice.addHistory({
      date: today,
      topic: prise.topic,
      score: result.score,
      seed: Math.floor(elapsedSec) % 10,
      durationSec: Math.round(result.spokenSec),
      tics: result.tics,
    });
    s.saved = true;
  }
  if (!s.done) {
    await practice.markDone(today);
    s.done = true;
  }
  if (prise.defi && !s.defi) {
    await practice.setAtelier(completeDefi(await practice.getAtelier(), prise.defi));
    s.defi = true;
  }
  return { prise, result, uri };
}
