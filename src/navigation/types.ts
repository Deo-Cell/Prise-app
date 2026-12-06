import type { DefiRef } from '../features/atelier/stations';
import type { PriseResult, Word } from '../features/prise/analysis';
import type { Coach } from '../features/prise/coach';

/** `defi` : prise lancée depuis l'Atelier ; sa fin coche le défi en cours (007 FR-010). */
export type PriseParams = { topic: string; durationSec: number; level: number; defi?: DefiRef };
export type RetourParams = { prise: PriseParams; result: PriseResult; uri: string | null };

export type RootStackParamList = {
  Splash: undefined;
  Gate: undefined;
  Seuil: undefined;
  Tabs: undefined;
  Prise: PriseParams;
  Retour: RetourParams;
  Prep: { from: PriseParams };
  Transcript: { words: Word[] };
  Coach: { coach: Coach };
  Profile: undefined;
};

export type TabParamList = { Today: undefined; Atelier: undefined };

export type SeuilStackParamList = { SeuilHome: undefined; SeuilSheet: undefined };

declare global {
  // Typage global de useNavigation() (React Navigation).
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
