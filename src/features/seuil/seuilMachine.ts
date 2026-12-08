// Machine d'état du Seuil — data-model.md › SeuilStep. Reducer pur.

export type SeuilStep = 'welcome' | 'ask' | 'listening' | 'hello' | 'biometric' | 'biometricOk' | 'email' | 'code' | 'done';

export type SeuilState = {
  step: SeuilStep;
  firstName: string | null;
  micDenied: boolean;
  noBiometric: boolean;
  unavailable: boolean; // envoi du code impossible (hors ligne)
  expired: boolean;
  code: string; // ≤ 6 chiffres
  shakeKey: number;
};

export type SeuilEvent =
  | { type: 'TIMER_WELCOME' }
  | { type: 'TAP' }
  | { type: 'LISTEN' }
  | { type: 'MIC_DENIED' }
  | { type: 'NAME'; firstName: string }
  | { type: 'NO_SPEECH' }
  | { type: 'BACKGROUND' }
  | { type: 'BIO_UNAVAILABLE' }
  | { type: 'FACE_TAP' }
  | { type: 'RETRY_NAME' }
  | { type: 'BIO_OK' }
  | { type: 'BIO_FAIL' }
  | { type: 'BIO_DONE' }
  | { type: 'EMAIL_TAP' }
  | { type: 'SCRIM' }
  | { type: 'SEND_OK' }
  | { type: 'SEND_OFFLINE' }
  | { type: 'DIGIT'; code: string }
  | { type: 'CODE_WRONG' }
  | { type: 'CODE_EXPIRED' }
  | { type: 'CODE_OK' };

export const initialSeuil: SeuilState = {
  step: 'welcome',
  firstName: null,
  micDenied: false,
  noBiometric: false,
  unavailable: false,
  expired: false,
  code: '',
  shakeKey: 0,
};

export function seuilMachine(s: SeuilState, e: SeuilEvent): SeuilState {
  if (e.type === 'BIO_UNAVAILABLE') return s.noBiometric ? s : { ...s, noBiometric: true };

  switch (s.step) {
    case 'welcome':
      return e.type === 'TIMER_WELCOME' || e.type === 'TAP' ? { ...s, step: 'ask' } : s;
    case 'ask':
      if (e.type === 'LISTEN') return { ...s, step: 'listening', micDenied: false };
      if (e.type === 'MIC_DENIED') return { ...s, micDenied: true };
      return s;
    case 'listening':
      if (e.type === 'NAME') return { ...s, step: 'hello', firstName: e.firstName };
      if (e.type === 'NO_SPEECH' || e.type === 'BACKGROUND') return { ...s, step: 'ask' };
      return s;
    case 'hello':
      if (e.type === 'FACE_TAP' && !s.noBiometric) return { ...s, step: 'biometric' };
      if (e.type === 'EMAIL_TAP') return { ...s, step: 'email', unavailable: false };
      // Prénom mal compris : on le redemande (Réessayer).
      if (e.type === 'RETRY_NAME') return { ...s, step: 'ask', firstName: null };
      return s;
    case 'biometric':
      if (e.type === 'BIO_OK') return { ...s, step: 'biometricOk' };
      if (e.type === 'BIO_FAIL') return { ...s, step: 'hello' };
      return s;
    case 'biometricOk':
      return e.type === 'BIO_DONE' ? { ...s, step: 'done' } : s;
    case 'email':
      if (e.type === 'SCRIM') return { ...s, step: 'hello' };
      if (e.type === 'SEND_OFFLINE') return { ...s, unavailable: true };
      if (e.type === 'SEND_OK') return { ...s, step: 'code', code: '', expired: false, unavailable: false };
      return s;
    case 'code':
      if (e.type === 'SCRIM') return { ...s, step: 'hello', code: '' };
      if (e.type === 'DIGIT') return { ...s, code: e.code.replace(/\D/g, '').slice(0, 6) };
      if (e.type === 'CODE_WRONG') return { ...s, code: '', shakeKey: s.shakeKey + 1 };
      if (e.type === 'CODE_EXPIRED') return { ...s, code: '', expired: true };
      if (e.type === 'SEND_OK') return { ...s, code: '', expired: false };
      if (e.type === 'CODE_OK') return { ...s, step: 'done' };
      return s;
    default:
      return s;
  }
}
