import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { latest, shortDate, type PastPrise } from '../features/atelier/memory';
import {
  defiStatus,
  initialStation,
  isUnlocked,
  stationOf,
  STATIONS,
  type AtelierProgress,
  type DefiRef,
  type StationId,
} from '../features/atelier/stations';
import { STATE_COPY } from '../features/states/copy';
import type { LoadStatus } from '../features/states/useLoad';
import { TODAY_COPY } from '../features/today/copy';
import { stationColor } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { DefiRow } from '../ui/DefiRow';
import { haptic } from '../ui/haptics';
import { MemoryCard } from '../ui/MemoryCard';
import { OfflinePill } from '../ui/OfflinePill';
import { Seal } from '../ui/Seal';
import { Skeleton } from '../ui/Skeleton';
import { StateCard } from '../ui/StateCard';
import { StationCard } from '../ui/StationCard';

export const ATELIER_COPY = { title: 'Atelier', memory: 'Mémoire' } as const;

type Props = {
  progress: AtelierProgress;
  history: readonly PastPrise[];
  today: string;
  sealProgress: number;
  initial: string;
  onSelect: (id: StationId) => void;
  onStartDefi: (ref: DefiRef) => void;
  onOpenProfile: () => void;
  /** 013 : chargement (squelettes), erreur (« Réessayer »), contenu. */
  status?: LoadStatus;
  onRetry?: () => void;
  offline?: boolean;
};

// Atelier (DESIGN.md §6) — stations, défis de la station sélectionnée, Mémoire. Exempté des 12 mots (007 Q1 : A).
export function AtelierScreen({
  progress,
  history,
  today,
  sealProgress,
  initial,
  onSelect,
  onStartDefi,
  onOpenProfile,
  status = 'ready',
  onRetry,
  offline = false,
}: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const selected = stationOf(initialStation(progress));
  const done = progress.done[selected.id];
  const memory = latest(history);

  const pressStation = (id: StationId) => {
    if (!isUnlocked(progress, id)) return haptic.impact();
    if (id === selected.id) return;
    haptic.notch();
    onSelect(id);
  };

  const pressDefi = (index: number) => {
    haptic.impact();
    if (defiStatus(done, index) === 'upcoming') return;
    onStartDefi({ station: selected.id, index });
  };

  const label = [t.type.caption, { fontSize: t.size.sectionLabel, color: t.ink2 }];

  return (
    <Ambient testID="atelier">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + t.space.s, paddingBottom: t.size.dockClearance + insets.bottom }}
      >
        <View style={[styles.header, { marginTop: t.size.todayHeaderTop, paddingHorizontal: t.space.xl }]}>
          <Text accessibilityRole="header" style={[t.type.titleL, { color: t.ink }]}>
            {ATELIER_COPY.title}
          </Text>
          <View style={[styles.row, { gap: t.space.s }]}>
            {offline && <OfflinePill />}
            <Seal progress={sealProgress} initial={initial} onPress={onOpenProfile} accessibilityLabel={TODAY_COPY.sealA11y} />
          </View>
        </View>

        {status === 'loading' && (
          <View testID="atelier-loading" accessible accessibilityLabel={STATE_COPY.loading}>
            <View style={[styles.row, styles.clip, { gap: t.space.m, paddingHorizontal: t.space.xl, paddingTop: t.space.xl }]}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} width={t.size.stationW} height={t.size.stationH} radius={t.radius.slab} />
              ))}
            </View>
            <View style={[styles.section, { paddingTop: t.space.xl, paddingHorizontal: t.space.xl, gap: t.space.s + 2 }]}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} height={t.size.defiRowH} />
              ))}
            </View>
          </View>
        )}

        {status === 'error' && (
          <View style={{ paddingTop: t.space.xl, paddingHorizontal: t.space.xl }}>
            <StateCard testID="load-error" label={STATE_COPY.loadError} onRetry={onRetry} />
          </View>
        )}

        {status === 'ready' && (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: t.space.m,
                paddingHorizontal: t.space.xl,
                paddingTop: t.space.xl,
                paddingBottom: t.space.xs + 2,
              }}
            >
              {STATIONS.map((s) => (
                <StationCard
                  key={s.id}
                  name={s.name}
                  color={stationColor[s.id]}
                  done={progress.done[s.id]}
                  total={s.defis.length}
                  selected={s.id === selected.id}
                  locked={!isUnlocked(progress, s.id)}
                  onPress={() => pressStation(s.id)}
                />
              ))}
            </ScrollView>

            <View style={[styles.section, { paddingTop: t.space.xl, paddingHorizontal: t.space.xl, gap: t.space.s + 2 }]}>
              <Text style={label}>{selected.name}</Text>
              {selected.defis.map((d, i) => (
                <DefiRow key={d.title} title={d.title} durationSec={d.durationSec} status={defiStatus(done, i)} onPress={() => pressDefi(i)} />
              ))}
            </View>

            <View testID="memory" style={[styles.section, { paddingTop: t.space.xxl, paddingHorizontal: t.space.xl, gap: t.space.s + 2 }]}>
              <Text style={label}>{ATELIER_COPY.memory}</Text>
              {memory.length === 0 && <StateCard testID="memory-empty" label={STATE_COPY.empty} />}
              {memory.map((p) => (
                <MemoryCard key={`${p.date}-${p.seed}`} date={shortDate(p.date, today)} topic={p.topic} score={p.score} seed={p.seed} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  section: { flexDirection: 'column' },
  row: { flexDirection: 'row', alignItems: 'center' },
  clip: { overflow: 'hidden' },
});
