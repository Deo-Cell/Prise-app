import { Redirect } from 'expo-router';
import type { Coach } from '../features/prise/coach';
import { routes, useHandoff } from '../navigation/handoff';
import { CoachSheet } from '../screens/CoachSheet';

export default function CoachRoute() {
  const params = useHandoff<{ coach: Coach }>();
  if (!params) return <Redirect href={routes.today} />;
  return <CoachSheet coach={params.coach} />;
}
