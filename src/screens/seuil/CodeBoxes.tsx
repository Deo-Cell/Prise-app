import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { transparent } from '../../theme/theme';
import { useTheme } from '../../theme/ThemeProvider';
import { haptic } from '../../ui/haptics';
import { useFocusOnce } from '../../ui/useSettledFocus';

type Props = {
  value: string;
  onChange: (code: string) => void;
  shakeKey: number;
  /** Feuille posée : le champ demande le focus une seule fois (004 FR-001). */
  ready?: boolean;
};

const digitsOnly = (s: string) => s.replace(/\D/g, '').slice(0, 6);

// 6 cases de code — bordure magenta une fois remplie ; secousse sur code erroné.
// Le champ de saisie couvre les cases (D1) : il reçoit tous les touchers, sans focus programmé en double.
export function CodeBoxes({ value, onChange, shakeKey, ready = true }: Props) {
  const t = useTheme();
  const input = useRef<TextInputInstance>(null);
  const x = useSharedValue(0);

  useFocusOnce(input, ready);

  useEffect(() => {
    if (shakeKey === 0) return;
    const d = t.motion.durations.shake / 6;
    const s = t.size.shake;
    x.value = withSequence(
      withTiming(-s, { duration: d }),
      withTiming(s, { duration: d }),
      withTiming(-s, { duration: d }),
      withTiming(s, { duration: d }),
      withTiming(-s / 2, { duration: d }),
      withTiming(0, { duration: d }),
    );
  }, [shakeKey, x, t.motion.durations.shake, t.size.shake]);

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Pressable onPress={() => input.current?.focus()} style={{ marginBottom: t.space.xs + 2 }}>
      <Animated.View style={[styles.row, { gap: t.space.s }, shake]}>
        {Array.from({ length: 6 }, (_, i) => {
          const ch = value[i] ?? '';
          return (
            <View
              key={i}
              style={[
                styles.box,
                {
                  height: t.size.codeBox,
                  borderRadius: t.size.codeRadius,
                  backgroundColor: t.input,
                  borderColor: ch ? t.magenta : transparent,
                },
              ]}
            >
              <Text style={[t.type.titleS, styles.digit, { fontSize: t.size.codeDigit, color: t.ink }]}>{ch}</Text>
            </View>
          );
        })}
      </Animated.View>
      <TextInput
        ref={input}
        testID="code-input"
        accessibilityLabel="Code à 6 chiffres"
        value={value}
        onChangeText={(raw) => {
          const next = digitsOnly(raw);
          if (next.length > value.length) haptic.tap();
          onChange(next);
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={6}
        caretHidden
        contextMenuHidden={false}
        style={[StyleSheet.absoluteFill, styles.overlay]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  box: { flex: 1, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  digit: { fontVariant: ['tabular-nums'] },
  overlay: { opacity: 0.01, color: transparent },
});
