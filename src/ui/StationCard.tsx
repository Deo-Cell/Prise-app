import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Canvas, Circle, Group, Path, Skia, vec } from '@shopify/react-native-skia';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = {
  name: string;
  color: string;
  done: number;
  total: number;
  selected: boolean;
  locked: boolean;
  onPress: () => void;
};

// Carte de station (DESIGN.md §6) : 146 × 172, rayon 34, verre teinté, anneau de progression à la teinte.
export function StationCard({ name, color, done, total, selected, locked, onPress }: Props) {
  const t = useTheme();
  const s = t.size.stationRing;
  const stroke = t.size.stationRingStroke;
  const r = (s - stroke) / 2;
  const c = vec(s / 2, s / 2);
  const arc = useMemo(() => Skia.PathBuilder.Make().addCircle(s / 2, s / 2, r).build(), [s, r]);
  const progress = total ? done / total : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${done} sur ${total}${locked ? ', verrouillée' : ''}`}
      accessibilityState={{ selected, disabled: locked }}
      onPress={onPress}
      style={{ opacity: locked ? t.size.lockedOpacity : 1 }}
    >
      <Glass tint={color} radius={t.radius.slab} style={{ width: t.size.stationW, height: t.size.stationH }}>
        <View style={[styles.content, { paddingTop: t.space.l, paddingHorizontal: t.space.l + 2, paddingBottom: t.space.l + 2 }]}>
          <View style={{ width: s, height: s }}>
            <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
              <Circle c={c} r={r} style="stroke" strokeWidth={stroke} color={t.track} />
              {progress > 0 && (
                <Group origin={c} transform={[{ rotate: -Math.PI / 2 }]}>
                  <Path path={arc} style="stroke" strokeWidth={stroke} start={0} end={progress} color={color} />
                </Group>
              )}
            </Canvas>
            <View style={[StyleSheet.absoluteFill, styles.center]}>
              <Text style={[t.type.caption, styles.tabular, { fontSize: t.size.stationCount, color: t.ink2 }]}>
                {`${done}/${total}`}
              </Text>
            </View>
          </View>
          <Text
            style={[t.type.titleS, { fontSize: t.size.stationName, letterSpacing: t.size.stationName * -0.02, color: t.ink }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {name}
          </Text>
        </View>
      </Glass>
      {selected && (
        <View
          testID="station-selected"
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: t.radius.slab, borderWidth: t.size.selectedBorder, borderColor: color },
          ]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'space-between', alignItems: 'flex-start' },
  center: { alignItems: 'center', justifyContent: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
});
