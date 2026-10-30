import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as NativeSplash from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Outfit_300Light } from '@expo-google-fonts/outfit/300Light';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { DesignPreview } from './src/screens/DesignPreview';
import { RootRouter } from './src/navigation/RootRouter';
import { ServicesProvider } from './src/services/ServicesProvider';

const DESIGN_PREVIEW = process.env.EXPO_PUBLIC_DESIGN_PREVIEW === '1';

NativeSplash.preventAutoHideAsync().catch(() => undefined);

function Root() {
  const t = useTheme();
  return (
    <>
      <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
      {DESIGN_PREVIEW ? (
        <DesignPreview />
      ) : (
        <ServicesProvider>
          <RootRouter />
        </ServicesProvider>
      )}
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ Outfit_300Light, Outfit_400Regular, Outfit_500Medium });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) NativeSplash.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
