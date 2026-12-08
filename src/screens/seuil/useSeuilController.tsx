import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react';
import { AppState, Linking } from 'react-native';
import { initialSeuil, seuilMachine, type SeuilEvent, type SeuilState } from '../../features/seuil/seuilMachine';
import { MockAuthService, randomToken } from '../../services/auth';
import type { MicLevel } from '../../services/mic';
import { useServices } from '../../services/ServicesProvider';
import { useTheme } from '../../theme/ThemeProvider';
import { haptic } from '../../ui/haptics';

export type SeuilController = {
  s: SeuilState;
  dispatch: Dispatch<SeuilEvent>;
  mic: MicLevel;
  email: string;
  setEmail: (v: string) => void;
  canResend: boolean;
  onOnde: () => Promise<unknown>;
  onFaceId: () => Promise<unknown>;
  onSendCode: () => Promise<unknown>;
  onResend: () => Promise<void>;
  onCode: (code: string) => Promise<unknown>;
};

const SeuilContext = createContext<SeuilController | null>(null);

// État et actions du Seuil, partagés par l'écran et sa feuille système (research R4).
function useSeuilState(onDone: () => void): SeuilController {
  const t = useTheme();
  const { store, auth, biometric, mic, nameRecognizer } = useServices();
  const [s, dispatch] = useReducer(seuilMachine, initialSeuil);
  const [email, setEmail] = useState('');
  const [sentAt, setSentAt] = useState<number | null>(null);
  const [resendAfterMs, setResendAfterMs] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const listenAbort = useRef<AbortController | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const stopListening = useCallback(() => {
    listenAbort.current?.abort();
    listenAbort.current = null;
    mic.stop();
  }, [mic]);

  // Bienvenue : effleurement à 1,3 s, question à 2,7 s ; biométrie disponible ?
  useEffect(() => {
    later(() => haptic.tap(), t.motion.durations.welcomeHaptic);
    later(() => dispatch({ type: 'TIMER_WELCOME' }), t.motion.durations.welcomeHold);
    // Compte réel (Supabase) : seul l'e-mail ouvre une vraie session ; Face ID ne créerait qu'un espace local séparé.
    const realAccount = !(auth instanceof MockAuthService);
    biometric.isAvailable().then((ok) => (!ok || realAccount) && dispatch({ type: 'BIO_UNAVAILABLE' }));
    // Reconnexion après « Se déconnecter » : le prénom est déjà connu de l'appareil, on ne le redemande pas.
    let alive = true;
    store
      .getProfile()
      .catch(() => null)
      .then((p) => {
        if (!alive || !p) return;
        dispatch({ type: 'TAP' });
        dispatch({ type: 'LISTEN' });
        dispatch({ type: 'NAME', firstName: p.firstName });
      });
    const pending = timers.current;
    return () => {
      alive = false;
      pending.forEach(clearTimeout);
      listenAbort.current?.abort();
    };
  }, [later, biometric, auth, store, t.motion.durations]);

  // Mise en arrière-plan : l'écoute est annulée.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && listenAbort.current) {
        stopListening();
        dispatch({ type: 'BACKGROUND' });
      }
    });
    return () => sub.remove();
  }, [stopListening]);

  useEffect(() => {
    if (s.step === 'done') onDone();
  }, [s.step, onDone]);

  // « Renvoyer » disponible après le délai imposé par le service (60 s).
  useEffect(() => {
    if (sentAt == null) return;
    setCanResend(false);
    const id = setTimeout(() => setCanResend(true), resendAfterMs);
    return () => clearTimeout(id);
  }, [sentAt, resendAfterMs]);

  const onOnde = async () => {
    if (s.step === 'welcome') return dispatch({ type: 'TAP' });
    if (s.step !== 'ask') return;
    if (s.micDenied) return Linking.openSettings();
    if ((await mic.requestPermission()) === 'denied') return dispatch({ type: 'MIC_DENIED' });

    haptic.impact();
    // Moteur vocal réel : il capte lui-même le micro (une seule capture, 011 R3).
    if (!nameRecognizer.capturesAudio) await mic.start();
    dispatch({ type: 'LISTEN' });
    const ctrl = new AbortController();
    listenAbort.current = ctrl;
    const res = await nameRecognizer.listen({ level: mic.level, signal: ctrl.signal });
    if (res.kind === 'cancelled') return;
    stopListening();
    if (res.kind === 'name') {
      await store.setProfile({ firstName: res.firstName, createdAt: new Date().toISOString() });
      haptic.success();
      dispatch({ type: 'NAME', firstName: res.firstName });
    } else {
      dispatch({ type: 'NO_SPEECH' });
      // Reconnaissance vocale refusée : même issue que le micro refusé (011 FR-005).
      if (res.kind === 'denied') dispatch({ type: 'MIC_DENIED' });
    }
  };

  const onFaceId = async () => {
    dispatch({ type: 'FACE_TAP' });
    const res = await biometric.authenticate();
    if (res !== 'success') {
      haptic.impact();
      return dispatch({ type: 'BIO_FAIL' });
    }
    await store.setSession({ method: 'biometric', token: `local-${randomToken()}`, createdAt: new Date().toISOString() });
    haptic.success();
    dispatch({ type: 'BIO_OK' });
    later(() => dispatch({ type: 'BIO_DONE' }), t.motion.durations.bioDone);
  };

  const onSendCode = async () => {
    const res = await auth.sendCode(email);
    if (res.ok) {
      setResendAfterMs(res.resendAfterMs);
      setSentAt(Date.now());
      return dispatch({ type: 'SEND_OK' });
    }
    if (res.reason === 'too-soon') return haptic.impact();
    if (res.reason === 'offline') {
      haptic.impact();
      dispatch({ type: 'SEND_OFFLINE' });
    }
  };

  const onResend = async () => {
    const res = await auth.sendCode(email);
    if (res.ok) {
      setResendAfterMs(res.resendAfterMs);
      setSentAt(Date.now());
      dispatch({ type: 'SEND_OK' });
    }
  };

  const onCode = async (code: string) => {
    dispatch({ type: 'DIGIT', code });
    if (code.length < 6) return;
    const res = await auth.verifyCode(email, code);
    if (res.ok) {
      await store.setSession(res.session);
      haptic.success();
      return dispatch({ type: 'CODE_OK' });
    }
    haptic.impact();
    dispatch({ type: res.reason === 'expired' ? 'CODE_EXPIRED' : 'CODE_WRONG' });
  };

  return { s, dispatch, mic, email, setEmail, canResend, onOnde, onFaceId, onSendCode, onResend, onCode };
}

export function SeuilControllerProvider({ onDone, children }: { onDone: () => void; children: ReactNode }) {
  const value = useSeuilState(onDone);
  return <SeuilContext.Provider value={value}>{children}</SeuilContext.Provider>;
}

export function useSeuilController(): SeuilController {
  const ctx = useContext(SeuilContext);
  if (!ctx) throw new Error('useSeuilController hors de SeuilControllerProvider');
  return ctx;
}
