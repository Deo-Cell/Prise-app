import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

// Anneau + point magenta décalé — prototype (svg viewBox 24).
export function Logo({ size, withWord = false }: { size?: number; withWord?: boolean }) {
  const t = useTheme();
  const s = size ?? t.size.logo;
  return (
    <View style={[styles.row, { gap: t.space.s + 1 }]} accessibilityRole="header" accessibilityLabel="prise">
      <Svg width={s} height={s} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={10} fill="none" stroke={t.ink} strokeWidth={1.6} />
        <Circle cx={14} cy={13.5} r={4.5} fill={t.magenta} />
      </Svg>
      {withWord && <Text style={[t.type.titleS, { color: t.ink }]}>prise</Text>}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' } });
