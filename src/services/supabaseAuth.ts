import type { SupabaseClient } from '@supabase/supabase-js';
import { isValidEmail } from '../features/seuil/email';
import { DEMO_ACCOUNT, isDemoEmail } from './demoAccount';
import { RESEND_AFTER_MS, type AuthService, type DeleteResult, type SendResult, type VerifyResult } from './auth';

export type OtpAuthClient = Pick<SupabaseClient['auth'], 'signInWithOtp' | 'verifyOtp' | 'signInWithPassword' | 'signOut'>;

type AuthErrorLike = { code?: string; status?: number; name?: string } | null;

/** Appel de la RPC `delete_own_account` (013) : `supabase.rpc('delete_own_account')`. */
export type DeleteOwnAccount = () => PromiseLike<{ error: { message: string; code?: string } | null }>;

const OTP_EXPIRY_MS = 3_600_000; // expiration par défaut des codes Supabase

const isOffline = (e: AuthErrorLike) => !!e && (e.name === 'AuthRetryableFetchError' || e.status === 0);
const isRateLimited = (e: AuthErrorLike) =>
  !!e && (e.status === 429 || e.code === 'over_email_send_rate_limit' || e.code === 'over_request_rate_limit');

// Code e-mail réel (Supabase Auth) derrière le port AuthService — research R1.
export class SupabaseAuthService implements AuthService {
  private sentAt = new Map<string, number>();
  private now: () => number;
  private expiryMs: number;

  private deleteOwnAccount: DeleteOwnAccount | null;

  constructor(
    private auth: OtpAuthClient,
    {
      now = Date.now,
      expiryMs = OTP_EXPIRY_MS,
      deleteOwnAccount = null,
    }: { now?: () => number; expiryMs?: number; deleteOwnAccount?: DeleteOwnAccount | null } = {},
  ) {
    this.now = now;
    this.expiryMs = expiryMs;
    this.deleteOwnAccount = deleteOwnAccount;
  }

  async sendCode(raw: string): Promise<SendResult> {
    const email = raw.trim();
    if (!isValidEmail(email)) return { ok: false, reason: 'invalid-email' };
    // Compte de démonstration : aucun e-mail envoyé, le code fixe du README est attendu.
    if (isDemoEmail(email)) return { ok: true, resendAfterMs: RESEND_AFTER_MS };
    const { error } = await this.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) return { ok: false, reason: isRateLimited(error) ? 'too-soon' : 'offline' };
    this.sentAt.set(email, this.now());
    return { ok: true, resendAfterMs: RESEND_AFTER_MS };
  }

  async verifyCode(raw: string, code: string): Promise<VerifyResult> {
    const email = raw.trim();
    if (isDemoEmail(email)) return this.verifyDemo(email, code);
    const { data, error } = await this.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) {
      if (isOffline(error)) return { ok: false, reason: 'offline' };
      // GoTrue répond « otp_expired » pour un code faux comme pour un code périmé.
      const sent = this.sentAt.get(email);
      const expired = sent != null && this.now() - sent >= this.expiryMs;
      return { ok: false, reason: expired ? 'expired' : 'wrong-code' };
    }
    const accessToken = data.session?.access_token;
    if (!accessToken) return { ok: false, reason: 'wrong-code' };
    this.sentAt.delete(email);
    return {
      ok: true,
      session: { method: 'email', email, token: accessToken, createdAt: new Date(this.now()).toISOString() },
    };
  }

  private async verifyDemo(email: string, code: string): Promise<VerifyResult> {
    if (code !== DEMO_ACCOUNT.code) return { ok: false, reason: 'wrong-code' };
    const { data, error } = await this.auth.signInWithPassword({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.code });
    if (error) return { ok: false, reason: isOffline(error) ? 'offline' : 'wrong-code' };
    const accessToken = data.session?.access_token;
    if (!accessToken) return { ok: false, reason: 'wrong-code' };
    return { ok: true, session: { method: 'email', email, token: accessToken, createdAt: new Date(this.now()).toISOString() } };
  }

  async signOut() {
    await this.auth.signOut();
  }

  // RPC puis fermeture locale : le jeton n'a plus d'utilisateur côté serveur (013 R1).
  async deleteAccount(): Promise<DeleteResult> {
    if (!this.deleteOwnAccount) return { ok: false, reason: 'failed' };
    let error: { message: string; code?: string } | null;
    try {
      ({ error } = await this.deleteOwnAccount());
    } catch {
      return { ok: false, reason: 'offline' };
    }
    if (error) return { ok: false, reason: /fetch|network/i.test(error.message) ? 'offline' : 'failed' };
    try {
      await this.auth.signOut({ scope: 'local' });
    } catch {
      // Session locale déjà invalide : rien à fermer.
    }
    return { ok: true };
  }
}
