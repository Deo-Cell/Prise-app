import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';

// Fond commun : bg + glow.ambient (bas) + glow.blob (haut-droite) — DESIGN.md §2 « Règle d'usage ».
export function Ambient({ children, style, testID }: { children?: ReactNode; style?: ViewStyle; testID?: string }) {
  const t = useTheme();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) =>
    setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const ambientR = box.w * 0.9;
  const blobR = box.w * 0.6;

  return (
    <View testID={testID} style={[styles.fill, { backgroundColor: t.bg }, style]} onLayout={onLayout}>
      {box.w > 0 && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Circle cx={box.w / 2} cy={box.h} r={ambientR}>
            <RadialGradient c={vec(box.w / 2, box.h)} r={ambientR} colors={[t.glow.ambient, transparent]} positions={[0, 0.62]} />
          </Circle>
          <Circle cx={box.w} cy={0} r={blobR}>
            <RadialGradient c={vec(box.w, 0)} r={blobR} colors={[t.glow.blob, transparent]} positions={[0, 1]} />
          </Circle>
        </Canvas>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
