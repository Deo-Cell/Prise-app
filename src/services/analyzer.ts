import { demoAnalysis, type PriseResult } from '../features/prise/analysis';

export type AnalysisInput = { elapsedSec: number; durationSec: number; uri: string | null };

// Point d'extension (008) : reconnaissance vocale horodatée + détection PREP remplaceront la démonstration.
export interface SpeechAnalyzer {
  analyze(input: AnalysisInput): Promise<PriseResult>;
}

/** Analyse de démonstration fidèle au prototype, recalée sur la durée réellement parlée. */
export const demoAnalyzer: SpeechAnalyzer = {
  analyze: async ({ elapsedSec, durationSec }) => demoAnalysis({ elapsedSec, durationSec }),
};
