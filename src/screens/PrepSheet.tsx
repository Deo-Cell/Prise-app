import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useServices } from '../services/ServicesProvider';
import { glyphLine, prepSplit } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { PillButton } from '../ui/PillButton';
import { SheetSurface } from '../ui/SheetSurface';

export const PREP_COPY = {
  title: 'Méthode PREP',
  subtitle: 'Quatre temps pour une idée claire.',
  split: 'Répartition idéale',
  try: 'Essayer · 60 s',
  rows: [
    { letter: 'P', name: 'Point', def: 'Votre idée, en une phrase.' },
    { letter: 'R', name: 'Raison', def: 'Pourquoi c’est vrai.' },
    { letter: 'E', name: 'Exemple', def: 'Un fait, une histoire, un chiffre.' },
    { letter: 'P', name: 'Point', def: 'Redites l’idée, plus fort.' },
  ],
} as const;

// Feuille Méthode PREP (DESIGN.md §5.2) — ouverte volontairement (texte autorisé). L'ouverture est mémorisée.
export function PrepSheet({ onTry }: { onTry: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { practice } = useServices();

  useEffect(() => {
    practice.setPrepSeen();
  }, [practice]);

  const cap = t.size.prepCapsule;
  return (
    <View testID="prep-sheet" style={{ paddingTop: t.space.xxl, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) }}>
      <SheetSurface />
      <Text style={[t.type.titleS, { fontSize: t.size.sheetTitle, letterSpacing: t.size.sheetTitle * -0.03, color: t.ink }]}>
        {PREP_COPY.title}
      </Text>
      <Text style={[t.type.bodyS, { color: t.ink2, marginTop: t.space.xs }]}>{PREP_COPY.subtitle}</Text>

      <View style={{ gap: t.space.m + 2, marginTop: t.space.xl }}>
        {PREP_COPY.rows.map((r, i) => (
          <View key={i} style={[styles.row, { gap: t.space.m + 2 }]}>
            <LinearGradient
              colors={[t.violet, t.magenta]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.center, { width: cap, height: cap, borderRadius: cap / 2 }]}
            >
              <Text
                style={[
                  t.type.bodyMedium,
                  styles.glyph,
                  { fontSize: t.size.capsuleLetter - 1, lineHeight: glyphLine(t.size.capsuleLetter - 1), color: t.onAccent },
                ]}
              >
                {r.letter}
              </Text>
            </LinearGradient>
            <View style={{ gap: t.space.xs / 2 }}>
              <Text style={[t.type.bodyMedium, { color: t.ink }]}>{r.name}</Text>
              <Text style={[t.type.bodyS, { color: t.ink2 }]}>{r.def}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={[t.type.caption, { color: t.ink2, marginTop: t.space.xl + 2 }]}>{PREP_COPY.split}</Text>
      <View style={[styles.row, { gap: t.size.bandGap, marginTop: t.space.s }]}>
        {prepSplit.map((s, i) => (
          <View
            key={i}
            style={[styles.center, { flex: s.share, height: t.size.prepSplitH, borderRadius: t.size.prepSplitRadius }]}
          >
            <View
              style={[StyleSheet.absoluteFill, { borderRadius: t.size.prepSplitRadius, backgroundColor: s.color, opacity: s.alpha }]}
            />
            <Text style={[t.type.caption, { color: t.onAccent }]}>{s.letter}</Text>
          </View>
        ))}
      </View>

      <PillButton label={PREP_COPY.try} onPress={onTry} style={{ marginTop: t.space.xl + 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  glyph: { includeFontPadding: false, textAlign: 'center', textAlignVertical: 'center' },
});
