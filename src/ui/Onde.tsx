import { useEffect } from 'react';
import { Pressable } from 'react-native';
import { BlurMask, Canvas, Circle, Group, RadialGradient, SweepGradient, vec } from '@shopify/react-native-skia';
import {
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { breath, pulse, smooth } from './ondeMath';

type Props = {
  size: number;
  /** `busy` : analyse en cours, pulsation douce (012). */
  mode: 'idle' | 'live' | 'busy';
  level?: SharedValue<number>;
  onPress?: () => void;
  accessibilityLabel: string;
};

const DEG = Math.PI / 180;

// Anneaux — DESIGN.md §5.1 : diamètre, épaisseur, angle de départ du sweep, vitesse (°/s), gains respiration/amplitude.
const RINGS = {
  a: { d: 1.0, w: 0.04, from: 40, speed: 14, br: 0.02, amp: 0.1, opacity: 0.7 },
  b: { d: 0.86, w: 0.15, from: 200, speed: -22, br: 0.025, amp: 0.2, opacity: 1 },
  c: { d: 0.67, w: 0.05, from: 110, speed: 34, br: 0.012, amp: 0.07, opacity: 1 },
} as const;

// L'Onde : halo + 3 anneaux en sweep + cœur, animés sur le thread UI.
export function Onde({ size, mode, level, onPress, accessibilityLabel }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const box = size * 1.3;
  const c = vec(box / 2, box / 2);

  const time = useSharedValue(0);
  const amp = useSharedValue(0);
  const ampTime = useSharedValue(0); // ∫ amp dt — rotation de l'anneau B sans saut
  const modeValue = mode === 'live' ? 1 : mode === 'busy' && !reduced ? 2 : 0;
  const live = useSharedValue(modeValue);
  const spin = reduced ? 0 : 1;

  useEffect(() => {
    live.value = modeValue;
  }, [modeValue, live]);

  useFrameCallback((frame) => {
    time.value = frame.timeSinceFirstFrame / 1000;
    const target = live.value === 1 && level ? level.value : live.value === 2 ? pulse(time.value) : 0;
    amp.value = smooth(amp.value, target);
    ampTime.value += (amp.value * (frame.timeSincePreviousFrame ?? 0)) / 1000;
  });

  const br = useDerivedValue(() => breath(time.value));

  const haloOpacity = useDerivedValue(() => t.haloAlpha * Math.min(1, 0.5 + amp.value * 0.5 + br.value * 0.12));
  const haloTransform = useDerivedValue(() => [{ scale: 1 + amp.value * 0.35 + br.value * 0.05 }]);

  const coreTransform = useDerivedValue(() => [{ scale: 1 - amp.value * 0.06 }]);

  const coreR = (0.56 * size) / 2;
  const haloR = (1.25 * size) / 2;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={!onPress}
      style={{ width: box, height: box }}
    >
      <Canvas style={{ width: box, height: box }} pointerEvents="none">
        <Group origin={c} transform={haloTransform} opacity={haloOpacity}>
          <Circle c={c} r={haloR}>
            <RadialGradient c={c} r={haloR} colors={[t.violet, t.magenta, transparent]} positions={[0, 0.35, 0.66]} />
            <BlurMask blur={14} style="normal" />
          </Circle>
        </Group>
        <Ring spec={RINGS.a} size={size} spin={spin} time={time} amp={amp} ampTime={ampTime} br={br} colors={[t.violet, t.magenta, t.violet, t.violet]} />
        <Ring spec={RINGS.b} size={size} spin={spin} time={time} amp={amp} ampTime={ampTime} br={br} colors={[t.magenta, t.violet, t.magenta]} glow={t.scheme === 'dark'} ampSpin={-30} />
        <Ring spec={RINGS.c} size={size} spin={spin} time={time} amp={amp} ampTime={ampTime} br={br} colors={[t.violet, t.violet, t.magenta]} />
        <Group origin={c} transform={coreTransform}>
          <Circle c={c} r={coreR}>
            <RadialGradient c={c} r={coreR} colors={[t.core.from, t.core.to]} />
          </Circle>
        </Group>
      </Canvas>
    </Pressable>
  );
}

type RingProps = {
  spec: (typeof RINGS)[keyof typeof RINGS];
  size: number;
  spin: number;
  time: SharedValue<number>;
  amp: SharedValue<number>;
  ampTime: SharedValue<number>;
  br: SharedValue<number>;
  colors: string[];
  glow?: boolean;
  ampSpin?: number;
};

function Ring({ spec, size, spin, time, amp, ampTime, br, colors, glow = false, ampSpin = 0 }: RingProps) {
  const box = size * 1.3;
  const c = vec(box / 2, box / 2);
  const stroke = spec.w * size;
  const radius = (spec.d * size - stroke) / 2;

  const transform = useDerivedValue(() => {
    const deg = spec.from + spin * (spec.speed * time.value + ampSpin * ampTime.value);
    return [{ rotate: deg * DEG }, { scale: 1 + br.value * spec.br + amp.value * spec.amp }];
  });

  return (
    <Group origin={c} transform={transform}>
      {glow && (
        <Circle c={c} r={radius} style="stroke" strokeWidth={stroke} opacity={0.6}>
          <SweepGradient c={c} colors={colors} />
          <BlurMask blur={10} style="normal" />
        </Circle>
      )}
      <Circle c={c} r={radius} style="stroke" strokeWidth={stroke} opacity={spec.opacity}>
        <SweepGradient c={c} colors={colors} />
      </Circle>
    </Group>
  );
}
