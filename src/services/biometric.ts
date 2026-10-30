import * as LocalAuthentication from 'expo-local-authentication';

export interface BiometricAuth {
  isAvailable(): Promise<boolean>;
  authenticate(): Promise<'success' | 'failed' | 'cancelled'>;
}

const CANCELLED = new Set(['user_cancel', 'system_cancel', 'app_cancel']);

// Biométrie locale réelle (Face ID) — indisponible dans Expo Go iOS : isAvailable() renvoie alors false.
export const localBiometric: BiometricAuth = {
  async isAvailable() {
    try {
      const [hardware, enrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      return hardware && enrolled;
    } catch {
      return false;
    }
  },
  async authenticate() {
    try {
      const res = await LocalAuthentication.authenticateAsync({ disableDeviceFallback: true });
      if (res.success) return 'success';
      return CANCELLED.has(res.error) ? 'cancelled' : 'failed';
    } catch {
      return 'failed';
    }
  },
};
