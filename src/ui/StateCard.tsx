import { StyleSheet, Text, View } from 'react-native';
import { STATE_COPY } from '../features/states/copy';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { TextButton } from './TextButton';

type Props = { testID: string; label: string; onRetry?: () => void; retryLabel?: string };

// Carte d'état (013 FR-007/FR-008) : vide ou erreur, une phrase et, si besoin, « Réessayer ».
export function StateCard({ testID, label, onRetry, retryLabel = STATE_COPY.retry }: Props) {
  const t = useTheme();
  return (
    <Glass radius={t.radius.row}>
      <View
        testID={testID}
        accessibilityLiveRegion="polite"
        style={[styles.center, { paddingVertical: t.space.l, paddingHorizontal: t.space.xl - 2, gap: t.space.xs }]}
      >
        <Text style={[t.type.bodyMedium, { fontSize: t.size.memorySubject, color: t.ink }]}>{label}</Text>
        {onRetry && <TextButton label={retryLabel} onPress={onRetry} />}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center' } });
