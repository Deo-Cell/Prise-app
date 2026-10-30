import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Word } from '../features/prise/analysis';
import { useTheme } from '../theme/ThemeProvider';
import { SheetSurface } from '../ui/SheetSurface';

// Feuille Transcription (DESIGN.md §5.3) : texte intégral, tics soulignés magenta, silences « · » atténués.
export function TranscriptSheet({ words }: { words: readonly Word[] }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <SheetSurface />
      <ScrollView
        contentContainerStyle={{ paddingTop: t.space.xxl, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) }}
      >
        <Text style={[t.type.caption, { color: t.ink2 }]}>Transcription</Text>
        <Text
          testID="transcript"
          style={[
            t.type.body,
            {
              marginTop: t.space.m,
              fontSize: t.size.transcriptText,
              lineHeight: Math.round(t.size.transcriptText * t.size.transcriptLine),
              letterSpacing: t.size.transcriptText * -0.01,
              color: t.ink,
            },
          ]}
        >
          {words.map((w, i) => (
            <Text
              key={i}
              testID={w.tic ? 'transcript-tic' : undefined}
              style={
                w.silence
                  ? { color: t.ink3 }
                  : w.tic
                    ? { color: t.magenta, textDecorationLine: 'underline', textDecorationColor: t.magenta }
                    : undefined
              }
            >
              {`${w.text} `}
            </Text>
          ))}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
