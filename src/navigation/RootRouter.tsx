import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer, useFocusEffect, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';
import { completeDefi, stationOf } from '../features/atelier/stations';
import type { PriseResult } from '../features/prise/analysis';
import { nextTopic, topicOfDay } from '../features/today/topics';
import { CoachSheet } from '../screens/CoachSheet';
import { PrepSheet } from '../screens/PrepSheet';
import { PriseErrorScreen } from '../screens/PriseErrorScreen';
import { PriseScreen, type PriseOutcome } from '../screens/PriseScreen';
import { RetourScreen } from '../screens/RetourScreen';
import { TranscriptSheet } from '../screens/TranscriptSheet';
import { DEFAULT_PREFS, localDate } from '../services/practice';
import { ProfileScreen } from '../screens/ProfileSheet';
import { SplashScreen } from '../screens/SplashScreen';
import { useServices } from '../services/ServicesProvider';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { Ambient } from '../ui/Ambient';
import { haptic } from '../ui/haptics';
import { Logo } from '../ui/Logo';
import { AppTabs } from './AppTabs';
import { navigationTheme } from './navTheme';
import { rootScreens, type RootPhase } from './rootScreens';
import { SeuilFlow } from './SeuilFlow';
import { SessionActionsProvider, type SessionActions } from './session';
import type { PriseParams, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// boot → splash → (verrou) → Seuil | onglets ⇄ Prise / Profil — écrans conditionnels de la pile native (004 R3).
export function RootRouter() {
  const t = useTheme();
  const { store, practice, biometric, auth } = useServices();
  const [phase, setPhase] = useState<RootPhase>('boot');
  const [signedIn, setSignedIn] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    let alive = true;
    // Lecture tolérante (013) : une erreur de stockage ne bloque jamais le démarrage (Seuil ou onglets, sans verrou).
    Promise.all([
      store.getSession().catch(() => null),
      store.getProfile().catch(() => null),
      practice.getPrefs().catch(() => DEFAULT_PREFS),
      biometric.isAvailable().catch(() => false),
    ]).then(
      ([session, profile, prefs, bio]) => {
        if (!alive) return;
        setSignedIn(!!session && !!profile);
        setLocked(prefs.faceIdLock && bio);
        setPhase('splash');
      },
    );
    return () => {
      alive = false;
    };
  }, [store, practice, biometric]);

  const afterSplash = useCallback(() => setPhase(signedIn && locked ? 'gate' : 'ready'), [signedIn, locked]);
  const afterGate = useCallback((ok: boolean) => {
    if (!ok) setSignedIn(false);
    setPhase('ready');
  }, []);
  const toApp = useCallback(() => setSignedIn(true), []);

  const signOut = useCallback(async () => {
    await auth.signOut().catch(() => undefined);
    await store.clearSession();
    setSignedIn(false);
  }, [store, auth]);

  // Suppression du compte (013 FR-005) : serveur d'abord ; succès ⇒ purge (uid encore connu), session fermée, Seuil.
  const deleteAccount = useCallback(async () => {
    const res = await auth.deleteAccount().catch(() => ({ ok: false, reason: 'failed' }) as const);
    if (!res.ok) return res;
    await practice.reset().catch(() => undefined);
    await auth.signOut().catch(() => undefined);
    await store.clearAccount();
    setSignedIn(false);
    return res;
  }, [store, auth, practice]);

  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const actions = useMemo<SessionActions>(
    () => ({
      signOut,
      deleteAccount,
      startPrise: (p: PriseParams) => navigationRef.isReady() && navigationRef.navigate('Prise', p),
    }),
    [signOut, deleteAccount, navigationRef],
  );

  const theme = useMemo(() => navigationTheme(t), [t]);
  const screens = rootScreens({ phase, signedIn });

  if (phase === 'boot') return null;

  return (
    <NavigationContainer ref={navigationRef} theme={theme}>
      <SessionActionsProvider value={actions}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            gestureEnabled: false,
            contentStyle: { backgroundColor: transparent },
          }}
        >
          {screens.includes('Splash') && (
            <Stack.Screen name="Splash">{() => <SplashScreen onDone={afterSplash} />}</Stack.Screen>
          )}
          {screens.includes('Gate') && <Stack.Screen name="Gate">{() => <FaceIdGate onDone={afterGate} />}</Stack.Screen>}
          {screens.includes('Seuil') && <Stack.Screen name="Seuil">{() => <SeuilFlow onDone={toApp} />}</Stack.Screen>}
          {screens.includes('Tabs') && (
            <>
              <Stack.Screen name="Tabs" component={AppTabs} />
              <Stack.Screen
                name="Prise"
                component={PriseRoute}
                options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }}
              />
              <Stack.Screen
                name="Retour"
                component={RetourRoute}
                options={{ presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false }}
              />
              <Stack.Screen
                name="Prep"
                component={PrepRoute}
                options={{
                  presentation: 'formSheet',
                  animation: 'default',
                  gestureEnabled: true,
                  sheetAllowedDetents: 'fitToContents',
                  sheetGrabberVisible: true,
                  sheetCornerRadius: t.radius.sheet,
                }}
              />
              <Stack.Screen
                name="Transcript"
                component={TranscriptRoute}
                options={{
                  presentation: 'formSheet',
                  animation: 'default',
                  gestureEnabled: true,
                  sheetAllowedDetents: [0.6, 1],
                  sheetGrabberVisible: true,
                  sheetCornerRadius: t.radius.sheet,
                }}
              />
              <Stack.Screen
                name="Coach"
                component={CoachRoute}
                options={{
                  presentation: 'formSheet',
                  animation: 'default',
                  gestureEnabled: true,
                  sheetAllowedDetents: [0.6, 1],
                  sheetGrabberVisible: true,
                  sheetCornerRadius: t.radius.sheet,
                }}
              />
              <Stack.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                  presentation: 'formSheet',
                  animation: 'default',
                  gestureEnabled: true,
                  sheetAllowedDetents: [1],
                  sheetGrabberVisible: true,
                  sheetCornerRadius: t.radius.sheet,
                }}
              />
            </>
          )}
        </Stack.Navigator>
      </SessionActionsProvider>
    </NavigationContainer>
  );
}

// Prise plein écran : fermée uniquement par « Terminer » ou la fin de durée (004 FR-017) ; le Retour la remplace.
// Erreur d'analyse ou d'enregistrement (013 FR-008) : écran « Analyse impossible » ; les étapes réussies ne sont pas rejouées.
type PriseSteps = { result?: PriseResult; saved?: boolean; done?: boolean; defi?: boolean };

function PriseRoute({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Prise'>) {
  const { practice, analyzer } = useServices();
  const prise = route.params;
  const steps = useRef<PriseSteps>({});
  const [failed, setFailed] = useState<{ outcome: PriseOutcome; busy: boolean } | null>(null);

  const finish = async (outcome: PriseOutcome) => {
    const { elapsedSec, uri, envelope } = outcome;
    const s = steps.current;
    try {
      s.result ??= await analyzer.analyze({ elapsedSec, durationSec: prise.durationSec, uri, envelope, topic: prise.topic, level: prise.level });
      const result = s.result;
      // Fin de prise (008 FR-018, 010 FR-012) : Mémoire (durée parlée, tics), jour fait (Sceau complet, série), défi coché.
      const today = localDate();
      if (!s.saved) {
        await practice.addHistory({
          date: today,
          topic: prise.topic,
          score: result.score,
          seed: elapsedSec % 10,
          durationSec: Math.round(result.spokenSec),
          tics: result.tics,
        });
        s.saved = true;
      }
      if (!s.done) {
        await practice.markDone(today);
        s.done = true;
      }
      if (prise.defi && !s.defi) {
        await practice.setAtelier(completeDefi(await practice.getAtelier(), prise.defi));
        s.defi = true;
      }
      navigation.replace('Retour', { prise, result, uri });
    } catch {
      setFailed({ outcome, busy: false });
    }
  };

  if (failed) {
    return (
      <PriseErrorScreen
        busy={failed.busy}
        onRetry={() => {
          setFailed({ ...failed, busy: true });
          finish(failed.outcome);
        }}
        onClose={() => navigation.goBack()}
      />
    );
  }
  return <PriseScreen params={prise} onFinish={finish} />;
}

// Retour : « Reprendre » relance la même prise ; « → » ferme et passe au sujet suivant (sujet du jour) — 008 FR-017.
function RetourRoute({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Retour'>) {
  const { practice } = useServices();
  const [prepSeen, setPrepSeen] = useState(true);
  const { prise } = route.params;

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      practice.getPrepSeen().then((v) => alive && setPrepSeen(v));
      return () => {
        alive = false;
      };
    }, [practice]),
  );

  const onNext = async () => {
    if (!prise.defi) {
      const today = topicOfDay(await practice.getTopic(), localDate());
      await practice.setTopic(nextTopic(today));
    }
    navigation.goBack();
  };

  return (
    <RetourScreen
      {...route.params}
      prepSeen={prepSeen}
      onAgain={() => navigation.replace('Prise', prise)}
      onNext={onNext}
      onHelp={() => navigation.navigate('Prep', { from: prise })}
      onTranscript={(words) => navigation.navigate('Transcript', { words })}
      onCoach={(coach) => navigation.navigate('Coach', { coach })}
    />
  );
}

// « Essayer · 60 s » : défi Structure « PREP en 60 secondes » (Atelier), à la place du Retour.
const PREP_TRY = { station: 'structure', index: 1 } as const;

function PrepRoute({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Prep'>) {
  const onTry = () => {
    const defi = stationOf(PREP_TRY.station).defis[PREP_TRY.index];
    navigation.popTo('Tabs');
    navigation.navigate('Prise', { topic: defi.title, durationSec: defi.durationSec, level: route.params.from.level, defi: PREP_TRY });
  };
  return <PrepSheet onTry={onTry} />;
}

function TranscriptRoute({ route }: NativeStackScreenProps<RootStackParamList, 'Transcript'>) {
  return <TranscriptSheet words={route.params.words} />;
}

function CoachRoute({ route }: NativeStackScreenProps<RootStackParamList, 'Coach'>) {
  return <CoachSheet coach={route.params.coach} />;
}

// Verrou Face ID à l'ouverture (002 FR-018) : succès ⇒ onglets, échec ou annulation ⇒ Seuil.
function FaceIdGate({ onDone }: { onDone: (ok: boolean) => void }) {
  const { biometric } = useServices();
  useEffect(() => {
    let alive = true;
    biometric.authenticate().then((res) => {
      if (!alive) return;
      if (res === 'success') haptic.success();
      onDone(res === 'success');
    });
    return () => {
      alive = false;
    };
  }, [biometric, onDone]);
  return (
    <Ambient testID="gate" style={styles.center}>
      <Logo withWord />
    </Ambient>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
