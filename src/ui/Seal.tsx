import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Canvas, Circle, Group, Path, RadialGradient, Skia, SweepGradient, vec } from '@shopify/react-native-skia';
import { useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { haptic } from './haptics';

type Props = { progress: number; initial: string; onPress: () => void; accessibilityLabel: string };

// Sceau profil (DESIGN.md §5.5, 005 R3) : initiale du prénom sur disque net (dégradé des molettes),
// anneau violet → magenta à 72 % sans prise du jour, 100 % une fois faite.
export function Seal({ progress, initial, onPress, accessibilityLabel }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const s = t.size.seal;
  const inner = s - t.size.sealInset * 2;
  const stroke = (inner / 2) * 0.2;
  const c = vec(s / 2, s / 2);
  const r = inner / 2 - stroke / 2;
  const p = useSharedValue(progress);

  useEffect(() => {
    p.value = reduced ? withTiming(progress, { duration: t.motion.durations.instant }) : withSpring(progress, t.motion.souffle);
  }, [progress, reduced, p, t.motion]);

  const circle = useMemo(() => {
    return Skia.PathBuilder.Make().addCircle(s / 2, s / 2, r).build();
  }, [s, r]);
  const end = useDerivedValue(() => p.value);
  const fromTop = [{ rotate: -Math.PI / 2 }];
  const hit = (t.size.hitMin - s) / 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={hit}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
    >
      <View
        testID="seal"
        style={[
          styles.disc,
          t.shadow,
          { width: s, height: s, borderRadius: s / 2, borderWidth: StyleSheet.hairlineWidth, borderColor: t.cardBorder },
        ]}
      >
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Circle c={c} r={s / 2}>
            <RadialGradient c={vec(s * 0.4, s * 0.3)} r={s / 2} colors={[t.knob.from, t.knob.to]} />
          </Circle>
          <Circle c={c} r={r} style="stroke" strokeWidth={stroke} color={t.track} />
          <Group origin={c} transform={fromTop}>
            <Path path={circle} style="stroke" strokeWidth={stroke} start={0} end={end}>
              <SweepGradient c={c} colors={[t.violet, t.magenta]} />
            </Path>
          </Group>
        </Canvas>
        {!!initial && (
          <Text
            testID="seal-initial"
            accessibilityElementsHidden
            importantForAccessibility="no"
            allowFontScaling={false}
            style={[
              t.type.titleS,
              styles.initial,
              { fontSize: t.size.sealInitial, lineHeight: t.size.sealInitial, letterSpacing: 0, color: t.ink },
            ]}
          >
            {initial}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
  initial: { includeFontPadding: false, textAlign: 'center' },
});
