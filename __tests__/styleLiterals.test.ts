import fs from 'fs';
import path from 'path';

// SC-001 / FR-003 : aucune couleur littérale hors src/theme/.
const SRC = path.join(__dirname, '..', 'src');
const FORBIDDEN = [/#[0-9a-fA-F]{3,8}\b/, /\brgba?\(/, /\boklch\(/];

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return p.endsWith(path.join('src', 'theme')) ? [] : files(p);
    return /\.tsx?$/.test(e.name) ? [p] : [];
  });
}

describe('style literals', () => {
  it.each(files(SRC).map((f) => [path.relative(SRC, f), f]))('%s ne contient aucune couleur en dur', (_, file) => {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const hits = lines
      .map((l, i) => [i + 1, l] as const)
      .filter(([, l]) => FORBIDDEN.some((re) => re.test(l)))
      .map(([n, l]) => `${n}: ${l.trim()}`);
    expect(hits).toEqual([]);
  });
});
