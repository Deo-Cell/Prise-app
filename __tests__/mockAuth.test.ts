import { DEMO_CODE, MockAuthService } from '../src/services/auth';

const setup = (opts: { forceOffline?: boolean } = {}) => {
  let now = 1_000_000;
  const auth = new MockAuthService({ now: () => now, latencyMs: 0, ...opts });
  return { auth, advance: (ms: number) => (now += ms) };
};

describe('MockAuthService', () => {
  it('refuse un e-mail invalide', async () => {
    expect(await setup().auth.sendCode('a@b')).toEqual({ ok: false, reason: 'invalid-email' });
  });

  it('envoie le code puis bloque le renvoi pendant 60 s', async () => {
    const { auth, advance } = setup();
    expect(await auth.sendCode('nom@exemple.fr')).toEqual({ ok: true, resendAfterMs: 60_000 });
    advance(59_999);
    expect(await auth.sendCode('nom@exemple.fr')).toEqual({ ok: false, reason: 'too-soon' });
    advance(1);
    expect((await auth.sendCode('nom@exemple.fr')).ok).toBe(true);
  });

  it('valide le code de démonstration', async () => {
    const { auth } = setup();
    await auth.sendCode('nom@exemple.fr');
    const res = await auth.verifyCode('nom@exemple.fr', DEMO_CODE);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.session).toMatchObject({ method: 'email', email: 'nom@exemple.fr' });
      expect(res.session.token.startsWith('mock-')).toBe(true);
    }
  });

  it('rejette un code erroné', async () => {
    const { auth } = setup();
    await auth.sendCode('nom@exemple.fr');
    expect(await auth.verifyCode('nom@exemple.fr', '000000')).toEqual({ ok: false, reason: 'wrong-code' });
  });

  it('expire après 10 minutes', async () => {
    const { auth, advance } = setup();
    await auth.sendCode('nom@exemple.fr');
    advance(600_000);
    expect(await auth.verifyCode('nom@exemple.fr', DEMO_CODE)).toEqual({ ok: false, reason: 'expired' });
  });

  it('simule le mode hors ligne', async () => {
    const { auth } = setup({ forceOffline: true });
    expect(await auth.sendCode('nom@exemple.fr')).toEqual({ ok: false, reason: 'offline' });
    expect(await auth.verifyCode('nom@exemple.fr', DEMO_CODE)).toEqual({ ok: false, reason: 'offline' });
  });
});
