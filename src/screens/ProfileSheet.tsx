import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { formatAnalysed, formatStreak, formatTics, weekDots } from '../features/today/profileStats';
import { DEFAULT_PREFS, localDate, type Preferences, type ProfileStats } from '../services/practice';
import { useServices } from '../services/ServicesProvider';
import { transparent } from '../theme/theme';
import { useTheme, useThemePreference } from '../theme/ThemeProvider';
import { Glass } from '../ui/Glass';
import { haptic } from '../ui/haptics';
import { Onde } from '../ui/Onde';
import { SheetSurface } from '../ui/SheetSurface';
import { useSessionActions } from '../navigation/session';
import { Switch } from '../ui/Switch';

export const PROFILE_COPY = {
  print: 'Empreinte vocale',
  streak: 'Série',
  analysed: 'Analysées',
  tics: 'Tics',
  faceId: 'Face ID',
  coach: 'Coach haptique',
  theme: 'Thème',
  system: 'Système',
  dark: 'Sombre',
  light: 'Clair',
  signOut: 'Se déconnecter',
} as const;

// Thème : Système → Sombre → Clair → Système (003 FR-012).
const NEXT_MODE = { system: 'dark', dark: 'light', light: 'system' } as const;
const MODE_LABEL = { system: PROFILE_COPY.system, dark: PROFILE_COPY.dark, light: PROFILE_COPY.light } as const;

// Feuille Profil (feuille système, 004 FR-018) — texte à la demande (002 FR-022) : libellés et valeurs uniquement.
export function ProfileScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { signOut } = useSessionActions();
  const { mode, setMode } = useThemePreference();
  const { store, practice, biometric } = useServices();
  const [firstName, setFirstName] = useState<string | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [bioAvailable, setBioAvailable] = useState(false);
  const today = localDate();

  useFocusEffect(
    useCallback(() => {
      store.getProfile().then((p) => setFirstName(p?.firstName ?? null));
      practice.getStats(today).then(setStats);
      practice.getPrefs().then(setPrefs);
      biometric.isAvailable().then(setBioAvailable);
    }, [store, practice, biometric, today]),
  );

  const updatePrefs = (next: Preferences) => {
    setPrefs(next);
    practice.setPrefs(next);
  };

  const tiles = stats
    ? [
        { v: formatStreak(stats.streakDays), l: PROFILE_COPY.streak },
        { v: formatAnalysed(stats.analysedMinutes), l: PROFILE_COPY.analysed },
        { v: formatTics(stats.ticsChangePct), l: PROFILE_COPY.tics },
      ]
    : [];

  const rowText = [t.type.body, { fontSize: t.size.rowText, color: t.ink }];
  const separator = { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border };

  return (
    <View style={styles.fill}>
      <SheetSurface />
      <ScrollView
        contentContainerStyle={{
          paddingTop: t.space.xxl,
          paddingHorizontal: t.space.xl - 2,
          paddingBottom: Math.max(insets.bottom, t.space.xl + 2),
          gap: t.space.l,
        }}
      >
        <View testID="profile" style={styles.center}>
          <Onde size={t.size.printOrb} mode="idle" accessibilityLabel={PROFILE_COPY.print} />
          {firstName && (
            <Text
              style={[
                t.type.titleS,
                { fontSize: t.size.profileName, letterSpacing: t.size.profileName * -0.03, color: t.ink, marginTop: -(t.space.s - 2) },
              ]}
            >
              {firstName}
            </Text>
          )}
          <Text style={[t.type.caption, { fontSize: t.size.profileSub, color: t.ink2, marginTop: t.space.xs }]}>{PROFILE_COPY.print}</Text>
        </View>

        <View style={[styles.row, { gap: t.space.s, marginTop: t.space.s - 2 }]}>
          {tiles.map((tile) => (
            <Glass key={tile.l} radius={t.size.tileRadius} style={styles.flex}>
              <View style={{ paddingTop: t.space.m + 2, paddingHorizontal: t.space.m + 2, paddingBottom: t.space.m, gap: t.space.xs }}>
                <Text
                  style={[
                    t.type.titleS,
                    styles.tabular,
                    { fontSize: t.size.tileValue, letterSpacing: t.size.tileValue * -0.03, color: t.ink },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {tile.v}
                </Text>
                <Text style={[t.type.caption, { fontSize: t.size.tileLabel, color: t.ink2 }]}>{tile.l}</Text>
              </View>
            </Glass>
          ))}
        </View>

        <View style={[styles.row, styles.between, { paddingHorizontal: t.space.s - 2, marginTop: t.space.xs - 2 }]}>
          {weekDots(stats?.doneDates ?? [], today).map((d) => (
            <View key={d.date} style={[styles.center, { gap: t.space.s - 2 }]}>
              {d.done ? (
                <LinearGradient
                  colors={[t.violet, t.magenta]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ width: t.size.day, height: t.size.day, borderRadius: t.size.day / 2 }}
                />
              ) : (
                <View
                  style={{
                    width: t.size.day,
                    height: t.size.day,
                    borderRadius: t.size.day / 2,
                    borderWidth: t.size.dayRing,
                    borderColor: t.magenta,
                    backgroundColor: transparent,
                  }}
                />
              )}
              <Text style={[t.type.caption, { fontSize: t.size.dayLabel, color: t.ink2 }]}>{d.initial}</Text>
            </View>
          ))}
        </View>

        <Glass radius={t.size.tileRadius} style={{ marginTop: t.space.s - 2 }}>
          <View style={[styles.settingRow, { height: t.size.rowH, paddingHorizontal: t.space.l }, separator]}>
            <Text style={rowText}>{PROFILE_COPY.faceId}</Text>
            <Switch
              value={prefs.faceIdLock && bioAvailable}
              disabled={!bioAvailable}
              accessibilityLabel={PROFILE_COPY.faceId}
              onChange={(v) => updatePrefs({ ...prefs, faceIdLock: v })}
            />
          </View>
          <View style={[styles.settingRow, { height: t.size.rowH, paddingHorizontal: t.space.l }, separator]}>
            <Text style={rowText}>{PROFILE_COPY.coach}</Text>
            <Switch
              value={prefs.hapticCoach}
              accessibilityLabel={PROFILE_COPY.coach}
              onChange={(v) => updatePrefs({ ...prefs, hapticCoach: v })}
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={PROFILE_COPY.theme}
            onPress={() => {
              haptic.notch();
              setMode(NEXT_MODE[mode]);
            }}
            style={[styles.settingRow, { height: t.size.rowH, paddingHorizontal: t.space.l }]}
          >
            <Text style={rowText}>{PROFILE_COPY.theme}</Text>
            <Text style={[rowText, { color: t.ink2 }]}>{MODE_LABEL[mode]}</Text>
          </Pressable>
        </Glass>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={PROFILE_COPY.signOut}
          onPress={() => {
            haptic.tap();
            signOut();
          }}
          style={{ marginTop: -(t.space.xs) }}
        >
          <Glass radius={t.size.tileRadius} style={{ height: t.size.rowH }}>
            <View style={styles.centerFill}>
              <Text style={[t.type.body, { fontSize: t.size.rowText, color: t.magenta }]}>{PROFILE_COPY.signOut}</Text>
            </View>
          </Glass>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  between: { justifyContent: 'space-between' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tabular: { fontVariant: ['tabular-nums'] },
});
