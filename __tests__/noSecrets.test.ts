import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// SC-004 (010) / SC-005 (012) : aucune clé Supabase ni Groq dans les fichiers versionnés ou à versionner.
const ROOT = path.join(__dirname, '..');
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/;
const PROJECT_URL = /https:\/\/[a-z0-9]{20}\.supabase\.co/;
const GROQ_KEY = /gsk_[A-Za-z0-9]{20,}/;

const tracked = execSync('git ls-files --cached --others --exclude-standard', { cwd: ROOT, encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && !f.startsWith('node_modules/') && !/^\.env/.test(path.basename(f)) && fs.existsSync(path.join(ROOT, f)))
  .filter((f) => /\.(ts|tsx|m?js|json|md|ya?ml|sql|toml)$/.test(f));

describe('aucun secret dans le dépôt', () => {
  it('.env est ignoré par git', () => {
    expect(() => execSync('git check-ignore .env', { cwd: ROOT })).not.toThrow();
  });

  it.each(tracked)('%s', (file) => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    expect(JWT.test(text)).toBe(false);
    expect(PROJECT_URL.test(text)).toBe(false);
    expect(GROQ_KEY.test(text)).toBe(false);
  });
});
