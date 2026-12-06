import { useRootState } from '../navigation/rootState';
import { SplashScreen } from '../screens/SplashScreen';

export default function SplashRoute() {
  const { afterSplash } = useRootState();
  return <SplashScreen onDone={afterSplash} />;
}
