import { StyleSheet, Text, View } from 'react-native';
import { signature } from '../features/atelier/memory';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = { date: string; topic: string; score: number; seed: number };

// Carte Mémoire (DESIGN.md §6) : date, rappel du sujet, mini-signature d'onde stable, score.
export function MemoryCard({ date, topic, score, seed }: Props) {
  const t = useTheme();
  const bars = signature(seed, t.size.memoryBars, t.size.memoryBarMax);

  return (
    <Glass radius={t.radius.row}>
      <View
        accessible
        accessibilityLabel={`${date}, ${topic}, score ${score}`}
        style={[styles.row, { paddingVertical: t.space.m + 2, paddingHorizontal: t.space.xl - 2, gap: t.space.l }]}
      >
        <View style={[styles.flex, { gap: t.space.xs - 1 }]}>
          <Text style={[t.type.caption, { fontSize: t.size.memoryDate, color: t.ink2 }]}>{date}</Text>
          <Text style={[t.type.bodyMedium, { fontSize: t.size.memorySubject, color: t.ink }]} numberOfLines={1}>
            {topic}
          </Text>
          <View testID="memory-signature" style={[styles.bars, { height: t.size.memoryBarH, marginTop: t.space.xs + 2, gap: t.size.memoryBarW }]}>
            {bars.map((h, i) => (
              <View
                key={i}
                style={{
                  width: t.size.memoryBarW,
                  height: h,
                  borderRadius: t.size.memoryBarW / 2,
                  backgroundColor: t.violet,
                  opacity: t.size.memoryBarAlpha,
                }}
              />
            ))}
          </View>
        </View>
        <Text
          style={[
            t.type.body,
            styles.tabular,
            { fontSize: t.size.memoryScore, lineHeight: t.size.memoryScore * 1.1, letterSpacing: t.size.memoryScore * -0.03, color: t.ink },
          ]}
        >
          {score}
        </Text>
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
  bars: { flexDirection: 'row', alignItems: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
});
