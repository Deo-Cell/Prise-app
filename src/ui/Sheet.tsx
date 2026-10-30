import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { Scrim } from './Scrim';

type Padding = { top: number; horizontal: number; bottom: number };

type Props = {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
  /** Ancrage haut (feuille Profil : 58) ; sinon la feuille est ancrée en bas et prend la hauteur du contenu. */
  top?: number;
  handle?: boolean;
  dismissOnDrag?: boolean;
  scrollable?: boolean;
  padding?: Padding;
};

const DISMISS_RATIO = 0.25;
const DISMISS_VELOCITY = 1000;

// Feuille de verre épais — marges 8, rayon 44, entrée translateY 110 % → 0 (spring.souffle).
export function Sheet({ visible, onDismiss, children, top, handle = false, dismissOnDrag = false, scrollable = false, padding }: Props) {
  const t = useTheme();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(height * 1.1);
  const drag = useSharedValue(0);
  const sheetHeight = top != null ? height - top - t.space.s : height / 2;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      drag.value = 0;
      y.value = withSpring(0, t.motion.souffle);
    } else {
      y.value = withSpring(height * 1.1, t.motion.souffle, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
  }, [visible, height, y, drag, t.motion.souffle]);

  // Glissé vers le bas : ferme au-delà de 25 % de la hauteur ou sur un geste rapide.
  const pan = usePanGesture({
    enabled: dismissOnDrag,
    activeOffsetY: 8,
    failOffsetX: [-16, 16],
    onUpdate: (e) => {
      'worklet';
      drag.value = Math.max(0, e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > sheetHeight * DISMISS_RATIO || e.velocityY > DISMISS_VELOCITY) {
        runOnJS(onDismiss)();
      } else {
        drag.value = withSpring(0, t.motion.souffle);
      }
    },
  });

  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: y.value + drag.value }] }));

  if (!mounted) return null;

  const pad = padding ?? { top: t.space.xxl, horizontal: t.space.xl, bottom: t.space.xl };
  const content = { paddingTop: pad.top, paddingHorizontal: pad.horizontal, paddingBottom: pad.bottom, gap: t.space.l };
  const anchored = top != null;

  const grip = handle && (
    <View style={[styles.handleZone, { paddingTop: pad.top, paddingBottom: t.space.xs }]}>
      <View
        style={{ width: t.size.handleW, height: t.size.handleH, borderRadius: t.size.handleH / 2, backgroundColor: t.track }}
      />
    </View>
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <Scrim visible={visible} onPress={onDismiss} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.anchor, { left: t.space.s, right: t.space.s, bottom: t.space.s, top: top ?? 0 }]}
        pointerEvents="box-none"
      >
        <Animated.View style={[anchored && styles.fill, slide]}>
          <Glass level="thick" radius={t.radius.sheet} style={anchored && styles.fill}>
            {grip && (
              <GestureDetector gesture={pan}>
                <View>{grip}</View>
              </GestureDetector>
            )}
            {scrollable ? (
              <ScrollView
                style={styles.fill}
                contentContainerStyle={[content, grip ? { paddingTop: 0 } : null]}
                showsVerticalScrollIndicator={false}
              >
                {children}
              </ScrollView>
            ) : (
              <View style={[content, grip ? { paddingTop: 0 } : null]}>{children}</View>
            )}
          </Glass>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', justifyContent: 'flex-end' },
  fill: { flex: 1 },
  handleZone: { alignItems: 'center' },
});
