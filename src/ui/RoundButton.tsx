import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';

type Props = { accessibilityLabel: string; onPress: () => void; children: ReactNode; testID?: string };

// Bouton rond de verre 60 (Pause/Lecture de la Prise, « → » du Retour) — DESIGN.md §6.
export function RoundButton({ accessibilityLabel, onPress, children, testID }: Props) {
  const t = useTheme();
  const s = t.size.roundButton;
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} hitSlop={t.space.xs}>
      <Glass radius={s / 2} style={{ width: s, height: s }}>
        <View style={[styles.center, { gap: t.space.xs + 1 }]}>{children}</View>
      </Glass>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
