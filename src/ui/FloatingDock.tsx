import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { clampLens, lensStretch, lensTransform, snapIndex } from '../features/dock/lens';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { haptic } from './haptics';

type Tab<K extends string> = { readonly key: K; readonly label: string };

type Props<K extends string> = {
  tabs: readonly [Tab<K>, Tab<K>];
  active: K;
  onChange: (key: K) => void;
  visible: boolean;
};

// Floating Glass Dock — capsule de verre épais, lentille d'onglet glissable au doigt (DESIGN.md §5.4, 003 R5).
export function FloatingDock<K extends string>({ tabs, active, onChange, visible }: Props<K>) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const tabW = t.size.dockTabW;
  const index = tabs.findIndex((tab) => tab.key === active);
  const [hover, setHover] = useState<number | null>(null);

  const x = useSharedValue(index * tabW);
  const startX = useSharedValue(0);
  const stretch = useSharedValue(0);
  const lift = useSharedValue(0);
  const lastHover = useSharedValue(index);
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    const to = index * tabW;
    x.value = reduced ? withTiming(to, { duration: t.motion.durations.instant }) : withSpring(to, t.motion.geste);
  }, [index, reduced, x, tabW, t.motion]);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: t.motion.durations.dockFade });
  }, [visible, opacity, t.motion.durations.dockFade]);

  const select = (i: number) => {
    setHover(null);
    if (i === index) return;
    haptic.tap();
    onChange(tabs[i].key);
  };

  // Glissé de la lentille : suit le doigt, s'étire selon la vitesse, se soulève, se pose sur l'onglet le plus proche.
  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onActivate: () => {
      'worklet';
      startX.value = x.value;
      lift.value = reduced ? 0 : withSpring(1, t.motion.geste);
    },
    onUpdate: (e) => {
      'worklet';
      x.value = clampLens(startX.value + e.translationX, tabW);
      stretch.value = lensStretch(e.velocityX, reduced);
      const h = snapIndex(x.value, tabW);
      if (h !== lastHover.value) {
        lastHover.value = h;
        runOnJS(setHover)(h);
      }
    },
    onDeactivate: () => {
      'worklet';
      const target = snapIndex(x.value, tabW);
      x.value = reduced
        ? withTiming(target * tabW, { duration: t.motion.durations.instant })
        : withSpring(target * tabW, t.motion.geste);
      stretch.value = withSpring(0, t.motion.geste);
      lift.value = withSpring(0, t.motion.geste);
      runOnJS(select)(target);
    },
  });

  const lensStyle = useAnimatedStyle(() => {
    const { scaleX, scaleY, scale } = lensTransform(stretch.value, lift.value);
    return { transform: [{ translateX: x.value }, { scaleX }, { scaleY }, { scale }] };
  });
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const lensBox = {
    top: t.size.dockPad,
    left: t.size.dockPad,
    width: tabW,
    height: t.size.dockTabH,
    borderRadius: t.size.dockTabH / 2,
  };
  const shown = hover ?? index;

  return (
    <Animated.View
      testID="dock"
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[styles.anchor, { bottom: t.size.dockBottom }, fade]}
    >
      <View style={{ width: t.size.dockW, height: t.size.dockH }}>
        <Glass level="thick" radius={t.size.dockH / 2} style={[StyleSheet.absoluteFill, t.dockShadow]} />
        <Animated.View
          testID="dock-lens"
          pointerEvents="none"
          style={[styles.lens, lensBox, { backgroundColor: t.tabOn }, lensStyle]}
        />
        <GestureDetector gesture={pan}>
          <View style={[StyleSheet.absoluteFill, styles.row, { padding: t.size.dockPad }]} accessibilityRole="tablist">
            {tabs.map((tab, i) => {
              const selected = tab.key === active;
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected }}
                  onPress={() => select(i)}
                  style={styles.tab}
                >
                  <View style={[styles.labelWrapper, { transform: [{ translateY: -t.size.dockLabelLift }] }]}>
                    <Text
                      style={[
                        t.type.bodySMedium,
                        styles.label,
                        {
                          lineHeight: t.type.bodySMedium.fontSize,
                          color: i === shown ? t.ink : t.ink2,
                          transform: [{ translateY: -t.size.dockLabelLift }],
                        },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </GestureDetector>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  row: { flexDirection: 'row' },
  lens: { position: 'absolute' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  labelWrapper: { alignItems: 'center', justifyContent: 'center' },
  label: { includeFontPadding: false, textAlignVertical: 'center' },
});
