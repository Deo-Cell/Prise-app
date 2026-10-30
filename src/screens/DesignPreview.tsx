import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useThemePreference } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { Glass } from '../ui/Glass';
import { Logo } from '../ui/Logo';
import { Onde } from '../ui/Onde';
import { PillButton } from '../ui/PillButton';
import { Sheet } from '../ui/Sheet';
import { TextButton } from '../ui/TextButton';

// Écran de développement (EXPO_PUBLIC_DESIGN_PREVIEW=1) : vitrine du design system, hors règle des 12 mots.
export function DesignPreview() {
  const t = useTheme();
  const { mode, setMode } = useThemePreference();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState(false);
  const level = useSharedValue(0);

  useFrameCallback((f) => {
    level.value = Math.max(0, Math.sin(f.timeSinceFirstFrame / 300)) * 0.8;
  });

  const label = (s: string) => <Text style={[t.type.caption, { color: t.ink2 }]}>{s}</Text>;
  const nextMode = mode === 'dark' ? 'light' : mode === 'light' ? 'system' : 'dark';

  return (
    <Ambient>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + t.space.l,
          paddingBottom: insets.bottom + t.space.xxl,
          paddingHorizontal: t.space.xl,
          gap: t.space.xl,
        }}
      >
        <Logo withWord />
        <PillButton label={`Thème : ${mode}`} onPress={() => setMode(nextMode)} />

        {label('Verre fin')}
        <Glass style={styles.card}>
          <Text style={[t.type.body, { color: t.ink, padding: t.space.xl }]}>Carte, rangée, capsule</Text>
        </Glass>
        {label('Verre épais')}
        <Glass level="thick" radius={t.radius.sheet} style={styles.card}>
          <Text style={[t.type.body, { color: t.ink, padding: t.space.xl }]}>Feuille, dock, bulle</Text>
        </Glass>
        {label('Verre teinté')}
        <Glass tint={t.violet} radius={t.radius.slab} style={styles.card}>
          <Text style={[t.type.body, { color: t.ink, padding: t.space.xl }]}>Station Silence</Text>
        </Glass>

        {label('Typographie')}
        <View style={{ gap: t.space.s }}>
          <Text style={[t.type.displayScore, { color: t.ink }]}>84</Text>
          <Text style={[t.type.displayTimer, { color: t.ink }]}>1:36</Text>
          <Text style={[t.type.titleL, { color: t.ink }]}>Atelier</Text>
          <Text style={[t.type.titleM, { color: t.ink }]}>Quel est votre prénom{' '}?</Text>
          <Text style={[t.type.titleS, { color: t.ink }]}>Bonjour, Alex.</Text>
          <Text style={[t.type.body, { color: t.ink }]}>Corps de texte</Text>
          <Text style={[t.type.caption, { color: t.ink2 }]}>Légende</Text>
        </View>

        {label('Boutons')}
        <PillButton label="Continuer avec Face ID" onPress={() => undefined} />
        <PillButton label="Désactivé" onPress={() => undefined} disabled />
        <TextButton label="Ouvrir une feuille" onPress={() => setSheet(true)} />

        {label('Onde · idle / live')}
        <View style={styles.row}>
          <Onde size={t.size.seuilOrb * 0.8} mode="idle" accessibilityLabel="Onde idle" />
          <Onde size={t.size.seuilOrb * 0.8} mode="live" level={level} accessibilityLabel="Onde live" />
        </View>
      </ScrollView>

      <Sheet visible={sheet} onDismiss={() => setSheet(false)}>
        <Text style={[t.type.titleS, { color: t.ink }]}>Votre e-mail</Text>
        <PillButton label="Fermer" onPress={() => setSheet(false)} />
      </Sheet>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', justifyContent: 'center' },
});
