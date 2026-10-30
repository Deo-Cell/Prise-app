import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { haptic } from './haptics';

type Props = { value: boolean; onChange: (v: boolean) => void; disabled?: boolean; accessibilityLabel: string };

// Interrupteur 48 × 29 — magenta quand actif (DESIGN.md §5.5).
export function Switch({ value, onChange, disabled = false, accessibilityLabel }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    p.value = reduced || disabled ? withTiming(value ? 1 : 0, { duration: t.motion.durations.instant }) : withSpring(value ? 1 : 0, t.motion.geste);
  }, [value, reduced, disabled, p, t.motion]);

  const travel = t.size.switchW - t.size.switchKnob - t.size.switchInset * 2;
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.value, [0, 1], [t.track, t.magenta]) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: p.value * travel }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={(t.size.hitMin - t.size.switchH) / 2}
      onPress={() => {
        haptic.notch();
        onChange(!value);
      }}
      style={{ opacity: disabled ? 0.4 : 1 }}
    >
      <Animated.View style={[{ width: t.size.switchW, height: t.size.switchH, borderRadius: t.size.switchH / 2 }, track]}>
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: t.size.switchInset,
              left: t.size.switchInset,
              width: t.size.switchKnob,
              height: t.size.switchKnob,
              borderRadius: t.size.switchKnob / 2,
              backgroundColor: t.switchKnob,
              shadowColor: t.dockShadow.shadowColor,
              shadowOpacity: 0.2,
              shadowRadius: 2,
              shadowOffset: { width: 0, height: 2 },
            },
            knob,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
