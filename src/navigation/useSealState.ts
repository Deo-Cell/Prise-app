import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { initialOf } from '../features/today/initial';
import { isTodayDone, sealProgress } from '../features/today/profileStats';
import { localDate } from '../services/practice';
import { useServices } from '../services/ServicesProvider';

// Sceau partagé par Aujourd'hui et Atelier : progression du jour + initiale, relus à chaque retour sur l'écran.
export function useSealState() {
  const { practice, store } = useServices();
  const [progress, setProgress] = useState(sealProgress(false));
  const [initial, setInitial] = useState('');

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const today = localDate();
      practice.getStats(today).then((stats) => alive && setProgress(sealProgress(isTodayDone(stats.doneDates, today))));
      store.getProfile().then((p) => alive && setInitial(initialOf(p?.firstName)));
      return () => {
        alive = false;
      };
    }, [practice, store]),
  );

  return { progress, initial };
}
