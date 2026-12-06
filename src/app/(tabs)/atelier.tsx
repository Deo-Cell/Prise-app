import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { DEFAULT_PROGRESS, stationOf, type AtelierProgress, type DefiRef, type StationId } from '../../features/atelier/stations';
import { useLoad } from '../../features/states/useLoad';
import { routes } from '../../navigation/handoff';
import { useSessionActions } from '../../navigation/session';
import { useSealState } from '../../navigation/useSealState';
import { AtelierScreen } from '../../screens/AtelierScreen';
import { localDate } from '../../services/practice';
import { useServices } from '../../services/ServicesProvider';
import { useOffline } from '../../services/syncStatus';

// Atelier : progression et Mémoire relues au focus (retour de Prise ⇒ défi coché), station choisie persistée.
// 013 : squelettes avant la première lecture (aucune progression par défaut), erreur ⇒ « Réessayer ».
export default function AtelierRoute() {
  const { practice, sync } = useServices();
  const { startPrise } = useSessionActions();
  const router = useRouter();
  const seal = useSealState();
  const offline = useOffline(sync);
  const today = localDate();
  const load = useCallback(async () => {
    const [progress, history, settings] = await Promise.all([practice.getAtelier(), practice.getHistory(today), practice.getSettings()]);
    return { progress, history, level: settings.level };
  }, [practice, today]);
  const data = useLoad(load);
  const [progress, setProgress] = useState<AtelierProgress | null>(null);

  useEffect(() => {
    if (data.data) setProgress(data.data.progress);
  }, [data.data]);

  const onSelect = (id: StationId) => {
    if (!progress) return;
    const next = { ...progress, selected: id };
    setProgress(next);
    practice.setAtelier(next).catch(() => undefined);
  };

  const onStartDefi = (defi: DefiRef) => {
    if (!data.data) return;
    const d = stationOf(defi.station).defis[defi.index];
    startPrise({ topic: d.title, durationSec: d.durationSec, level: data.data.level, defi });
  };

  return (
    <AtelierScreen
      status={data.status === 'ready' && !progress ? 'loading' : data.status}
      onRetry={data.reload}
      offline={offline}
      progress={progress ?? DEFAULT_PROGRESS}
      history={data.data?.history ?? []}
      today={today}
      sealProgress={seal.progress}
      initial={seal.initial}
      onSelect={onSelect}
      onStartDefi={onStartDefi}
      onOpenProfile={() => router.push(routes.profile)}
    />
  );
}
