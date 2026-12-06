import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = { width?: number | `${number}%`; height: number; radius?: number; style?: StyleProp<ViewStyle> };

// Squelette de verre (013 FR-006) : la forme du contenu attendu, opacité pulsée sur le thread UI ; fixe si « Réduire les animations ».
export function Skeleton({ width, height, radius, style }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const p = useSharedValue(1);

  useEffect(() => {
    if (reduced) {
      p.value = t.size.skeletonDim;
      return;
    }
    p.value = withRepeat(withTiming(t.size.skeletonDim, { duration: t.size.skeletonPulse, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(p);
  }, [reduced, p, t.size.skeletonDim, t.size.skeletonPulse]);

  const anim = useAnimatedStyle(() => ({ opacity: p.value }));

  return (
    <Animated.View style={[anim, width !== undefined && { width }, style]} importantForAccessibility="no-hide-descendants">
      <Glass radius={radius ?? t.radius.row} style={{ height }} />
    </Animated.View>
  );
}
