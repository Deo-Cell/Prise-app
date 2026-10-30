import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';

// Voile sous modale (token scrim), fondu 300 ms ; blur ≈ 6 px du prototype en option.
export function Scrim({ onPress, visible = true, blur = false }: { onPress?: () => void; visible?: boolean; blur?: boolean }) {
  const t = useTheme();
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, { duration: t.motion.durations.fade });
  }, [visible, opacity, t.motion.durations.fade]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, fade]} pointerEvents={visible ? 'auto' : 'none'}>
      {blur && <BlurView intensity={10} tint={t.blurTint} style={StyleSheet.absoluteFill} />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fermer"
        onPress={onPress}
        style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]}
      />
    </Animated.View>
  );
}
