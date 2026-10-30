import { SupabaseAuthService, type OtpAuthClient } from '../src/services/supabaseAuth';

const ok = { data: {}, error: null };
const err = (e: object) => ({ data: {}, error: e });

function setup() {
  let now = 1_000_000;
  const auth = {
    signInWithOtp: jest.fn(async () => ok),
    verifyOtp: jest.fn(async () => ({ data: { session: { access_token: 'jwt-access' } }, error: null })),
    signOut: jest.fn(async () => ({ error: null })),
  };
  const service = new SupabaseAuthService(auth as unknown as OtpAuthClient, { now: () => now });
  return { auth, service, advance: (ms: number) => (now += ms) };
}

describe('SupabaseAuthService', () => {
  it('e-mail invalide : aucun appel réseau', async () => {
    const { auth, service } = setup();
    expect(await service.sendCode('a@b')).toEqual({ ok: false, reason: 'invalid-email' });
    expect(auth.signInWithOtp).not.toHaveBeenCalled();
  });

  it('envoie un code e-mail (création de compte autorisée)', async () => {
    const { auth, service } = setup();
    expect(await service.sendCode(' nom@exemple.fr ')).toEqual({ ok: true, resendAfterMs: 60_000 });
    expect(auth.signInWithOtp).toHaveBeenCalledWith({ email: 'nom@exemple.fr', options: { shouldCreateUser: true } });
  });

  it.each([
    [{ code: 'over_email_send_rate_limit', status: 429 }, 'too-soon'],
    [{ code: 'over_request_rate_limit' }, 'too-soon'],
    [{ status: 429 }, 'too-soon'],
    [{ name: 'AuthRetryableFetchError', status: 0 }, 'offline'],
  ])('erreur d’envoi %o ⇒ %s', async (e, reason) => {
    const { auth, service } = setup();
    auth.signInWithOtp.mockResolvedValueOnce(err(e) as never);
    expect(await service.sendCode('nom@exemple.fr')).toEqual({ ok: false, reason });
  });

  it('valide le code et ouvre une session', async () => {
    const { auth, service } = setup();
    await service.sendCode('nom@exemple.fr');
    const res = await service.verifyCode('nom@exemple.fr', '123456');
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: 'nom@exemple.fr', token: '123456', type: 'email' });
    expect(res).toMatchObject({ ok: true, session: { method: 'email', email: 'nom@exemple.fr', token: 'jwt-access' } });
  });

  it('otp_expired : erroné avant l’expiration, expiré après', async () => {
    const { auth, service, advance } = setup();
    await service.sendCode('nom@exemple.fr');
    auth.verifyOtp.mockResolvedValue(err({ code: 'otp_expired', status: 403 }) as never);
    expect(await service.verifyCode('nom@exemple.fr', '000000')).toEqual({ ok: false, reason: 'wrong-code' });
    advance(3_600_000);
    expect(await service.verifyCode('nom@exemple.fr', '000000')).toEqual({ ok: false, reason: 'expired' });
  });

  it('vérification hors ligne', async () => {
    const { auth, service } = setup();
    auth.verifyOtp.mockResolvedValueOnce(err({ name: 'AuthRetryableFetchError', status: 0 }) as never);
    expect(await service.verifyCode('nom@exemple.fr', '123456')).toEqual({ ok: false, reason: 'offline' });
  });

  it('déconnexion côté service', async () => {
    const { auth, service } = setup();
    await service.signOut();
    expect(auth.signOut).toHaveBeenCalled();
  });
});
