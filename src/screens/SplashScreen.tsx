import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Canvas, Circle, Group, RadialGradient, SweepGradient, BlurMask, vec } from '@shopify/react-native-skia';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { haptic } from '../ui/haptics';
import { splashTimeline } from './splashTimeline';

const bezier = ([a, b, c, d]: readonly number[]) => Easing.bezier(a, b, c, d);
const RING_INNER = 0.86; // masque radial du prototype : transparent jusqu'à 86 %

// Splash 2,7 s : anneau qui tourne en entrant → point qui se pose avec rebond → « prise » → sortie.
export function SplashScreen({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const tl = splashTimeline(reduced);
  const finished = useRef(false);

  const glow = useSharedValue(0);
  const ring = useSharedValue(0);
  const dot = useSharedValue(0);
  const word = useSharedValue(0);
  const out = useSharedValue(0);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  useEffect(() => {
    glow.value = withDelay(tl.glow.delay, withTiming(1, { duration: tl.glow.duration, easing: bezier(t.motion.ease.souffle) }));
    ring.value = withDelay(tl.ring.delay, withTiming(1, { duration: tl.ring.duration, easing: bezier(tl.ring.ease) }));
    dot.value = withDelay(
      tl.dot.delay,
      withSequence(
        withTiming(tl.dot.peakAt, { duration: tl.dot.duration * tl.dot.peakAt, easing: bezier(tl.dot.ease) }),
        withTiming(1, { duration: tl.dot.duration * (1 - tl.dot.peakAt), easing: bezier(tl.dot.ease) }),
      ),
    );
    word.value = withDelay(tl.word.delay, withTiming(1, { duration: tl.word.duration, easing: bezier(tl.word.ease) }));
    out.value = withDelay(tl.out.delay, withTiming(1, { duration: tl.out.duration, easing: bezier(tl.out.ease) }));

    const h = setTimeout(() => haptic.tap(), tl.haptic);
    const d = setTimeout(finish, tl.done);
    return () => {
      clearTimeout(h);
      clearTimeout(d);
    };
    // Séquence jouée une seule fois au montage.
  }, []);

  const mark = t.size.splashMark;
  const haloSize = t.size.splashHalo;
  const stroke = (mark / 2) * (1 - RING_INNER);
  const c = vec(mark / 2, mark / 2);
  const hc = vec(haloSize / 2, haloSize / 2);

  const all = useAnimatedStyle(() => ({
    opacity: 1 - out.value,
    transform: [{ scale: 1 + (tl.out.scale - 1) * out.value }],
  }));

  const haloStyle = useAnimatedStyle(() => {
    const p = glow.value;
    const k = tl.glow.peakAt;
    const opacity = p < k ? p / k : 1 - ((p - k) / (1 - k)) * (1 - tl.glow.rest);
    const scale =
      p < k ? tl.glow.from + (tl.glow.peak - tl.glow.from) * (p / k) : tl.glow.peak + (1 - tl.glow.peak) * ((p - k) / (1 - k));
    return { opacity, transform: [{ scale }] };
  });

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value,
    transform: [
      { scale: tl.ring.fromScale + (1 - tl.ring.fromScale) * ring.value },
      { rotate: `${-tl.ring.rotate * (1 - ring.value)}deg` },
    ],
  }));

  const dotStyle = useAnimatedStyle(() => {
    const p = dot.value;
    const k = tl.dot.peakAt;
    const first = p <= k;
    const q = first ? p / k : (p - k) / (1 - k);
    const peak = 1 + tl.dot.overshoot;
    const scale = first ? peak * q : peak + (1 - peak) * q;
    const move = first ? 1 : 1 - q; // reste décalé jusqu'au pic, puis se pose
    return {
      opacity: first ? q : 1,
      transform: [{ translateX: tl.dot.from.x * move }, { translateY: tl.dot.from.y * move }, { scale }],
    };
  });

  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.value,
    transform: [{ translateY: (1 - word.value) * tl.word.offset }],
  }));

  const dotSize = t.size.splashDot;

  return (
    <Pressable
      testID="splash"
      accessibilityRole="button"
      accessibilityLabel="prise"
      onPress={finish}
      style={[styles.fill, { backgroundColor: t.bg }]}
    >
      <Animated.View style={[styles.center, { gap: t.space.xxl - 2 }, all]}>
        <View style={{ width: mark, height: mark }}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.abs,
              { width: haloSize, height: haloSize, left: (mark - haloSize) / 2, top: (mark - haloSize) / 2 },
              haloStyle,
            ]}
          >
            <Canvas style={{ width: haloSize, height: haloSize }}>
              <Circle c={hc} r={haloSize / 2}>
                <RadialGradient c={hc} r={haloSize / 2} colors={[t.glow.splash, transparent]} positions={[0, 0.62]} />
                <BlurMask blur={10} style="normal" />
              </Circle>
            </Canvas>
          </Animated.View>

          <Animated.View style={[styles.abs, { width: mark, height: mark }, ringStyle]}>
            <Canvas style={{ width: mark, height: mark }}>
              <Group origin={c} transform={[{ rotate: (200 * Math.PI) / 180 }]}>
                <Circle c={c} r={mark / 2 - stroke / 2} style="stroke" strokeWidth={stroke}>
                  <SweepGradient c={c} colors={[t.violet, t.magenta, t.violet]} />
                </Circle>
              </Group>
            </Canvas>
          </Animated.View>

          <Animated.View
            style={[
              styles.abs,
              {
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                left: mark / 2 - t.size.splashDotInset,
                top: mark / 2 - t.size.splashDotInset,
                backgroundColor: t.magenta,
                shadowColor: t.magenta,
                shadowOpacity: 1,
                shadowRadius: t.size.splashDotGlow,
                shadowOffset: { width: 0, height: 0 },
              },
              dotStyle,
            ]}
          />
        </View>

        <Animated.Text style={[t.type.titleS, { fontSize: t.size.splashWord, letterSpacing: t.size.splashWord * -0.03, color: t.ink }, wordStyle]}>
          prise
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
});
