import type { SupabaseClient } from '@supabase/supabase-js';
import { isValidEmail } from '../features/seuil/email';
import { RESEND_AFTER_MS, type AuthService, type SendResult, type VerifyResult } from './auth';

export type OtpAuthClient = Pick<SupabaseClient['auth'], 'signInWithOtp' | 'verifyOtp' | 'signOut'>;

type AuthErrorLike = { code?: string; status?: number; name?: string } | null;

const OTP_EXPIRY_MS = 3_600_000; // expiration par défaut des codes Supabase

const isOffline = (e: AuthErrorLike) => !!e && (e.name === 'AuthRetryableFetchError' || e.status === 0);
const isRateLimited = (e: AuthErrorLike) =>
  !!e && (e.status === 429 || e.code === 'over_email_send_rate_limit' || e.code === 'over_request_rate_limit');

// Code e-mail réel (Supabase Auth) derrière le port AuthService — research R1.
export class SupabaseAuthService implements AuthService {
  private sentAt = new Map<string, number>();
  private now: () => number;
  private expiryMs: number;

  constructor(
    private auth: OtpAuthClient,
    { now = Date.now, expiryMs = OTP_EXPIRY_MS }: { now?: () => number; expiryMs?: number } = {},
  ) {
    this.now = now;
    this.expiryMs = expiryMs;
  }

  async sendCode(raw: string): Promise<SendResult> {
    const email = raw.trim();
    if (!isValidEmail(email)) return { ok: false, reason: 'invalid-email' };
    const { error } = await this.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) return { ok: false, reason: isRateLimited(error) ? 'too-soon' : 'offline' };
    this.sentAt.set(email, this.now());
    return { ok: true, resendAfterMs: RESEND_AFTER_MS };
  }

  async verifyCode(raw: string, code: string): Promise<VerifyResult> {
    const email = raw.trim();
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

  async signOut() {
    await this.auth.signOut();
  }
}
