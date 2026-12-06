import { useRouter } from 'expo-router';
import { routes } from '../../navigation/handoff';
import { useSessionActions } from '../../navigation/session';
import { useSealState } from '../../navigation/useSealState';
import { TodayScreen } from '../../screens/TodayScreen';
import { useServices } from '../../services/ServicesProvider';
import { useOffline } from '../../services/syncStatus';

// Aujourd'hui : Sceau (progression + initiale) rafraîchi à chaque retour (fermeture du Profil, fin de Prise).
export default function TodayRoute() {
  const { sync } = useServices();
  const { startPrise } = useSessionActions();
  const router = useRouter();
  const seal = useSealState();
  const offline = useOffline(sync);
  return (
    <TodayScreen
      onStart={startPrise}
      onOpenProfile={() => router.push(routes.profile)}
      sealProgress={seal.progress}
      initial={seal.initial}
      offline={offline}
    />
  );
}
