import { DURATIONS, type Duration, type Level } from '../../services/practice';

// Molettes — prototype : Durée [20, 40, 60] %, Niveau n × 15,6 % ; course max 78 % depuis 220°.
export const DIAL_START_DEG = 220;
export const DIAL_SWEEP = 0.78;

const DURATION_PROGRESS: Record<Duration, number> = { 60: 0.2, 120: 0.4, 180: 0.6 };

export const nextDuration = (d: Duration): Duration => DURATIONS[(DURATIONS.indexOf(d) + 1) % DURATIONS.length];
export const nextLevel = (l: Level): Level => ((l % 5) + 1) as Level;

export const durationProgress = (d: Duration) => DURATION_PROGRESS[d];
export const levelProgress = (l: Level) => l * 0.156;

export function needleAngle(progress: number) {
  'worklet';
  return DIAL_START_DEG + progress * 360;
}

export const formatDuration = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
