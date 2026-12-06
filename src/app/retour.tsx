import { useCallback, useState } from 'react';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { nextTopic, topicOfDay } from '../features/today/topics';
import { routes, useHandoff } from '../navigation/handoff';
import type { RetourParams } from '../navigation/types';
import { RetourScreen } from '../screens/RetourScreen';
import { localDate } from '../services/practice';
import { useServices } from '../services/ServicesProvider';

// Retour : « Reprendre » relance la même prise ; « → » ferme et passe au sujet suivant (sujet du jour) — 008 FR-017.
export default function RetourRoute() {
  const params = useHandoff<RetourParams>();
  const { practice } = useServices();
  const router = useRouter();
  const [prepSeen, setPrepSeen] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      practice.getPrepSeen().then((v) => alive && setPrepSeen(v), () => undefined);
      return () => {
        alive = false;
      };
    }, [practice]),
  );

  if (!params) return <Redirect href={routes.today} />;
  const { prise } = params;

  const onNext = async () => {
    if (!prise.defi) {
      const today = topicOfDay(await practice.getTopic(), localDate());
      await practice.setTopic(nextTopic(today));
    }
    router.back();
  };

  return (
    <RetourScreen
      {...params}
      prepSeen={prepSeen}
      onAgain={() => router.replace(routes.prise(prise))}
      onNext={onNext}
      onHelp={() => router.push(routes.prep(prise))}
      onTranscript={(words) => router.push(routes.transcript(words))}
      onCoach={(coach) => router.push(routes.coach(coach))}
    />
  );
}
