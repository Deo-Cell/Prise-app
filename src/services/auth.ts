import { isValidEmail } from '../features/seuil/email';
import type { Session } from './store';

export type SendResult = { ok: true; resendAfterMs: number } | { ok: false; reason: 'invalid-email' | 'offline' | 'too-soon' };
export type VerifyResult = { ok: true; session: Session } | { ok: false; reason: 'wrong-code' | 'expired' | 'offline' };
export type DeleteResult = { ok: true } | { ok: false; reason: 'offline' | 'failed' };

export interface AuthService {
  sendCode(email: string): Promise<SendResult>;
  verifyCode(email: string, code: string): Promise<VerifyResult>;
  signOut(): Promise<void>;
  /** Supprime définitivement le compte (013 FR-004) ; la session locale est fermée en cas de succès. */
  deleteAccount(): Promise<DeleteResult>;
}

export const DEMO_CODE = '482916';
export const RESEND_AFTER_MS = 60_000; // limite d'envoi par défaut du service réel
const EXPIRES_MS = 600_000;

export const randomToken = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

type Challenge = { email: string; sentAt: number; expiresAt: number; code: string };

// Service de comptes simulé (Q2: B) — remplaçable par le vrai service OTP sans toucher au Seuil.
export class MockAuthService implements AuthService {
  private challenge: Challenge | null = null;
  private now: () => number;
  private latencyMs: number;
  private forceOffline: boolean;

  constructor({ now = Date.now, latencyMs = 600, forceOffline = false }: { now?: () => number; latencyMs?: number; forceOffline?: boolean } = {}) {
    this.now = now;
    this.latencyMs = latencyMs;
    this.forceOffline = forceOffline;
  }

  private delay() {
    return this.latencyMs > 0 ? new Promise<void>((r) => setTimeout(r, this.latencyMs)) : Promise.resolve();
  }

  async sendCode(raw: string): Promise<SendResult> {
    const email = raw.trim();
    if (!isValidEmail(email)) return { ok: false, reason: 'invalid-email' };
    await this.delay();
    if (this.forceOffline) return { ok: false, reason: 'offline' };
    const now = this.now();
    const prev = this.challenge;
    if (prev && prev.email === email && now - prev.sentAt < RESEND_AFTER_MS) return { ok: false, reason: 'too-soon' };
    this.challenge = { email, sentAt: now, expiresAt: now + EXPIRES_MS, code: DEMO_CODE };
    return { ok: true, resendAfterMs: RESEND_AFTER_MS };
  }

  async signOut() {
    this.challenge = null;
  }

  // Mode démo : aucun compte distant, la purge locale suffit.
  async deleteAccount(): Promise<DeleteResult> {
    await this.delay();
    if (this.forceOffline) return { ok: false, reason: 'offline' };
    this.challenge = null;
    return { ok: true };
  }

  async verifyCode(raw: string, code: string): Promise<VerifyResult> {
    const email = raw.trim();
    await this.delay();
    if (this.forceOffline) return { ok: false, reason: 'offline' };
    const c = this.challenge;
    if (!c || c.email !== email || c.code !== code) return { ok: false, reason: 'wrong-code' };
    if (this.now() >= c.expiresAt) return { ok: false, reason: 'expired' };
    this.challenge = null;
    return {
      ok: true,
      session: { method: 'email', email, token: `mock-${randomToken()}`, createdAt: new Date(this.now()).toISOString() },
    };
  }
}
