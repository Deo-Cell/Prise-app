import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { routes, useHandoff } from '../navigation/handoff';
import { finishPrise, type PriseState } from '../navigation/priseFinish';
import { PriseErrorScreen } from '../screens/PriseErrorScreen';
import { useServices } from '../services/ServicesProvider';

// « Analyse impossible » (013 FR-008) : « Réessayer » ne rejoue que les étapes manquantes ⇒ Retour ; « Fermer » ⇒ onglets.
export default function PriseErrorRoute() {
  const state = useHandoff<PriseState>();
  const services = useServices();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!state) return <Redirect href={routes.today} />;

  const onRetry = async () => {
    setBusy(true);
    try {
      router.replace(routes.retour(await finishPrise(services, state)));
    } catch {
      setBusy(false);
    }
  };
  return <PriseErrorScreen busy={busy} onRetry={onRetry} onClose={() => router.back()} />;
}
