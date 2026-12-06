import type { DefiRef } from '../features/atelier/stations';
import type { PriseResult } from '../features/prise/analysis';

/** `defi` : prise lancée depuis l'Atelier ; sa fin coche le défi en cours (007 FR-010). */
export type PriseParams = { topic: string; durationSec: number; level: number; defi?: DefiRef };
export type RetourParams = { prise: PriseParams; result: PriseResult; uri: string | null };

/** Routes de la pile racine (014 : fichiers de src/app/). */
export type RootRoute = 'splash' | 'gate' | 'seuil' | '(tabs)' | 'prise' | 'prise-error' | 'retour' | 'prep' | 'transcript' | 'coach' | 'profile';

/** Onglets : `index` = Aujourd'hui, `atelier` = Atelier (src/app/(tabs)/). */
export type TabParamList = { index: undefined; atelier: undefined };

export type SeuilStackParamList = { index: undefined; sheet: undefined };
