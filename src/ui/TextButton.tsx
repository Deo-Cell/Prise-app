import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { haptic } from './haptics';

// Bouton secondaire texte — hauteur 48, ink2, 15.
export function TextButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={t.space.s}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={[styles.btn, { height: t.size.textButton }, style]}
    >
      <Text style={[t.type.bodyS, { color: t.ink2 }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { alignItems: 'center', justifyContent: 'center' } });
