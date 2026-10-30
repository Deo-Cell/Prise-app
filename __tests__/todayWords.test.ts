import { countWords } from '../src/features/seuil/copy';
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
});
