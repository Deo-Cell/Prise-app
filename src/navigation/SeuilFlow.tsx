import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SeuilHome } from '../screens/SeuilScreen';
import { SeuilSheet } from '../screens/seuil/SeuilSheet';
import { SeuilControllerProvider } from '../screens/seuil/useSeuilController';
import { transparent } from '../theme/theme';
import { useTheme } from '../theme/ThemeProvider';
import type { SeuilStackParamList } from './types';

const Stack = createNativeStackNavigator<SeuilStackParamList>();

// Seuil : écran + feuille système e-mail/code (Q2 : A), état partagé par le contrôleur.
export function SeuilFlow({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  return (
    <SeuilControllerProvider onDone={onDone}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: transparent } }}>
        <Stack.Screen name="SeuilHome" component={SeuilHome} />
        <Stack.Screen
          name="SeuilSheet"
          component={SeuilSheet}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: 'fitToContents',
            sheetCornerRadius: t.radius.sheet,
            sheetGrabberVisible: false,
          }}
        />
      </Stack.Navigator>
    </SeuilControllerProvider>
  );
}
