import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  visible?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Entrée « souffle » : opacity 0→1, translateY 10→0. Avec visible=false : fondu de sortie (300 ms).
export function Enter({ children, delay = 0, duration, visible = true, style }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  const ms = duration ?? t.motion.durations.screen;

  useEffect(() => {
    const [x1, y1, x2, y2] = t.motion.ease.souffle;
    p.value = visible
      ? withDelay(delay, withTiming(1, { duration: ms, easing: Easing.bezier(x1, y1, x2, y2) }))
      : withTiming(0, { duration: t.motion.durations.fade });
  }, [visible, delay, ms, p, t.motion]);

  const offset = reduced ? 0 : t.size.enterOffset;
  const anim = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * offset }],
  }));

  return (
    <Animated.View style={[style, anim]} pointerEvents={visible ? 'auto' : 'none'}>
      {children}
    </Animated.View>
  );
}
