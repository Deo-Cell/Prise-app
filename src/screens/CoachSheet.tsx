import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { prepSpans, type Coach } from '../features/prise/coach';
import { useTheme } from '../theme/ThemeProvider';
import { SheetSurface } from '../ui/SheetSurface';

export const COACH_COPY = {
  title: 'Coach',
  critique: 'Sur le fond',
  axes: 'Éléments de réponse',
  corrected: 'Version corrigée',
  suggestions: 'Suggestions',
} as const;

// Feuille Coach (012 US3) : verre épais comme la Transcription ; texte à la demande uniquement (constitution I).
export function CoachSheet({ coach }: { coach: Coach }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const body = [
    t.type.body,
    { fontSize: t.size.transcriptText - 2, lineHeight: Math.round((t.size.transcriptText - 2) * t.size.transcriptLine), color: t.ink },
  ];
  const heading = (label: string) => <Text style={[t.type.caption, { marginTop: t.space.xl, color: t.ink2 }]}>{label}</Text>;
  const list = (items: readonly string[], testID: string) => (
    <View style={{ marginTop: t.space.s, gap: t.space.s }}>
      {items.map((item, i) => (
        <View key={i} testID={testID} style={[styles.row, { gap: t.space.s }]}>
          <Text style={[body, { color: t.magenta }]}>·</Text>
          <Text style={[body, styles.flex]}>{item}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.fill}>
      <SheetSurface />
      <ScrollView
        contentContainerStyle={{ paddingTop: t.space.xxl, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) }}
      >
        <Text style={[t.type.caption, { color: t.ink2 }]}>{COACH_COPY.title}</Text>

        {heading(COACH_COPY.critique)}
        <Text testID="coach-critique" style={[body, { marginTop: t.space.s }]}>
          {coach.critique}
        </Text>

        {coach.axes.length > 0 && (
          <>
            {heading(COACH_COPY.axes)}
            {list(coach.axes, 'coach-axis')}
          </>
        )}

        {heading(COACH_COPY.corrected)}
        <Text testID="coach-corrected" style={[body, { marginTop: t.space.s }]}>
          {prepSpans(coach.corrected).map((s, i) =>
            s.tag ? (
              <Text key={i} testID="coach-tag" style={[t.type.bodySMedium, { color: t.magenta }]}>
                {`${s.text} `}
              </Text>
            ) : (
              <Text key={i}>{`${s.text} `}</Text>
            ),
          )}
        </Text>

        {coach.suggestions.length > 0 && (
          <>
            {heading(COACH_COPY.suggestions)}
            {list(coach.suggestions, 'coach-suggestion')}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1 },
});
