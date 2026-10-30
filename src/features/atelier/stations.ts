// Stations de l'Atelier — DESIGN.md §1.3 / §6, données du prototype (stationsData). Logique pure.

export type StationId = 'souffle' | 'silence' | 'structure' | 'rythme' | 'intonation' | 'impro';
export type Defi = { title: string; durationSec: number };
export type Station = { id: StationId; name: string; hue: number; defis: readonly Defi[] };
export type DefiStatus = 'done' | 'current' | 'upcoming';
export type DefiRef = { station: StationId; index: number };
export type AtelierProgress = { done: Record<StationId, number>; unlocked: StationId[]; selected: StationId };

const d = (title: string, durationSec: number): Defi => ({ title, durationSec });

export const STATIONS: readonly Station[] = [
  { id: 'souffle', name: 'Souffle', hue: 285, defis: [d('Expirez avant de parler', 30), d('Une phrase, un souffle', 45), d('Voix posée 60 s', 60)] },
  {
    id: 'silence',
    name: 'Silence',
    hue: 300,
    defis: [d('Trois silences de 2 s', 60), d('Zéro « euh » en 60 s', 60), d('Pause avant la chute', 90), d('Le silence qui conclut', 90)],
  },
  {
    id: 'structure',
    name: 'Structure',
    hue: 320,
    defis: [d('Découvrir PREP', 30), d('PREP en 60 secondes', 60), d('L’exemple d’abord', 60), d('PREP sans « et »', 90)],
  },
  { id: 'rythme', name: 'Rythme', hue: 335, defis: [d('130 mots par minute', 60), d('Ralentir la fin', 60), d('Accélérer l’élan', 90)] },
  { id: 'intonation', name: 'Intonation', hue: 350, defis: [d('Une question qui monte', 45), d('Le mot appuyé', 60), d('Trois registres', 90)] },
  { id: 'impro', name: 'Impro', hue: 5, defis: [d('Sujet surprise 60 s', 60), d('Défendre l’inverse', 90), d('Toast improvisé', 120)] },
];

export const stationOf = (id: StationId) => STATIONS.find((s) => s.id === id)!;

/** Graine du prototype (spec Assumptions) : Intonation et Impro verrouillées, Silence sélectionnée. */
export const DEFAULT_PROGRESS: AtelierProgress = {
  done: { souffle: 3, silence: 2, structure: 1, rythme: 0, intonation: 0, impro: 0 },
  unlocked: ['souffle', 'silence', 'structure', 'rythme'],
  selected: 'silence',
};

/** Compte neuf (010 FR-005) : début du parcours, Souffle seule débloquée. */
export const FRESH_PROGRESS: AtelierProgress = {
  done: { souffle: 0, silence: 0, structure: 0, rythme: 0, intonation: 0, impro: 0 },
  unlocked: ['souffle'],
  selected: 'souffle',
};

export const defiStatus = (done: number, index: number): DefiStatus =>
  index < done ? 'done' : index === done ? 'current' : 'upcoming';

export const isUnlocked = (p: AtelierProgress, id: StationId) => p.unlocked.includes(id);

export const isComplete = (p: AtelierProgress, id: StationId) => p.done[id] >= stationOf(id).defis.length;

// Seul le défi en cours d'une station débloquée avance ; station complète ⇒ la suivante verrouillée s'ouvre (FR-010).
export function completeDefi(p: AtelierProgress, { station, index }: DefiRef): AtelierProgress {
  if (!isUnlocked(p, station) || index !== p.done[station] || isComplete(p, station)) return p;
  const next: AtelierProgress = { ...p, done: { ...p.done, [station]: index + 1 } };
  if (!isComplete(next, station)) return next;
  const from = STATIONS.findIndex((s) => s.id === station);
  const locked = STATIONS.slice(from + 1).find((s) => !isUnlocked(next, s.id));
  return locked ? { ...next, unlocked: [...next.unlocked, locked.id] } : next;
}

// Station affichée à l'ouverture : la dernière choisie, sinon la première débloquée non terminée (FR-006).
export function initialStation(p: AtelierProgress): StationId {
  if (isUnlocked(p, p.selected)) return p.selected;
  return (STATIONS.find((s) => isUnlocked(p, s.id) && !isComplete(p, s.id)) ?? STATIONS[0]).id;
}

// Validation d'une progression relue du stockage.
export function isAtelierProgress(v: unknown): v is AtelierProgress {
  const p = v as AtelierProgress | null;
  if (!p || typeof p !== 'object' || !Array.isArray(p.unlocked) || !p.done) return false;
  return STATIONS.every((s) => {
    const n = p.done[s.id];
    return Number.isInteger(n) && n >= 0 && n <= s.defis.length;
  }) && STATIONS.some((s) => s.id === p.selected) && p.unlocked.every((id) => STATIONS.some((s) => s.id === id));
}
