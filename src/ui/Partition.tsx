import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { PrepPart, Word } from '../features/prise/analysis';
import { band, karaoke, wordIndexAt, wordX } from '../features/prise/partition';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = {
  words: readonly Word[];
  parts: readonly PrepPart[];
  pos: number;
  started: boolean;
  focus: number | null;
  onTic: (i: number) => void;
};

const TIC_ALPHA = 0.45; // tic non joué : violet 45 % (DESIGN.md §5.3)
const KARAOKE_OPACITY = [0.25, 0.55, 1, 0.55, 0.25];

// La Partition (DESIGN.md §5.3) : bande PREP, une barre par mot, repères de tics, tête de lecture, karaoké.
export function Partition({ words, parts, pos, started, focus, onTic }: Props) {
  const t = useTheme();
  const n = words.length;
  const k = wordIndexAt(pos, n);
  const pct = (x: number) => `${(x * 100).toFixed(2)}%` as const;

  return (
    <Glass radius={t.radius.card}>
      <View style={{ padding: t.size.partitionPad, paddingBottom: t.size.partitionPad - 2, gap: t.space.m }}>
        <View testID="prep-band" style={[styles.row, { height: t.size.bandH, gap: t.size.bandGap }]}>
          {band(parts, n).map((b, i) =>
            b.present ? (
              <LinearGradient
                key={i}
                colors={[t.violet, t.magenta]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: b.share, borderRadius: t.size.bandH / 2 }}
              />
            ) : (
              <View key={i} style={{ flex: b.share, borderRadius: t.size.bandH / 2, backgroundColor: t.track }} />
            ),
          )}
        </View>

        <View style={{ height: t.size.waveZone }}>
          <View style={[styles.bars, { height: t.size.waveBars }]}>
            {words.map((w, i) => {
              const played = started && i <= k;
              return (
                <View
                  key={i}
                  testID={played ? 'bar-played' : 'bar'}
                  style={{
                    width: t.size.waveBarW,
                    height: w.silence ? t.size.waveSilence : w.energy,
                    borderRadius: t.size.waveBarW,
                    backgroundColor: played ? t.magenta : w.tic ? t.violet : t.track,
                    opacity: !played && w.tic ? TIC_ALPHA : 1,
                  }}
                />
              );
            })}
          </View>

          {words.map((w, i) =>
            w.tic ? (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`tic ${w.text}`}
                onPress={() => onTic(i)}
                style={[
                  styles.marker,
                  { left: pct(wordX(i, n)), width: t.size.ticHit, height: t.size.ticHit, marginLeft: -t.size.ticHit / 2, top: -t.size.ticHit / 2 + t.size.ticDot },
                ]}
              >
                <View
                  style={{
                    width: t.size.ticDot,
                    height: t.size.ticDot,
                    borderRadius: t.size.ticDot / 2,
                    backgroundColor: t.magenta,
                    shadowColor: t.magenta,
                    shadowOpacity: 1,
                    shadowRadius: t.size.ticDot / 2,
                    shadowOffset: { width: 0, height: 0 },
                  }}
                />
              </Pressable>
            ) : null,
          )}

          <View
            testID="playhead"
            pointerEvents="none"
            style={[styles.playhead, { left: pct(pos), top: t.space.m + 2, width: t.size.playhead, backgroundColor: t.ink }]}
          />

          {focus != null && words[focus] && (
            <View pointerEvents="none" style={[styles.focus, { left: pct(wordX(focus, n)), top: -(t.size.ticHit - t.space.s - 2) }]}>
              <Glass level="thick" radius={t.radius.field - 6}>
                <Text
                  testID="tic-bubble"
                  numberOfLines={1}
                  style={[
                    t.type.bodySMedium,
                    { fontSize: t.size.defiDur, color: t.magenta, paddingVertical: t.space.xs + 2, paddingHorizontal: t.space.m },
                  ]}
                >
                  {`« ${words[focus].text} »`}
                </Text>
              </Glass>
            </View>
          )}
        </View>

        <View testID="karaoke" style={[styles.karaoke, { height: t.size.karaokeH, gap: t.space.s - 1 }]}>
          {karaoke(words, k).map((w) => (
            <Text
              key={w.offset}
              numberOfLines={1}
              style={[
                w.offset === 0 ? t.type.bodyMedium : t.type.body,
                {
                  fontSize: t.size.karaokeText,
                  opacity: KARAOKE_OPACITY[w.offset + 2],
                  color: w.tic ? t.magenta : w.offset === 0 ? t.ink : t.ink2,
                },
              ]}
            >
              {w.text}
            </Text>
          ))}
        </View>
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  bars: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  marker: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  playhead: { position: 'absolute', bottom: 0, borderRadius: 1 },
  focus: { position: 'absolute', width: 0, alignItems: 'center' },
  karaoke: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
