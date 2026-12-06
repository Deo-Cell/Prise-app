import { Redirect, useRouter } from 'expo-router';
import { routes, useHandoff } from '../navigation/handoff';
import { finishPrise, type PriseState } from '../navigation/priseFinish';
import type { PriseParams } from '../navigation/types';
import { PriseScreen, type PriseOutcome } from '../screens/PriseScreen';
import { useServices } from '../services/ServicesProvider';

// Prise plein écran : fermée uniquement par « Terminer » ou la fin de durée (004 FR-017) ; le Retour la remplace.
// Erreur d'analyse ou d'enregistrement (013 FR-008) ⇒ « Analyse impossible » la remplace, avec les étapes déjà faites.
export default function PriseRoute() {
  const prise = useHandoff<PriseParams>();
  const services = useServices();
  const router = useRouter();
  if (!prise) return <Redirect href={routes.today} />;

  const onFinish = async (outcome: PriseOutcome) => {
    const state: PriseState = { prise, outcome };
    try {
      router.replace(routes.retour(await finishPrise(services, state)));
    } catch {
      router.replace(routes.priseError(state));
    }
  };
  return <PriseScreen params={prise} onFinish={onFinish} />;
}
