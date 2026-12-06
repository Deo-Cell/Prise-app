import { MockAuthService } from '../src/services/auth';
import { isConfigured, selectAuthService } from '../src/services/authSelection';

const real = { url: 'https://exemple-projet.supabase.co', anonKey: 'sb_publishable_xyz' };
const fake = { sendCode: jest.fn(), verifyCode: jest.fn(), signOut: jest.fn(), deleteAccount: jest.fn() };

describe('sélection du service de comptes', () => {
  it.each([
    [{ url: undefined, anonKey: undefined }],
    [{ url: '', anonKey: '' }],
    [{ url: 'https://placeholder.supabase.co', anonKey: 'placeholder-anon-key' }],
    [{ url: 'https://your-project.supabase.co', anonKey: 'your-anon-key' }],
    [{ url: real.url, anonKey: undefined }],
  ])('sans identifiants valides %o ⇒ mock', (env) => {
    expect(isConfigured(env)).toBe(false);
    expect(selectAuthService(env, () => fake)).toBeInstanceOf(MockAuthService);
  });

  it('identifiants présents ⇒ service réel', () => {
    expect(isConfigured(real)).toBe(true);
    expect(selectAuthService(real, () => fake)).toBe(fake);
  });
});
