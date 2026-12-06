import { AppProviders } from '../navigation/AppProviders';
import { RootNavigator } from '../navigation/RootStack';
import { DesignPreview } from '../screens/DesignPreview';

const DESIGN_PREVIEW = process.env.EXPO_PUBLIC_DESIGN_PREVIEW === '1';

// Racine Expo Router (014) : polices, splash natif, gestes, zones sûres, thème, services, puis pile gardée.
export default function RootLayout() {
  return <AppProviders>{DESIGN_PREVIEW ? <DesignPreview /> : <RootNavigator />}</AppProviders>;
}
