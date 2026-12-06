import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STATE_COPY } from '../features/states/copy';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { Glass } from '../ui/Glass';
import { PillButton } from '../ui/PillButton';
import { TextButton } from '../ui/TextButton';

type Props = { busy: boolean; onRetry: () => void; onClose: () => void };

// Fin de Prise en erreur (013 FR-008) : 4 mots ; actions dans la zone du pouce ; « Réessayer » ne relance que l'étape manquante.
export function PriseErrorScreen({ busy, onRetry, onClose }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Ambient testID="prise-error">
      <View style={[styles.fill, { paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) }]}>
        <View style={styles.center}>
          <Glass radius={t.radius.row}>
            <View accessibilityLiveRegion="polite" style={{ paddingVertical: t.space.l, paddingHorizontal: t.space.xl }}>
              <Text style={[t.type.bodyMedium, { color: t.ink }]}>{STATE_COPY.priseError}</Text>
            </View>
          </Glass>
        </View>
        <View style={[styles.actions, { gap: t.space.s, minHeight: t.size.pill + t.size.textButton + t.space.s }]}>
          {busy ? (
            <ActivityIndicator testID="prise-retrying" color={t.ink2} />
          ) : (
            <>
              <PillButton label={STATE_COPY.retry} onPress={onRetry} />
              <TextButton label={STATE_COPY.close} onPress={onClose} />
            </>
          )}
        </View>
      </View>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { justifyContent: 'center' },
});
