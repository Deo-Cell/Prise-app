import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Canvas, Rect, RadialGradient, vec } from '@shopify/react-native-skia';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { useGlassMode } from './glassMode';

type Props = {
  level?: 'thin' | 'thick';
  radius?: number;
  tint?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

const BLUR = { thin: 40, thick: 70 } as const;

// Verre liquide des cartes — flou → matière → contour fin uniforme (005 R1 : sans liseré blanc au sommet),
// aplat opaque avec « Réduire la transparence ». Le Liquid Glass système reste réservé aux barres et feuilles natives.
export function Glass({ level = 'thin', radius, tint, style, children }: Props) {
  const t = useTheme();
  const opaque = useGlassMode() === 'opaque';
  const r = radius ?? t.radius.card;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) =>
    tint && setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  return (
    <View style={[{ borderRadius: r }, t.shadow, style]}>
      <View
        testID="glass"
        onLayout={onLayout}
        style={[
          styles.clip,
          { borderRadius: r, borderWidth: StyleSheet.hairlineWidth, borderColor: t.cardBorder },
        ]}
      >
        {opaque && (
          <View testID="glass-fill" style={[StyleSheet.absoluteFill, { backgroundColor: t.sheet }]} />
        )}
        {!opaque && (
          <>
            <BlurView intensity={BLUR[level]} tint={t.blurTint} style={StyleSheet.absoluteFill} />
            {level === 'thick' ? (
              <View testID="glass-fill" style={[StyleSheet.absoluteFill, { backgroundColor: t.sheet }]} />
            ) : (
              <LinearGradient
                colors={[t.glass.from, t.glass.mid, t.glass.to]}
                locations={[0, 0.45, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.35, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            )}
          </>
        )}
        {tint && box.w > 0 && (
          <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
            <Rect x={0} y={0} width={box.w} height={box.h} opacity={t.tintAlpha}>
              <RadialGradient c={vec(0, 0)} r={Math.max(box.w, box.h)} colors={[tint, transparent]} positions={[0, 0.6]} />
            </Rect>
          </Canvas>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { flexGrow: 1, overflow: 'hidden' },
});
