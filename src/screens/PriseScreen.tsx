import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { crossesFinal, formatClock, inFinal, liveDots, PREP_LETTERS } from '../features/prise/clock';
import type { LevelSample } from '../features/prise/transcript';
import type { PriseParams } from '../navigation/types';
import { useServices } from '../services/ServicesProvider';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { haptic } from '../ui/haptics';
import { Onde } from '../ui/Onde';
import { PillButton } from '../ui/PillButton';
import { RoundButton } from '../ui/RoundButton';

export const PRISE_COPY = {
  of: 'sur',
  paused: 'En pause',
  finish: 'Terminer',
  pause: 'Pause',
  play: 'Reprendre',
  onde: 'Votre voix',
  analysing: 'Analyse de votre prise…',
} as const;

const TICK_MS = 100;
// Signal des 10 dernières secondes (012 R1) : WAV ~150 ms embarqué (scripts/make-final-cue.js).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const FINAL_CUE = require('../../assets/sounds/final.wav');

/** `envelope` : niveau de voix relevé pendant l'enregistrement (énergie des mots, 011). */
export type PriseOutcome = { elapsedSec: number; uri: string | null; envelope: LevelSample[] };

type Props = { params: PriseParams; onFinish: (o: PriseOutcome) => void };

// Prise (DESIGN.md §6) : sujet en rappel, Onde en direct, chrono, points PREP, Pause et Terminer.
export function PriseScreen({ params, onFinish }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { mic } = useServices();
  const { topic, durationSec } = params;
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [listening, setListening] = useState(false);
  const [finished, setFinished] = useState(false); // analyse en cours : Onde au repos (011 FR-013)
  const acc = useRef(0); // secondes cumulées avant la reprise courante
  const since = useRef<number | null>(Date.now());
  const done = useRef(false);
  const last = useRef(0); // dernier relevé du chrono (franchissement des 10 s)
  const cued = useRef(false);
  const cue = useAudioPlayer(FINAL_CUE);

  const now = useCallback(() => acc.current + (since.current == null ? 0 : (Date.now() - since.current) / 1000), []);

  const finish = useCallback(async () => {
    if (done.current) return;
    done.current = true;
    const e = Math.min(durationSec, now());
    since.current = null;
    setFinished(true);
    const uri = listening ? await mic.stop() : null;
    const envelope = listening ? mic.envelope() : [];
    haptic.success();
    onFinish({ elapsedSec: e, uri, envelope });
  }, [durationSec, now, listening, mic, onFinish]);

  // Départ : impact, micro si autorisé (sinon chrono seul, 008 US1-6).
  useEffect(() => {
    let alive = true;
    haptic.impact();
    mic.requestPermission().then(async (p) => {
      if (!alive || p !== 'granted') return;
      await mic.start();
      if (alive) setListening(true);
    });
    return () => {
      alive = false;
      if (!done.current) mic.stop();
    };
  }, [mic]);

  useEffect(() => {
    const id = setInterval(() => {
      const e = now();
      // 10 dernières secondes (012 US1) : son court sans toucher à l'enregistrement, Impact ; une seule fois.
      if (!cued.current && !done.current && crossesFinal(last.current, e, durationSec)) {
        cued.current = true;
        cue.seekTo(0);
        cue.play();
        haptic.impact();
      }
      last.current = e;
      setElapsed(e);
      if (e >= durationSec) finish();
    }, TICK_MS);
    return () => clearInterval(id);
  }, [now, durationSec, finish, cue]);

  const pause = useCallback(() => {
    if (since.current == null) return;
    acc.current = now();
    since.current = null;
    setPaused(true);
    if (listening) mic.pause();
  }, [now, listening, mic]);

  const resume = () => {
    since.current = Date.now();
    setPaused(false);
    if (listening) mic.resume();
  };

  // Arrière-plan ou interruption : la Prise se met en pause (FR-007).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s !== 'active' && pause());
    return () => sub.remove();
  }, [pause]);

  const toggle = () => {
    haptic.tap();
    if (paused) resume();
    else pause();
  };

  const dots = liveDots(elapsed, durationSec);
  const final = !finished && inFinal(elapsed, durationSec);
  const bar = { width: t.size.pauseBarW, height: t.size.pauseBarH, borderRadius: t.size.pauseBarW / 2, backgroundColor: t.ink };

  return (
    <Ambient testID="prise">
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + t.space.s, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) + t.space.s },
        ]}
      >
        <Text
          style={[
            t.type.body,
            styles.center,
            { marginTop: t.size.priseTopicTop, maxWidth: t.size.priseTopicMax, fontSize: t.size.priseTopic, color: t.ink2 },
          ]}
        >
          {topic}
        </Text>

        <View style={styles.orb}>
          <Onde
            size={t.size.priseOrb}
            mode={finished ? 'busy' : listening && !paused ? 'live' : 'idle'}
            level={mic.level}
            accessibilityLabel={PRISE_COPY.onde}
          />
        </View>

        {/* Fin de prise : chrono et boutons masqués à la même place (l'Onde ne bouge pas) et indicateur d'analyse
            jusqu'au Retour, coach compris. */}
        <View>
          <View
            pointerEvents={finished ? 'none' : 'auto'}
            accessibilityElementsHidden={finished}
            importantForAccessibility={finished ? 'no-hide-descendants' : 'auto'}
            style={{ opacity: finished ? 0 : 1 }}
          >
            <View style={[styles.clock, { gap: t.space.s }]}>
              <Text testID="prise-clock" accessibilityRole="timer" style={[t.type.displayTimer, { color: final ? t.magenta : t.ink }]}>
                {formatClock(elapsed)}
              </Text>
              <Text style={[t.type.bodyS, { fontSize: t.size.priseSub, color: t.ink2 }]}>
                {paused ? PRISE_COPY.paused : `${PRISE_COPY.of} ${formatClock(durationSec)}`}
              </Text>
              <View style={[styles.row, { gap: t.space.s + 2, marginTop: t.space.s }]}>
                {PREP_LETTERS.map((l, i) => (
                  <View key={i} testID={dots[i] ? 'prep-dot-on' : 'prep-dot-off'} style={[styles.dotCol, { gap: t.space.xs + 2 }]}>
                    <View
                      style={{
                        width: t.size.prepDot,
                        height: t.size.prepDot,
                        borderRadius: t.size.prepDot / 2,
                        backgroundColor: dots[i] ? t.magenta : t.track,
                        shadowColor: dots[i] ? t.magenta : transparent,
                        shadowOpacity: 1,
                        shadowRadius: t.size.prepDotGlow / 2,
                        shadowOffset: { width: 0, height: 0 },
                      }}
                    />
                    <Text style={[t.type.caption, { fontSize: t.size.prepDotLetter, color: dots[i] ? t.ink : t.ink3 }]}>{l}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={[styles.row, { gap: t.space.m, marginTop: t.size.priseActionsTop }]}>
              <RoundButton accessibilityLabel={paused ? PRISE_COPY.play : PRISE_COPY.pause} onPress={toggle}>
                {paused ? (
                  <View
                    style={{
                      marginLeft: t.space.xs,
                      borderLeftWidth: t.size.playTriangleW,
                      borderLeftColor: t.ink,
                      borderTopWidth: t.size.playTriangleH,
                      borderTopColor: transparent,
                      borderBottomWidth: t.size.playTriangleH,
                      borderBottomColor: transparent,
                    }}
                  />
                ) : (
                  <>
                    <View style={bar} />
                    <View style={bar} />
                  </>
                )}
              </RoundButton>
              <PillButton label={PRISE_COPY.finish} onPress={finish} style={styles.flex} />
            </View>
          </View>
          {finished && (
            <View
              testID="prise-analysing"
              accessibilityRole="progressbar"
              accessibilityLabel={PRISE_COPY.analysing}
              style={[StyleSheet.absoluteFill, styles.analysing, { gap: t.space.m }]}
            >
              <ActivityIndicator color={t.ink2} />
              <Text style={[t.type.bodyS, { fontSize: t.size.priseSub, color: t.ink2 }]}>{PRISE_COPY.analysing}</Text>
            </View>
          )}
        </View>
      </View>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'stretch' },
  center: { textAlign: 'center', alignSelf: 'center' },
  orb: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  analysing: { alignItems: 'center', justifyContent: 'center' },
  clock: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  dotCol: { alignItems: 'center' },
  flex: { flex: 1 },
});
