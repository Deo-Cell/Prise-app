import { StyleSheet, Text, View } from 'react-native';
import { STATE_COPY } from '../features/states/copy';
import { useTheme } from '../theme/ThemeProvider';
import { Enter } from './Enter';
import { Glass } from './Glass';

// Pastille « Hors ligne » (013 FR-010) : discrète, dans l'en-tête ; disparaît dès que la synchronisation reprend.
export function OfflinePill() {
  const t = useTheme();
  const h = t.size.offlineH;
  return (
    <Enter>
      <Glass radius={h / 2} style={{ height: h }}>
        <View
          testID="offline"
          accessible
          accessibilityLabel={STATE_COPY.offline}
          accessibilityLiveRegion="polite"
          style={[styles.row, { height: h, paddingHorizontal: t.space.m, gap: t.space.s - 2 }]}
        >
          <View style={{ width: t.size.offlineDot, height: t.size.offlineDot, borderRadius: t.size.offlineDot / 2, backgroundColor: t.magenta }} />
          <Text style={[t.type.caption, { fontSize: t.size.offlineText, color: t.ink2 }]}>{STATE_COPY.offline}</Text>
        </View>
      </Glass>
    </Enter>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
