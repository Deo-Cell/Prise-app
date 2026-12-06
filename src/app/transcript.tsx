import { Redirect } from 'expo-router';
import type { Word } from '../features/prise/analysis';
import { routes, useHandoff } from '../navigation/handoff';
import { TranscriptSheet } from '../screens/TranscriptSheet';

export default function TranscriptRoute() {
  const params = useHandoff<{ words: Word[] }>();
  if (!params) return <Redirect href={routes.today} />;
  return <TranscriptSheet words={params.words} />;
}
