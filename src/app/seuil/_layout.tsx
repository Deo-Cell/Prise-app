import { Stack } from 'expo-router';
import { useRootState } from '../../navigation/rootState';
import { SeuilControllerProvider } from '../../screens/seuil/useSeuilController';
import { transparent } from '../../theme/theme';
import { useTheme } from '../../theme/ThemeProvider';

// Seuil : écran + feuille système e-mail/code (Q2 : A), état partagé par le contrôleur ; terminé ⇒ onglets.
export default function SeuilLayout() {
  const t = useTheme();
  const { toApp } = useRootState();
  return (
    <SeuilControllerProvider onDone={toApp}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: transparent } }}>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="sheet"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: 'fitToContents',
            sheetCornerRadius: t.radius.sheet,
            sheetGrabberVisible: false,
          }}
        />
      </Stack>
    </SeuilControllerProvider>
  );
}
