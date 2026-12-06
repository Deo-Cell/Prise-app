import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useServices } from '../services/ServicesProvider';
import { Ambient } from '../ui/Ambient';
import { haptic } from '../ui/haptics';
import { Logo } from '../ui/Logo';

// Verrou Face ID à l'ouverture (002 FR-018) : succès ⇒ onglets, échec ou annulation ⇒ Seuil.
export function FaceIdGate({ onDone }: { onDone: (ok: boolean) => void }) {
  const { biometric } = useServices();
  useEffect(() => {
    let alive = true;
    biometric.authenticate().then((res) => {
      if (!alive) return;
      if (res === 'success') haptic.success();
      onDone(res === 'success');
    });
    return () => {
      alive = false;
    };
  }, [biometric, onDone]);
  return (
    <Ambient testID="gate" style={styles.center}>
      <Logo withWord />
    </Ambient>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
