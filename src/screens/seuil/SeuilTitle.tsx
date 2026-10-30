import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Enter } from '../../ui/Enter';

const LETTER_MS = 550;

// Titre du Seuil : lettre par lettre (50 ms) en « welcome », sinon entrée souffle à chaque changement.
export function SeuilTitle({ text, letterByLetter }: { text: string; letterByLetter: boolean }) {
  const t = useTheme();
  const style = [t.type.titleM, styles.center, { color: t.ink }];

  let index = 0;
  return (
    <View
      style={[styles.zone, { marginTop: t.size.seuilTitleTop, minHeight: t.size.seuilTitleMin }]}
      accessibilityRole="header"
      accessibilityLiveRegion="polite"
      accessibilityLabel={text}
    >
      {letterByLetter ? (
        <View style={styles.words}>
          {text.split(' ').map((word, w, words) => (
            <View key={w} style={styles.word}>
              {Array.from(w < words.length - 1 ? `${word} ` : word).map((ch) => {
                const i = index++;
                return (
                  <Enter key={i} delay={i * t.motion.durations.letter} duration={LETTER_MS}>
                    <Text style={style}>{ch}</Text>
                  </Enter>
                );
              })}
            </View>
          ))}
        </View>
      ) : (
        <Enter key={text}>
          <Text style={style} numberOfLines={2}>
            {text}
          </Text>
        </Enter>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { alignItems: 'center', justifyContent: 'flex-start' },
  center: { textAlign: 'center' },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  word: { flexDirection: 'row' },
});
