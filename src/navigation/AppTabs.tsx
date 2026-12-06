import { useCallback, useEffect, useState } from 'react';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useLoad } from '../features/states/useLoad';
import { TODAY_COPY } from '../features/today/copy';
import { DEFAULT_PROGRESS, stationOf, type AtelierProgress, type DefiRef, type StationId } from '../features/atelier/stations';
import { AtelierScreen } from '../screens/AtelierScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { localDate } from '../services/practice';
import { useServices } from '../services/ServicesProvider';
import { useOffline } from '../services/syncStatus';
import { font, transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { FloatingDock } from '../ui/FloatingDock';
import { nativeGlassAvailable } from '../ui/glassMode';
import { haptic } from '../ui/haptics';
import { useSessionActions } from './session';
import { tabIcon } from './tabIcons';
import { useSealState } from './useSealState';
import type { TabParamList } from './types';

const TABS = [
  { key: 'Today', label: TODAY_COPY.tabs[0] },
  { key: 'Atelier', label: TODAY_COPY.tabs[1] },
] as const;

const NativeTabs = createNativeBottomTabNavigator<TabParamList>();
const DockTabs = createBottomTabNavigator<TabParamList>();

// Aujourd'hui : Sceau (progression + initiale) rafraîchi à chaque retour (fermeture du Profil, fin de Prise).
function TodayRoute() {
  const { sync } = useServices();
  const { startPrise } = useSessionActions();
  const navigation = useNavigation();
  const seal = useSealState();
  const offline = useOffline(sync);
  return (
    <TodayScreen
      onStart={startPrise}
      onOpenProfile={() => navigation.navigate('Profile')}
      sealProgress={seal.progress}
      initial={seal.initial}
      offline={offline}
    />
  );
}

// Atelier : progression et Mémoire relues au focus (retour de Prise ⇒ défi coché), station choisie persistée.
// 013 : squelettes avant la première lecture (aucune progression par défaut), erreur ⇒ « Réessayer ».
function AtelierRoute() {
  const { practice, sync } = useServices();
  const { startPrise } = useSessionActions();
  const navigation = useNavigation();
  const seal = useSealState();
  const offline = useOffline(sync);
  const today = localDate();
  const load = useCallback(async () => {
    const [progress, history, settings] = await Promise.all([practice.getAtelier(), practice.getHistory(today), practice.getSettings()]);
    return { progress, history, level: settings.level };
  }, [practice, today]);
  const data = useLoad(load);
  const [progress, setProgress] = useState<AtelierProgress | null>(null);

  useEffect(() => {
    if (data.data) setProgress(data.data.progress);
  }, [data.data]);

  const onSelect = (id: StationId) => {
    if (!progress) return;
    const next = { ...progress, selected: id };
    setProgress(next);
    practice.setAtelier(next).catch(() => undefined);
  };

  const onStartDefi = (defi: DefiRef) => {
    if (!data.data) return;
    const d = stationOf(defi.station).defis[defi.index];
    startPrise({ topic: d.title, durationSec: d.durationSec, level: data.data.level, defi });
  };

  return (
    <AtelierScreen
      status={data.status === 'ready' && !progress ? 'loading' : data.status}
      onRetry={data.reload}
      offline={offline}
      progress={progress ?? DEFAULT_PROGRESS}
      history={data.data?.history ?? []}
      today={today}
      sealProgress={seal.progress}
      initial={seal.initial}
      onSelect={onSelect}
      onStartDefi={onStartDefi}
      onOpenProfile={() => navigation.navigate('Profile')}
    />
  );
}

// Dock 003 en barre d'onglets (iOS < 26, Android) : masqué dès que la Prise ou le Profil recouvre les onglets.
function DockBar({ state, navigation }: BottomTabBarProps) {
  const focused = useIsFocused();
  const active = state.routes[state.index].name as keyof TabParamList;
  return <FloatingDock tabs={TABS} active={active} onChange={(key) => navigation.navigate(key)} visible={focused} />;
}

// Onglets : barre système Liquid Glass sur iOS 26+, icône + libellé (006) ; Dock 003 sinon (004 Q1 : B).
export function AppTabs() {
  const t = useTheme();
  const [native] = useState(nativeGlassAvailable);

  if (native) {
    return (
      <NativeTabs.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: t.magenta,
          tabBarInactiveTintColor: t.ink2,
          tabBarLabelStyle: { fontFamily: font.medium, fontSize: t.type.bodySMedium.fontSize },
          tabBarMinimizeBehavior: 'none',
          tabBarControllerMode: 'tabBar',
        }}
        screenListeners={({ navigation }) => ({
          tabPress: () => {
            if (!navigation.isFocused()) haptic.tap();
          },
        })}
      >
        <NativeTabs.Screen name="Today" component={TodayRoute} options={{ tabBarLabel: TABS[0].label, tabBarIcon: ({ focused }) => tabIcon('Today', focused) }} />
        <NativeTabs.Screen name="Atelier" component={AtelierRoute} options={{ tabBarLabel: TABS[1].label, tabBarIcon: ({ focused }) => tabIcon('Atelier', focused) }} />
      </NativeTabs.Navigator>
    );
  }

  return (
    <DockTabs.Navigator
      tabBar={(props) => <DockBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: transparent } }}
    >
      <DockTabs.Screen name="Today" component={TodayRoute} />
      <DockTabs.Screen name="Atelier" component={AtelierRoute} />
    </DockTabs.Navigator>
  );
}
