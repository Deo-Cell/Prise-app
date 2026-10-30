import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { haptic } from './haptics';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

// Bouton primaire à encre inversée — hauteur 60, rayon 30, 17/500.
export function PillButton({ label, onPress, disabled = false, style }: Props) {
  const t = useTheme();
  const scale = useSharedValue(1);
  const pressed = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPressIn={() => (scale.value = withSpring(0.98, t.motion.geste))}
      onPressOut={() => (scale.value = withSpring(1, t.motion.geste))}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={style}
    >
      <Animated.View
        style={[
          styles.pill,
          { height: t.size.pill, borderRadius: t.size.pill / 2, backgroundColor: t.pillBg, opacity: disabled ? 0.4 : 1 },
          pressed,
        ]}
      >
        <Text style={[t.type.bodyMedium, { color: t.pillInk }]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ pill: { alignItems: 'center', justifyContent: 'center' } });
