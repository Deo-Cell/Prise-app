import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Canvas, Circle, Group, Path, RadialGradient, Skia, SweepGradient, vec } from '@shopify/react-native-skia';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { DIAL_START_DEG, DIAL_SWEEP, needleAngle } from '../features/today/dials';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { haptic } from './haptics';

type Props = {
  label: string;
  value: string;
  progress: number; // 0–0.78
  onPress: () => void;
  accessibilityLabel: string;
};

// Molette de verre — cadran 58 pt : arc violet → magenta depuis 220°, aiguille au ressort « geste ».
export function Dial({ label, value, progress, onPress, accessibilityLabel }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(progress);

  useEffect(() => {
    p.value = reduced ? withTiming(progress, { duration: t.motion.durations.instant }) : withSpring(progress, t.motion.geste);
  }, [progress, reduced, p, t.motion]);

  const knob = t.size.dialKnob;
  const ring = t.size.dialKnobInset;
  const c = vec(knob / 2, knob / 2);
  const r = (knob - ring) / 2;

  // Skia mesure les angles depuis 3 h ; le prototype (conic-gradient) depuis midi.
  const arc = useMemo(() => {
    return Skia.PathBuilder.Make()
      .addArc({ x: ring / 2, y: ring / 2, width: knob - ring, height: knob - ring }, 0, DIAL_SWEEP * 360)
      .build();
  }, [knob, ring]);
  const rotation = [{ rotate: ((DIAL_START_DEG - 90) * Math.PI) / 180 }];
  const end = useDerivedValue(() => Math.min(1, Math.max(0, p.value / DIAL_SWEEP)));

  const needle = useAnimatedStyle(() => ({ transform: [{ rotate: `${needleAngle(p.value)}deg` }] }));

  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: value }}
      onPress={() => {
        haptic.notch();
        onPress();
      }}
      style={styles.flex}
    >
      <Glass radius={t.size.dialRadius} style={{ height: t.size.dialH }}>
        <View style={[styles.row, { paddingLeft: t.space.xl - 2, paddingRight: t.space.m + 2 }]}>
          <View style={{ gap: t.space.s - 2 }}>
            <Text style={[t.type.caption, { color: t.ink2 }]}>{label}</Text>
            <Text
              style={[
                t.type.titleS,
                styles.tabular,
                { fontSize: t.size.dialValue, lineHeight: t.size.dialValue * 1.15, letterSpacing: t.size.dialValue * -0.02, color: t.ink },
              ]}
            >
              {value}
            </Text>
          </View>
          <View style={{ width: knob, height: knob }}>
            <Canvas style={StyleSheet.absoluteFill}>
              <Group origin={c} transform={rotation}>
                <Path path={arc} style="stroke" strokeWidth={ring} color={t.track} />
                <Path path={arc} style="stroke" strokeWidth={ring} start={0} end={end}>
                  <SweepGradient c={c} colors={[t.violet, t.magenta]} positions={[0, DIAL_SWEEP]} />
                </Path>
              </Group>
              <Circle c={c} r={r - ring / 2}>
                <RadialGradient c={vec(knob * 0.4, knob * 0.3)} r={knob / 2} colors={[t.knob.from, t.knob.to]} />
              </Circle>
            </Canvas>
            <Animated.View style={[StyleSheet.absoluteFill, needle]} pointerEvents="none">
              <View
                style={{
                  position: 'absolute',
                  top: ring + t.size.needleTop,
                  left: (knob - t.size.needleW) / 2,
                  width: t.size.needleW,
                  height: t.size.needleH,
                  borderRadius: t.size.needleW / 2,
                  backgroundColor: t.needle,
                }}
              />
            </Animated.View>
          </View>
        </View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tabular: { fontVariant: ['tabular-nums'] },
});
