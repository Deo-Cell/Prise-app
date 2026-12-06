import { demoAnalyzer, type SpeechAnalyzer } from './analyzer';
import { devLog } from './devLog';
import type { GroqClient } from './groq';
import { createGroqAnalyzer } from './groqAnalyzer';
import { MockNameRecognizer, type NameRecognizer } from './nameRecognizer';
import { createSpeechAnalyzer } from './speechAnalyzer';
import type { SpeechEngine } from './speechEngine';
import { SpeechNameRecognizer } from './speechNameRecognizer';

export type SpeechServices = { nameRecognizer: NameRecognizer; analyzer: SpeechAnalyzer };

// 011 FR-014 : moteur disponible ⇒ prénom et analyse réels ; sinon démonstration (prénom « Alex », analyse 009).
// 012 FR-004/005 : clé Groq ⇒ analyse Groq + coach, repli sur le moteur du système puis la démonstration.
export function selectSpeechServices(engine: SpeechEngine | null, groq: GroqClient | null = null): SpeechServices {
  devLog(`Groq ${groq ? 'actif' : 'inactif (clé absente : relancer Metro avec --clear)'} · moteur du système ${engine ? 'disponible' : 'absent'}`);
  const nameRecognizer = engine ? new SpeechNameRecognizer(engine) : new MockNameRecognizer();
  const local = engine ? createSpeechAnalyzer(engine) : demoAnalyzer;
  return { nameRecognizer, analyzer: groq ? createGroqAnalyzer({ groq, fallback: local }) : local };
}
