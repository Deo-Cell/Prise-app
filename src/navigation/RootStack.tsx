import { useMemo } from 'react';
import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import { navigationTheme } from './navTheme';
import { RootStateProvider, useRootState } from './rootState';
import { rootScreens } from './rootScreens';

// Pile racine (014) : écrans de src/app/ gardés par phase et session — mêmes présentations que 004–013.
function RootStack() {
  const t = useTheme();
  const { phase, signedIn } = useRootState();
  const theme = useMemo(() => navigationTheme(t), [t]);
  const screens = rootScreens({ phase, signedIn });

  if (phase === 'boot') return null;

  const sheet = { presentation: 'formSheet', animation: 'default', gestureEnabled: true, sheetGrabberVisible: true, sheetCornerRadius: t.radius.sheet } as const;
  const fullScreen = { presentation: 'fullScreenModal', animation: 'fade', gestureEnabled: false } as const;

  return (
    <NavigationThemeProvider value={theme}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false,
          contentStyle: { backgroundColor: transparent },
        }}
      >
        <Stack.Protected guard={screens.includes('splash')}>
          <Stack.Screen name="splash" />
        </Stack.Protected>
        <Stack.Protected guard={screens.includes('gate')}>
          <Stack.Screen name="gate" />
        </Stack.Protected>
        <Stack.Protected guard={screens.includes('seuil')}>
          <Stack.Screen name="seuil" />
        </Stack.Protected>
        <Stack.Protected guard={screens.includes('(tabs)')}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="prise" options={fullScreen} />
          <Stack.Screen name="prise-error" options={fullScreen} />
          <Stack.Screen name="retour" options={fullScreen} />
          <Stack.Screen name="prep" options={{ ...sheet, sheetAllowedDetents: 'fitToContents' }} />
          <Stack.Screen name="transcript" options={{ ...sheet, sheetAllowedDetents: [0.6, 1] }} />
          <Stack.Screen name="coach" options={{ ...sheet, sheetAllowedDetents: [0.6, 1] }} />
          <Stack.Screen name="profile" options={{ ...sheet, sheetAllowedDetents: [1] }} />
        </Stack.Protected>
      </Stack>
    </NavigationThemeProvider>
  );
}

/** Navigation de l'application : état de démarrage + actions de session + pile racine. */
export function RootNavigator() {
  return (
    <RootStateProvider>
      <RootStack />
    </RootStateProvider>
  );
}
