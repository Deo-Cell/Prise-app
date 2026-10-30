import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Lock from 'lucide-react-native/icons/lock'; // import ciblé : le barillet embarque toutes les icônes
import type { DefiStatus } from '../features/atelier/stations';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = { title: string; durationSec: number; status: DefiStatus; onPress: () => void };

const STATUS_A11Y: Record<DefiStatus, string> = { done: 'fait', current: 'en cours', upcoming: 'verrouillé' };

// Rangée de défi (DESIGN.md §6) : 68 pt, verre fin — statut, titre ≤ 5 mots, durée.
export function DefiRow({ title, durationSec, status, onPress }: Props) {
  const t = useTheme();
  const dot = t.size.defiDot;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${STATUS_A11Y[status]}, ${durationSec} secondes`}
      accessibilityState={{ disabled: status === 'upcoming' }}
      onPress={onPress}
      style={{ opacity: status === 'upcoming' ? t.size.lockedOpacity : 1 }}
    >
      <Glass radius={t.radius.row} style={{ height: t.size.defiRowH }}>
        <View style={[styles.row, { paddingLeft: t.space.l, paddingRight: t.space.xl - 2, gap: t.space.m + 2 }]}>
          <View testID={`defi-${status}`} style={{ width: dot, height: dot }}>
            {status === 'done' && (
              <LinearGradient
                colors={[t.violet, t.magenta]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.center, { width: dot, height: dot, borderRadius: dot / 2 }]}
              >
                <Text style={[t.type.bodySMedium, { fontSize: t.size.defiGlyph, color: t.onAccent }]}>✓</Text>
              </LinearGradient>
            )}
            {status === 'current' && (
              <View
                style={[
                  styles.center,
                  { width: dot, height: dot, borderRadius: dot / 2, borderWidth: t.size.defiDotRing, borderColor: t.magenta },
                ]}
              >
                <View
                  style={{ width: t.size.defiDotCore, height: t.size.defiDotCore, borderRadius: t.size.defiDotCore / 2, backgroundColor: t.magenta }}
                />
              </View>
            )}
            {status === 'upcoming' && (
              <View
                style={[
                  styles.center,
                  { width: dot, height: dot, borderRadius: dot / 2, borderWidth: t.size.selectedBorder, borderColor: t.track },
                ]}
              >
                <Lock size={t.size.defiGlyph} color={t.ink3} strokeWidth={2} />
              </View>
            )}
          </View>
          <Text
            style={[t.type.bodyMedium, styles.flex, { fontSize: t.size.defiTitle, letterSpacing: t.size.defiTitle * -0.01, color: t.ink }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <Text style={[t.type.bodyS, styles.tabular, { fontSize: t.size.defiDur, color: t.ink2 }]}>{`${durationSec} s`}</Text>
        </View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
});
