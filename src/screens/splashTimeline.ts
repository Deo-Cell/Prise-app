import { motion } from '../theme/theme';

// Chronologie du Splash — keyframes du prototype (ringIn, dotIn, wordIn, glowIn, splashOut).
export function splashTimeline(reducedMotion: boolean) {
  const { splash, splashOutAt } = motion.durations;
  return {
    haptic: 1050,
    done: splash,
    glow: { delay: 200, duration: 1600, peakAt: 0.6, from: 0.6, peak: 1.08, rest: 0.8 },
    ring: { delay: 0, duration: 900, fromScale: 0.55, rotate: reducedMotion ? 0 : 120, ease: motion.ease.ring },
    dot: {
      delay: 550,
      duration: 800,
      peakAt: 0.55,
      overshoot: reducedMotion ? 0 : 0.1,
      from: { x: -8, y: -6 },
      ease: reducedMotion ? motion.ease.souffle : motion.ease.dot,
    },
    word: { delay: 1100, duration: 700, offset: 10, ease: motion.ease.souffle },
    out: { delay: splashOutAt, duration: splash - splashOutAt, scale: 1.06, ease: motion.ease.out },
  } as const;
}

export type SplashTimeline = ReturnType<typeof splashTimeline>;
