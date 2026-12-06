import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { STATE_COPY } from '../features/states/copy';
import { useLoad } from '../features/states/useLoad';
import { TODAY_COPY } from '../features/today/copy';
import { durationProgress, formatDuration, levelProgress, nextDuration, nextLevel } from '../features/today/dials';
import { nextTopic, topicOfDay, TOPICS } from '../features/today/topics';
import { localDate, type PracticeSettings, type TopicState } from '../services/practice';
import { useServices } from '../services/ServicesProvider';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { Dial } from '../ui/Dial';
import { Enter } from '../ui/Enter';
import { Glass } from '../ui/Glass';
import { haptic } from '../ui/haptics';
import { Logo } from '../ui/Logo';
import { OfflinePill } from '../ui/OfflinePill';
import { Onde } from '../ui/Onde';
import { Seal } from '../ui/Seal';
import { Skeleton } from '../ui/Skeleton';
import { StateCard } from '../ui/StateCard';
import type { PriseParams } from '../navigation/types';

type Props = {
  onStart: (p: PriseParams) => void;
  onOpenProfile: () => void;
  sealProgress: number;
  /** Initiale du prénom pour le Sceau (005) ; vide sans prénom. */
  initial: string;
  /** Synchronisation du compte en échec (013) : pastille « Hors ligne ». */
  offline?: boolean;
};

// Aujourd'hui — sujet du jour, molettes Durée/Niveau, l'Onde qui lance la prise (contracts/ui.md).
export function TodayScreen({ onStart, onOpenProfile, sealProgress, initial, offline = false }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { practice } = useServices();
  const [settings, setSettings] = useState<PracticeSettings | null>(null);
  const [topic, setTopic] = useState<TopicState | null>(null);

  const topicOfToday = useCallback(async () => {
    const stored = await practice.getTopic();
    const today = topicOfDay(stored, localDate());
    if (today !== stored) await practice.setTopic(today);
    return today;
  }, [practice]);

  // Retour d'une prise (« → » = sujet suivant) : sujet et réglages relus à chaque focus (008 FR-017) ;
  // 013 : rien d'affiché avant la première lecture (squelettes), erreur ⇒ « Réessayer ».
  const load = useCallback(async () => {
    const [today, s] = await Promise.all([topicOfToday(), practice.getSettings()]);
    return { topic: today, settings: s };
  }, [practice, topicOfToday]);
  const data = useLoad(load);

  useEffect(() => {
    if (!data.data) return;
    setTopic(data.data.topic);
    setSettings(data.data.settings);
  }, [data.data]);

  useEffect(() => {
    // Changement de jour pendant que l'app est ouverte.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && topicOfToday().then(setTopic, () => undefined));
    return () => sub.remove();
  }, [topicOfToday]);

  const ready = data.status !== 'error' && !!settings && !!topic;

  const updateSettings = (next: PracticeSettings) => {
    setSettings(next);
    practice.setSettings(next).catch(() => undefined);
  };

  const onRefresh = () => {
    if (!topic) return;
    haptic.tap();
    const next = nextTopic(topic);
    setTopic(next);
    practice.setTopic(next).catch(() => undefined);
  };

  const onOnde = () => {
    if (!ready) return;
    haptic.impact();
    onStart({ topic: TOPICS[topic.index], durationSec: settings.durationSec, level: settings.level });
  };

  const brand = [t.type.titleS, { fontSize: t.size.todayBrand, color: t.ink }];

  return (
    <Ambient testID="today">
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + t.space.s, paddingHorizontal: t.space.xl, paddingBottom: t.size.todayBottom },
        ]}
      >
        <View style={[styles.header, { marginTop: t.size.todayHeaderTop }]}>
          <View style={[styles.row, { gap: t.space.s }]}>
            <Logo size={t.size.todayLogo} />
            <Text style={brand}>{TODAY_COPY.brand}</Text>
          </View>
          <View style={[styles.row, { gap: t.space.s }]}>
            {offline && <OfflinePill />}
            <Seal progress={sealProgress} initial={initial} onPress={onOpenProfile} accessibilityLabel={TODAY_COPY.sealA11y} />
          </View>
        </View>

        {data.status === 'error' && (
          <View style={{ marginTop: t.size.topicTop }}>
            <StateCard testID="load-error" label={STATE_COPY.loadError} onRetry={data.reload} />
          </View>
        )}

        {data.status !== 'error' && !ready && (
          <View testID="today-loading" accessible accessibilityLabel={STATE_COPY.loading} style={{ marginTop: t.size.topicTop, gap: t.size.topicGap }}>
            <Skeleton width="40%" height={t.size.skeletonLine} />
            <Skeleton height={t.size.topic} />
            <Skeleton width="70%" height={t.size.topic} />
          </View>
        )}

        {ready && (
          <View style={{ marginTop: t.size.topicTop, gap: t.size.topicGap }}>
            <View style={styles.header}>
              <Text style={[t.type.caption, { fontSize: t.size.topicLabel, color: t.ink2 }]}>{TODAY_COPY.label}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={TODAY_COPY.refreshA11y}
                hitSlop={(t.size.hitMin - t.size.refresh) / 2}
                onPress={onRefresh}
              >
                <Glass radius={t.size.refresh / 2} style={{ width: t.size.refresh, height: t.size.refresh }}>
                  <View style={styles.center}>
                    <Text style={[t.type.bodyS, { fontSize: t.size.refreshGlyph, color: t.ink2 }]}>{TODAY_COPY.refreshGlyph}</Text>
                  </View>
                </Glass>
              </Pressable>
            </View>
            <Enter key={topic.index}>
              <Text
                style={[
                  t.type.titleM,
                  {
                    fontSize: t.size.topic,
                    lineHeight: Math.round(t.size.topic * 1.14),
                    letterSpacing: t.size.topic * -0.025,
                    color: t.ink,
                  },
                ]}
                numberOfLines={5}
                adjustsFontSizeToFit
              >
                {TOPICS[topic.index]}
              </Text>
            </Enter>
          </View>
        )}

        <View style={styles.flex} />

        {!ready && data.status !== 'error' && (
          <View style={[styles.row, { gap: t.space.m }]}>
            <Skeleton height={t.size.dialH} radius={t.size.dialRadius} style={styles.flex} />
            <Skeleton height={t.size.dialH} radius={t.size.dialRadius} style={styles.flex} />
          </View>
        )}

        {ready && (
          <View style={[styles.row, { gap: t.space.m }]}>
            <Dial
              label={TODAY_COPY.duration}
              value={formatDuration(settings.durationSec)}
              progress={durationProgress(settings.durationSec)}
              accessibilityLabel={TODAY_COPY.duration}
              onPress={() => updateSettings({ ...settings, durationSec: nextDuration(settings.durationSec) })}
            />
            <Dial
              label={TODAY_COPY.level}
              value={String(settings.level)}
              progress={levelProgress(settings.level)}
              accessibilityLabel={TODAY_COPY.level}
              onPress={() => updateSettings({ ...settings, level: nextLevel(settings.level) })}
            />
          </View>
        )}

        <View style={[styles.center, { height: t.size.orbZone, flex: 0 }]}>
          <Onde size={t.size.todayOrb} mode="idle" onPress={onOnde} accessibilityLabel={TODAY_COPY.startA11y} />
        </View>
      </View>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
