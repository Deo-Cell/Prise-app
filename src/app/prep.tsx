import { Redirect, useRouter } from 'expo-router';
import { stationOf } from '../features/atelier/stations';
import { routes, useHandoff } from '../navigation/handoff';
import type { PriseParams } from '../navigation/types';
import { PrepSheet } from '../screens/PrepSheet';

// « Essayer · 60 s » : défi Structure « PREP en 60 secondes » (Atelier), à la place du Retour.
const PREP_TRY = { station: 'structure', index: 1 } as const;

export default function PrepRoute() {
  const params = useHandoff<{ from: PriseParams }>();
  const router = useRouter();
  if (!params) return <Redirect href={routes.today} />;
  const onTry = () => {
    const defi = stationOf(PREP_TRY.station).defis[PREP_TRY.index];
    router.dismissTo(routes.today);
    router.push(routes.prise({ topic: defi.title, durationSec: defi.durationSec, level: params.from.level, defi: PREP_TRY }));
  };
  return <PrepSheet onTry={onTry} />;
}
