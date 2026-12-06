import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Word } from '../features/prise/analysis';
import type { Coach } from '../features/prise/coach';
import { playLabel, segmentWindow, ticWindow } from '../features/prise/partition';
import type { RetourParams } from '../navigation/types';
import { glyphLine } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { haptic } from '../ui/haptics';
import { Partition } from '../ui/Partition';
import { PillButton } from '../ui/PillButton';
import { PrepCapsules } from '../ui/PrepCapsules';
import { RoundButton } from '../ui/RoundButton';
import { usePlayback } from '../ui/usePlayback';

export const RETOUR_COPY = {
  outOf: '/100',
  transcript: 'Transcription',
  coach: 'Coach',
  again: 'Reprendre',
  next: 'Sujet suivant',
  nextGlyph: '→',
} as const;

type Props = RetourParams & {
  prepSeen: boolean;
  onAgain: () => void;
  onNext: () => void;
  onHelp: () => void;
  onTranscript: (words: Word[]) => void;
  /** Feuille Coach (012 US3) ; bouton affiché seulement si le coach a répondu. */
  onCoach?: (coach: Coach) => void;
};

// Retour (DESIGN.md §6) : sujet, score, phrase-déclic, capsules PREP, Partition, réécoute, Reprendre / sujet suivant.
export function RetourScreen({ prise, result, uri, prepSeen, onAgain, onNext, onHelp, onTranscript, onCoach }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const playback = usePlayback(uri, result.spokenSec);
  const [focus, setFocus] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = result.words.length;

  useEffect(() => () => void (focusTimer.current && clearTimeout(focusTimer.current)), []);

  const play = (from: number, to = 1) => {
    setStarted(true);
    playback.play(from, to);
  };

  // Repère de tic : bulle + réécoute de [mot − 2 ; mot + 3], bulle masquée 0,9 s après (DESIGN.md §5.3).
  const onTic = (i: number) => {
    haptic.tap();
    const [from, to] = ticWindow(i, n);
    if (focusTimer.current) clearTimeout(focusTimer.current);
    setFocus(i);
    play(from, to);
    focusTimer.current = setTimeout(() => setFocus(null), (to - from) * result.spokenSec * 1000 + t.size.ticBubbleHoldMs);
  };

  const onSegment = (i: number) => {
    const [from, to] = segmentWindow(result.parts[i], n);
    play(from, to);
  };

  const onToggle = () => {
    if (!playback.available) return;
    haptic.tap();
    setStarted(true);
    playback.toggle();
  };

  return (
    <Ambient testID="retour">
      <ScrollView
        bounces={false}
        contentContainerStyle={[
          styles.screen,
          { paddingTop: insets.top + t.space.s, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) + t.space.s },
        ]}
      >
        <Text numberOfLines={1} style={[t.type.bodyS, { marginTop: t.size.retourTopicTop, color: t.ink2 }]}>
          {prise.topic}
        </Text>

        <View style={[styles.score, { gap: t.space.xs + 2, marginTop: t.space.m + 2 }]}>
          <Text testID="score" style={[t.type.displayScore, { color: t.ink }]}>
            {result.score}
          </Text>
          <Text style={[t.type.body, { fontSize: t.size.scoreSuffix, color: t.ink2 }]}>{RETOUR_COPY.outOf}</Text>
        </View>

        <Text
          style={[
            t.type.titleS,
            { marginTop: t.space.m, fontSize: t.size.declic, lineHeight: glyphLine(t.size.declic), color: t.ink },
          ]}
        >
          {result.declic}
        </Text>

        <View style={{ marginTop: t.space.xl - 2 }}>
          <PrepCapsules parts={result.parts} prepSeen={prepSeen} onSegment={onSegment} onHelp={onHelp} />
        </View>

        <View style={{ marginTop: t.space.m + 2 }}>
          <Partition
            words={result.words}
            parts={result.parts}
            pos={playback.pos}
            started={started}
            focus={focus}
            onTic={onTic}
          />
        </View>

        <View style={[styles.controls, { marginTop: t.space.xs + 2, paddingHorizontal: t.space.xs + 2 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !playback.available }}
            onPress={onToggle}
            style={{ height: t.size.textButton - t.space.s, justifyContent: 'center', opacity: playback.available ? 1 : t.size.lockedOpacity }}
          >
            <Text style={[t.type.bodySMedium, { color: t.ink }]}>
              {playLabel({ playing: playback.playing, pos: playback.pos }, result.spokenSec)}
            </Text>
          </Pressable>
          <View style={[styles.row, { gap: t.space.m }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptic.tap();
                onTranscript(result.words);
              }}
              style={{ height: t.size.textButton - t.space.s, justifyContent: 'center' }}
            >
              <Text style={[t.type.bodyS, { color: t.ink2 }]}>{RETOUR_COPY.transcript}</Text>
            </Pressable>
            {result.coach && onCoach ? (
              <Pressable
                testID="retour-coach"
                accessibilityRole="button"
                onPress={() => {
                  haptic.tap();
                  if (result.coach) onCoach(result.coach);
                }}
                style={{ height: t.size.textButton - t.space.s, justifyContent: 'center' }}
              >
                <Text style={[t.type.bodySMedium, { color: t.magenta }]}>{RETOUR_COPY.coach}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.flex} />

        <View style={[styles.row, { gap: t.space.m, marginTop: t.space.xl }]}>
          <PillButton label={RETOUR_COPY.again} onPress={onAgain} style={styles.flex} />
          <RoundButton
            accessibilityLabel={RETOUR_COPY.next}
            onPress={() => {
              haptic.tap();
              onNext();
            }}
          >
            <Text style={[t.type.body, { fontSize: t.size.nextGlyph, color: t.ink }]}>{RETOUR_COPY.nextGlyph}</Text>
          </RoundButton>
        </View>
      </ScrollView>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1 },
  score: { flexDirection: 'row', alignItems: 'baseline' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
