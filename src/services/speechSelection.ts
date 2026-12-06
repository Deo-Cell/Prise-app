import { demoAnalyzer, type SpeechAnalyzer } from './analyzer';
import { MockNameRecognizer, type NameRecognizer } from './nameRecognizer';
import { createSpeechAnalyzer } from './speechAnalyzer';
import type { SpeechEngine } from './speechEngine';
import { SpeechNameRecognizer } from './speechNameRecognizer';

export type SpeechServices = { nameRecognizer: NameRecognizer; analyzer: SpeechAnalyzer };

// 011 FR-014 : moteur disponible ⇒ prénom et analyse réels ; sinon démonstration (prénom « Alex », analyse 009).
export function selectSpeechServices(engine: SpeechEngine | null): SpeechServices {
  if (!engine) return { nameRecognizer: new MockNameRecognizer(), analyzer: demoAnalyzer };
  return { nameRecognizer: new SpeechNameRecognizer(engine), analyzer: createSpeechAnalyzer(engine) };
}
