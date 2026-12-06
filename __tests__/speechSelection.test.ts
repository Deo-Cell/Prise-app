import { demoAnalyzer } from '../src/services/analyzer';
import { MockNameRecognizer } from '../src/services/nameRecognizer';
import { loadSpeechEngine } from '../src/services/speechEngine';
import { SpeechNameRecognizer } from '../src/services/speechNameRecognizer';
import { selectSpeechServices } from '../src/services/speechSelection';
import { fakeSpeechEngine } from '../test-utils/fakeSpeechEngine';

describe('selectSpeechServices (011 FR-014)', () => {
  it('moteur indisponible (Jest) ⇒ null ⇒ démonstration', () => {
    expect(loadSpeechEngine()).toBeNull();
    const s = selectSpeechServices(null);
    expect(s.nameRecognizer).toBeInstanceOf(MockNameRecognizer);
    expect(s.analyzer).toBe(demoAnalyzer);
  });

  it('moteur disponible ⇒ prénom et analyse réels', () => {
    const s = selectSpeechServices(fakeSpeechEngine().engine);
    expect(s.nameRecognizer).toBeInstanceOf(SpeechNameRecognizer);
    expect(s.analyzer).not.toBe(demoAnalyzer);
  });
});
