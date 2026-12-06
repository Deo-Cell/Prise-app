import { useRootState } from '../navigation/rootState';
import { FaceIdGate } from '../screens/FaceIdGate';

export default function GateRoute() {
  const { afterGate } = useRootState();
  return <FaceIdGate onDone={afterGate} />;
}
