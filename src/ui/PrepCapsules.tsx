import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { PrepPart } from '../features/prise/analysis';
import { glyphLine, transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { haptic } from './haptics';

// Textes de bulle — DESIGN.md §5.2 (seul texte autorisé).
export const CAPSULE_BUBBLES = [
  'Point · Votre idée, en une phrase.',
  'Raison · Pourquoi c’est vrai.',
  'Exemple · Un fait, une histoire.',
  'Point final · Redites l’idée, plus fort.',
] as const;

const PULSE_MS = 900; // 1,8 s aller-retour

function usePulse(active: boolean) {
  const reduced = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!active || reduced) {
      cancelAnimation(o);
      o.value = 1;
      return;
    }
    o.value = 0.35;
    o.value = withRepeat(withTiming(1, { duration: PULSE_MS }), -1, true);
  }, [active, reduced, o]);
  return useAnimatedStyle(() => ({ opacity: o.value }));
}

function Capsule({ part, onPress }: { part: PrepPart; onPress: () => void }) {
  const t = useTheme();
  const pulse = usePulse(!part.present);
  const h = t.size.capsuleH;
  const k = t.scheme === 'dark' ? t.size.capsuleStrengthDark : t.size.capsuleStrengthLight;
  const letter = [t.type.bodyMedium, styles.glyph, { fontSize: t.size.capsuleLetter, lineHeight: glyphLine(t.size.capsuleLetter), color: part.present ? t.ink : t.magenta }];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${part.name}, ${part.present ? 'présent' : 'absent'}`}
      onPress={onPress}
      style={styles.flex}
    >
      {part.present ? (
        <Glass radius={h / 2} style={{ height: h }}>
          <LinearGradient
            colors={[t.violet, t.magenta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            // Arrondi porté par le dégradé lui-même : le masque du verre ne le rogne pas toujours sur iOS.
            style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: h / 2, opacity: part.strength * k }]}
          />
          <View style={styles.center}>
            <Text style={letter}>{part.letter}</Text>
          </View>
        </Glass>
      ) : (
        <Animated.View
          testID="capsule-absent"
          style={[
            styles.center,
            { height: h, borderRadius: h / 2, borderWidth: t.size.selectedBorder, borderColor: t.magenta, backgroundColor: transparent },
            pulse,
          ]}
        >
          <Text style={letter}>{part.letter}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

type Props = { parts: readonly PrepPart[]; prepSeen: boolean; onSegment: (i: number) => void; onHelp: () => void };

// Capsules PREP du Retour (DESIGN.md §5.2) : présence et force, bulle 2,2 s, « ? » vers la feuille Méthode PREP.
export function PrepCapsules({ parts, prepSeen, onSegment, onHelp }: Props) {
  const t = useTheme();
  const [tip, setTip] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ring = usePulse(!prepSeen);
  const h = t.size.capsuleH;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const press = (i: number) => {
    if (timer.current) clearTimeout(timer.current);
    setTip(i);
    timer.current = setTimeout(() => setTip(null), t.size.bubbleHoldMs);
    if (!parts[i].present) return haptic.impact();
    haptic.tap();
    onSegment(i);
  };

  return (
    <View style={[styles.row, { gap: t.space.s }]}>
      {parts.map((p, i) => (
        <Capsule key={i} part={p} onPress={() => press(i)} />
      ))}
      <Pressable accessibilityRole="button" accessibilityLabel="Méthode PREP" onPress={onHelp}>
        <Glass radius={h / 2} style={{ width: h, height: h }}>
          <View style={styles.center}>
            <Text style={[t.type.bodyMedium, styles.glyph, { fontSize: t.size.capsuleLetter, lineHeight: glyphLine(t.size.capsuleLetter), color: t.ink }]}>?</Text>
          </View>
        </Glass>
        {!prepSeen && (
          <Animated.View
            testID="prep-hint"
            pointerEvents="none"
            style={[
              styles.ring,
              {
                top: -t.size.capsuleRing,
                left: -t.size.capsuleRing,
                right: -t.size.capsuleRing,
                bottom: -t.size.capsuleRing,
                borderRadius: h,
                borderWidth: t.size.selectedBorder,
                borderColor: t.magenta,
              },
              ring,
            ]}
          />
        )}
      </Pressable>
      {tip != null && (
        <View pointerEvents="none" style={[styles.tip, { bottom: h + t.space.s + 2 }]}>
          <Glass level="thick" radius={t.size.bubbleRadius}>
            <Text
              testID="capsule-bubble"
              style={[
                t.type.bodyMedium,
                {
                  fontSize: t.size.bubbleText,
                  color: parts[tip].present ? t.ink : t.magenta,
                  paddingVertical: t.space.s + 2,
                  paddingHorizontal: t.space.l,
                },
              ]}
            >
              {CAPSULE_BUBBLES[tip]}
            </Text>
          </Glass>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
  clip: { overflow: 'hidden' },
  // Lettre centrée optiquement : boîte de 1,26 em, sans marge de police Android (009 R3).
  glyph: { includeFontPadding: false, textAlign: 'center', textAlignVertical: 'center' },
  tip: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
