import { renderRouter } from 'expo-router/testing-library';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../src/navigation/RootStack';
import { ServicesProvider, type Services } from '../src/services/ServicesProvider';
import type { Store } from '../src/services/store';
import { ThemeProvider } from '../src/theme/ThemeProvider';

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

// Application complète (routes réelles de src/app/) avec services de test : seul le `_layout` racine est remplacé (014 R5).
export async function renderApp({ store, overrides }: { store: Store; overrides: Partial<Services> }) {
  function TestLayout() {
    return (
      <GestureHandlerRootView>
        <SafeAreaProvider initialMetrics={METRICS}>
          <ThemeProvider store={store}>
            <ServicesProvider overrides={overrides}>
              <RootNavigator />
            </ServicesProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }
  return renderRouter({ appDir: 'src/app', overrides: { _layout: TestLayout } }, { initialUrl: '/' });
}
