import { countWords } from '../src/features/seuil/copy';
import { STATE_COPY } from '../src/features/states/copy';
import { TODAY_COPY } from '../src/features/today/copy';

// Constitution I : ≤ 12 mots visibles sur Aujourd'hui, sujet exclu.
describe('budget de mots d’Aujourd’hui', () => {
  const visible = (duration: string, level: string) => [
    TODAY_COPY.brand,
    TODAY_COPY.label,
    TODAY_COPY.refreshGlyph,
    TODAY_COPY.duration,
    duration,
    TODAY_COPY.level,
    level,
    ...TODAY_COPY.tabs,
  ];

  it('8 mots, quelles que soient les valeurs', () => {
    expect(countWords(visible('2:00', '3'))).toBe(8);
    expect(countWords(visible('3:00', '5'))).toBe(8);
  });

  it('↻ ne compte pas', () => {
    expect(countWords([TODAY_COPY.refreshGlyph])).toBe(0);
  });

  // 013 : pastille « Hors ligne » et état d'erreur (molettes et sujet remplacés par la carte).
  it('hors ligne : 10 mots ≤ 12', () => {
    expect(countWords([...visible('2:00', '3'), STATE_COPY.offline])).toBe(10);
  });

  it('erreur hors ligne : marque, onglets, carte et pastille ≤ 12', () => {
    const words = [TODAY_COPY.brand, ...TODAY_COPY.tabs, STATE_COPY.loadError, STATE_COPY.retry, STATE_COPY.offline];
    expect(countWords(words)).toBe(8);
  });
});
