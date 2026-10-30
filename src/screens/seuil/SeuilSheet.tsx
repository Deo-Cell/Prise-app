import { useEffect, useRef } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { useNavigation, type ParamListBase } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SEUIL_COPY } from '../../features/seuil/copy';
import { isValidEmail } from '../../features/seuil/email';
import { sheetStep } from '../../features/seuil/sheetCommand';
import { useTheme } from '../../theme/ThemeProvider';
import { PillButton } from '../../ui/PillButton';
import { SheetSurface } from '../../ui/SheetSurface';
import { TextButton } from '../../ui/TextButton';
import { useFocusOnce, useSheetSettled } from '../../ui/useSettledFocus';
import { CodeBoxes } from './CodeBoxes';
import { useSeuilController } from './useSeuilController';

// Feuille système du Seuil : e-mail puis code dans la même feuille — le clavier n'est jamais démonté entre les deux.
export function SeuilSheet() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { s, dispatch, email, setEmail, canResend, onSendCode, onResend, onCode } = useSeuilController();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const settled = useSheetSettled();
  const emailInput = useRef<TextInputInstance>(null);
  const step = useRef(s.step);
  step.current = s.step;

  useFocusOnce(emailInput, settled && s.step === 'email');

  // Clavier fermé avec la feuille (004 FR-004) ; fermeture native (glissé, toucher hors feuille) ⇒ SCRIM.
  useEffect(() => {
    const closing = navigation.addListener('transitionStart', (e) => {
      if (e.data.closing) Keyboard.dismiss();
    });
    const removing = navigation.addListener('beforeRemove', () => Keyboard.dismiss());
    return () => {
      closing();
      removing();
      if (sheetStep(step.current)) dispatch({ type: 'SCRIM' });
    };
  }, [navigation, dispatch]);

  const pad = { paddingTop: t.space.xxl, paddingHorizontal: t.space.xl, paddingBottom: Math.max(insets.bottom, t.space.xl) };

  return (
    <View testID="seuil-sheet" style={[pad, { gap: t.space.l }]}>
      <SheetSurface />
      {s.step === 'code' ? (
        <>
          <Text style={[t.type.titleS, { color: t.ink }]}>{SEUIL_COPY.codeTitle}</Text>
          <CodeBoxes value={s.code} onChange={onCode} shakeKey={s.shakeKey} ready={settled} />
          {(canResend || s.expired) && <TextButton label={SEUIL_COPY.resend} onPress={onResend} />}
        </>
      ) : (
        <>
          <Text style={[t.type.titleS, { color: t.ink }]}>{SEUIL_COPY.emailTitle}</Text>
          <TextInput
            ref={emailInput}
            value={email}
            onChangeText={setEmail}
            placeholder={SEUIL_COPY.emailPlaceholder}
            placeholderTextColor={t.ink3}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="send"
            onSubmitEditing={() => isValidEmail(email) && onSendCode()}
            style={[
              t.type.body,
              styles.field,
              {
                height: t.size.field,
                borderRadius: t.radius.field,
                backgroundColor: t.input,
                color: t.ink,
                paddingHorizontal: t.space.xl - 2,
              },
            ]}
          />
          <PillButton label={SEUIL_COPY.sendCode} onPress={onSendCode} disabled={!isValidEmail(email) || s.unavailable} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { alignSelf: 'stretch' },
});
