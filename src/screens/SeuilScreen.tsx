import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, type NativeStackNavigationProp } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captionFor, SEUIL_COPY, titleFor } from '../features/seuil/copy';
import { sheetCommand } from '../features/seuil/sheetCommand';
import type { SeuilStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { Enter } from '../ui/Enter';
import { Logo } from '../ui/Logo';
import { Onde } from '../ui/Onde';
import { PillButton } from '../ui/PillButton';
import { TextButton } from '../ui/TextButton';
import { SeuilTitle } from './seuil/SeuilTitle';
import { useSeuilController } from './seuil/useSeuilController';

// Le Seuil — bienvenue → prénom à la voix → Face ID ou e-mail + code ; e-mail et code dans une feuille système.
export function SeuilHome() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { s, dispatch, mic, onOnde, onFaceId } = useSeuilController();
  const navigation = useNavigation<NativeStackNavigationProp<SeuilStackParamList>>();
  const sheetOpen = useNavigationState((state) => state.routes.some((r) => r.name === 'sheet'));

  // La machine d'états pilote la feuille ; une fermeture native revient par SCRIM (SeuilSheet).
  useEffect(() => {
    const cmd = sheetCommand(s.step, sheetOpen);
    if (cmd === 'open') navigation.navigate('sheet');
    if (cmd === 'close' && navigation.canGoBack()) navigation.goBack();
  }, [s.step, sheetOpen, navigation]);

  const step = s.step === 'done' ? 'hello' : s.step;
  const ctx = { step, firstName: s.firstName, micDenied: s.micDenied, noBiometric: s.noBiometric };
  const caption = captionFor(ctx);
  const overlay = step === 'biometric' || step === 'biometricOk' || step === 'email' || step === 'code';

  return (
    <Ambient testID="seuil">
      <View
        style={[
          styles.screen,
          {
            paddingTop: insets.top + t.space.s,
            paddingHorizontal: t.space.xl,
            paddingBottom: Math.max(insets.bottom, t.size.seuilBottom),
          },
        ]}
        onTouchEnd={s.step === 'welcome' ? () => dispatch({ type: 'TAP' }) : undefined}
      >
        <View style={{ marginTop: t.size.seuilLogoTop }}>
          <Logo withWord />
        </View>

        <SeuilTitle text={titleFor(ctx)} letterByLetter={step === 'welcome'} />

        <View style={styles.orb}>
          <Onde
            size={t.size.seuilOrb}
            mode={step === 'listening' ? 'live' : 'idle'}
            level={mic.level}
            onPress={onOnde}
            accessibilityLabel={SEUIL_COPY.ondeA11y}
          />
        </View>

        <View style={[styles.actions, { height: t.size.seuilActions, gap: t.space.m - 2 }]}>
          {caption && (
            <Text style={[t.type.bodyS, styles.center, { color: t.ink2, marginBottom: t.size.seuilCaptionBottom }]}>
              {caption}
            </Text>
          )}
          {(step === 'hello' || overlay) && (
            <Enter visible={!overlay} style={{ gap: t.space.xs + 2 }}>
              {s.noBiometric ? (
                <>
                  <PillButton label={SEUIL_COPY.retry} onPress={() => dispatch({ type: 'RETRY_NAME' })} />
                  <PillButton label={SEUIL_COPY.useEmail} onPress={() => dispatch({ type: 'EMAIL_TAP' })} />
                </>
              ) : (
                <>
                  <PillButton label={SEUIL_COPY.faceId} onPress={onFaceId} />
                  <TextButton label={SEUIL_COPY.retry} onPress={() => dispatch({ type: 'RETRY_NAME' })} />
                  <TextButton label={SEUIL_COPY.useEmail} onPress={() => dispatch({ type: 'EMAIL_TAP' })} />
                </>
              )}
            </Enter>
          )}
        </View>
      </View>
    </Ambient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  orb: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { justifyContent: 'flex-end' },
  center: { textAlign: 'center' },
});
