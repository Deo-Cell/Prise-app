import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

export type GlassMode = 'native' | 'recipe' | 'opaque';

export function nativeGlassAvailable() {
  if (Platform.OS !== 'ios') return false;
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

// Rendu du verre : Liquid Glass natif (iOS 26+), recette 3 couches sinon, aplat si « Réduire la transparence ».
export function useGlassMode(): GlassMode {
  const [native] = useState(nativeGlassAvailable);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((v) => alive && setReduce(v))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  if (reduce) return 'opaque';
  return native ? 'native' : 'recipe';
}
