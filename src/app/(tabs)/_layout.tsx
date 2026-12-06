import { useState } from 'react';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useIsFocused } from 'expo-router';
import { TODAY_COPY } from '../../features/today/copy';
import { TAB_ICONS } from '../../navigation/tabIcons';
import type { TabParamList } from '../../navigation/types';
import { font, transparent } from '../../theme/theme';
import { useTheme } from '../../theme/ThemeProvider';
import { FloatingDock } from '../../ui/FloatingDock';
import { nativeGlassAvailable } from '../../ui/glassMode';
import { haptic } from '../../ui/haptics';

const TABS = [
  { key: 'index', label: TODAY_COPY.tabs[0] },
  { key: 'atelier', label: TODAY_COPY.tabs[1] },
] as const;

// Dock 003 en barre d'onglets (iOS < 26, Android) : masqué dès que la Prise ou le Profil recouvre les onglets.
function DockBar({ state, navigateToTab }: BottomTabBarProps) {
  const focused = useIsFocused();
  const active = state.routes[state.index].name as keyof TabParamList;
  const onChange = (name: keyof TabParamList) => {
    const route = state.routes.find((r) => r.name === name);
    if (route) navigateToTab(route.key);
  };
  return <FloatingDock tabs={TABS} active={active} onChange={onChange} visible={focused} />;
}

// Onglets : barre système Liquid Glass sur iOS 26+, icône + libellé (006) ; Dock 003 sinon (004 Q1 : B).
export default function TabsLayout() {
  const t = useTheme();
  const [native] = useState(nativeGlassAvailable);

  if (native) {
    return (
      <NativeTabs
        tintColor={t.magenta}
        iconColor={t.ink2}
        labelStyle={{ fontFamily: font.medium, fontSize: t.type.bodySMedium.fontSize, color: t.ink2 }}
        minimizeBehavior="never"
        screenListeners={({ navigation }) => ({
          tabPress: () => {
            if (!navigation.isFocused()) haptic.tap();
          },
        })}
      >
        {TABS.map((tab) => (
          <NativeTabs.Trigger key={tab.key} name={tab.key}>
            <NativeTabs.Trigger.Icon src={TAB_ICONS[tab.key]} />
            <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
    );
  }

  return (
    <Tabs tabBar={(props) => <DockBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: transparent } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="atelier" />
    </Tabs>
  );
}
