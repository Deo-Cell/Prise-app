import { useCallback, useState } from 'react';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';
import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { TODAY_COPY } from '../features/today/copy';
import type { PastPrise } from '../features/atelier/memory';
import { DEFAULT_PROGRESS, stationOf, type AtelierProgress, type DefiRef, type StationId } from '../features/atelier/stations';
import { AtelierScreen } from '../screens/AtelierScreen';
import { TodayScreen } from '../screens/TodayScreen';
import { DEFAULT_SETTINGS, localDate } from '../services/practice';
import { useServices } from '../services/ServicesProvider';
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
  const { startPrise } = useSessionActions();
  const navigation = useNavigation();
  const seal = useSealState();
  return (
    <TodayScreen
      onStart={startPrise}
      onOpenProfile={() => navigation.navigate('Profile')}
      sealProgress={seal.progress}
      initial={seal.initial}
    />
  );
}

// Atelier : progression et Mémoire relues au focus (retour de Prise ⇒ défi coché), station choisie persistée.
function AtelierRoute() {
  const { practice } = useServices();
  const { startPrise } = useSessionActions();
  const navigation = useNavigation();
  const seal = useSealState();
  const [progress, setProgress] = useState<AtelierProgress>(DEFAULT_PROGRESS);
  const [history, setHistory] = useState<PastPrise[]>([]);
  const [level, setLevel] = useState(DEFAULT_SETTINGS.level);
  const today = localDate();

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      practice.getAtelier().then((p) => alive && setProgress(p));
      practice.getHistory(today).then((h) => alive && setHistory(h));
      practice.getSettings().then((s) => alive && setLevel(s.level));
      return () => {
        alive = false;
      };
    }, [practice, today]),
  );

  const onSelect = (id: StationId) => {
    const next = { ...progress, selected: id };
    setProgress(next);
    practice.setAtelier(next);
  };

  const onStartDefi = (defi: DefiRef) => {
    const d = stationOf(defi.station).defis[defi.index];
    startPrise({ topic: d.title, durationSec: d.durationSec, level, defi });
  };

  return (
    <AtelierScreen
      progress={progress}
      history={history}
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
