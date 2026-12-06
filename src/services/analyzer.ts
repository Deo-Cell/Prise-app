import { demoAnalysis, type PriseResult } from '../features/prise/analysis';
import type { LevelSample } from '../features/prise/transcript';
import { devLog } from './devLog';

/** `envelope` : niveau de voix relevé pendant l'enregistrement, en temps d'enregistrement (011 R6).
 *  `topic`, `level` (1–5) : contexte du coach IA (012 FR-007). */
export type AnalysisInput = {
  elapsedSec: number;
  durationSec: number;
  uri: string | null;
  envelope?: readonly LevelSample[];
  topic?: string;
  level?: number;
};

// Point d'extension (008) : analyse réelle par transcription (speechAnalyzer, 011) ; démonstration en repli.
export interface SpeechAnalyzer {
  analyze(input: AnalysisInput): Promise<PriseResult>;
}

/** Analyse de démonstration fidèle au prototype, recalée sur la durée réellement parlée. */
export const demoAnalyzer: SpeechAnalyzer = {
  analyze: async ({ elapsedSec, durationSec }) => {
    devLog('analyse de DÉMONSTRATION (texte fictif)');
    return demoAnalysis({ elapsedSec, durationSec });
  },
};
