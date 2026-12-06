import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { demoAnalysis } from '../src/features/prise/analysis';
import { TOPICS } from '../src/features/today/topics';
import { RootRouter } from '../src/navigation/RootRouter';
import type { AnalysisInput } from '../src/services/analyzer';
import { MockAuthService } from '../src/services/auth';
import { ServicesProvider, type Services } from '../src/services/ServicesProvider';
import { coachFixture } from '../test-utils/coachFixture';
import { fakeMic } from '../test-utils/fakeMic';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { memoryPractice } from '../test-utils/memoryPractice';
import { memoryStore } from '../test-utils/memoryStore';

jest.useFakeTimers();

const session = { method: 'biometric' as const, token: 'local-x', createdAt: '2026-10-27T00:00:00.000Z' };
const profile = { firstName: 'Alex', createdAt: '2026-10-27T00:00:00.000Z' };

let signOutSpy: jest.SpyInstance;

const instantName = { listen: async () => ({ kind: 'name' as const, firstName: 'Alex' }) };

async function mount(
  init: Parameters<typeof memoryStore>[0] = {},
  practiceInit: Parameters<typeof memoryPractice>[0] = {},
  extra: Partial<Services> = {},
) {
  const { store, state } = memoryStore(init);
  const mp = memoryPractice(practiceInit);
  const auth = new MockAuthService({ latencyMs: 0 });
  signOutSpy = jest.spyOn(auth, 'signOut');
  const overrides = { store, auth, nameRecognizer: instantName, practice: mp.practice, ...extra };
  await render(
    <GestureHandlerRootView>
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
    <ThemeProvider store={store}>
      <ServicesProvider overrides={overrides}>
        <RootRouter />
      </ServicesProvider>
    </ThemeProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
  await act(async () => {});
  return { state, practice: mp.state };
}

describe('RootRouter', () => {
  it('sans session : splash puis Seuil à 2,7 s', async () => {
    await mount();
    expect(screen.getByTestId('splash')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(2700));
    expect(screen.getByTestId('seuil')).toBeTruthy();
  });

  it('un toucher passe le splash immédiatement', async () => {
    await mount();
    await fireEvent.press(screen.getByTestId('splash'));
    await act(async () => {});
    expect(screen.getByTestId('seuil')).toBeTruthy();
  });

  it('avec session et profil : Home directement après le splash', async () => {
    await mount({ session, profile });
    await act(async () => jest.advanceTimersByTime(2700));
    expect(screen.getByTestId('today')).toBeTruthy();
  });

  it('session sans profil : retour au Seuil', async () => {
    await mount({ session });
    await act(async () => jest.advanceTimersByTime(2700));
    expect(screen.getByTestId('seuil')).toBeTruthy();
  });

  it('Seuil terminé par e-mail : session écrite puis Home', async () => {
    const { state } = await mount();
    await fireEvent.press(screen.getByTestId('splash'));
    await act(async () => {});
    const onde = screen.getByLabelText('Dire mon prénom');
    await fireEvent.press(onde); // welcome → ask
    await fireEvent.press(onde); // écoute → « Bonjour, Alex. »
    await act(async () => {});
    expect(screen.getByLabelText('Bonjour, Alex.')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Utiliser un e-mail'));
    await fireEvent.changeText(screen.getByPlaceholderText('nom@exemple.fr'), 'nom@exemple.fr');
    await fireEvent.press(screen.getByLabelText('Recevoir le code'));
    await act(async () => {});
    await fireEvent.changeText(screen.getByTestId('code-input'), '482916');
    await act(async () => {});
    expect(state.session).toMatchObject({ method: 'email', email: 'nom@exemple.fr' });
    expect(state.profile).toMatchObject({ firstName: 'Alex' });
    expect(screen.getByTestId('today')).toBeTruthy();
  });

  describe('prénom par le moteur vocal (011)', () => {
    async function askName(listen: Services['nameRecognizer']['listen']) {
      const mic = fakeMic();
      await mount({}, {}, { mic, nameRecognizer: { capturesAudio: true, listen } });
      await fireEvent.press(screen.getByTestId('splash'));
      await act(async () => {});
      const onde = screen.getByLabelText('Dire mon prénom');
      await fireEvent.press(onde);
      await fireEvent.press(onde);
      await act(async () => {});
      return mic;
    }

    it('le moteur capte le micro : l’enregistreur de l’Onde n’est pas démarré', async () => {
      const mic = await askName(async () => ({ kind: 'name', firstName: 'Déogratias' }));
      expect(mic.start).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Bonjour, Déogratias.')).toBeTruthy();
    });

    it('reconnaissance vocale refusée ⇒ « Autoriser le micro »', async () => {
      await askName(async () => ({ kind: 'denied' }));
      expect(screen.getByText('Autoriser le micro')).toBeTruthy();
    });
  });

  async function signedIn(practiceInit: Parameters<typeof memoryPractice>[0] = {}, extra: Partial<Services> = {}) {
    const m = await mount({ session, profile, theme: 'system' }, practiceInit, extra);
    await act(async () => jest.advanceTimersByTime(2700));
    await act(async () => {});
    return m;
  }

  it('Aujourd’hui : valeurs par défaut 2:00 et 3', async () => {
    await signedIn();
    expect(screen.getByText('2:00')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText(TOPICS[0])).toBeTruthy();
  });

  it('molette Durée : cran suivant persisté', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Durée'));
    await act(async () => {});
    expect(screen.getByText('3:00')).toBeTruthy();
    expect(practice.settings).toEqual({ durationSec: 180, level: 3 });
  });

  it('coach (012) : sujet et niveau transmis à l’analyse ; « Coach » ouvre la feuille', async () => {
    const analyze = jest.fn(async (i: AnalysisInput) => ({ ...demoAnalysis(i), coach: coachFixture() }));
    await signedIn({}, { analyzer: { analyze } });
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await act(async () => {});
    await act(async () => jest.advanceTimersByTime(5_000));
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(analyze).toHaveBeenCalledWith(expect.objectContaining({ topic: TOPICS[0], level: 3 }));
    await fireEvent.press(screen.getByText('Coach'));
    await act(async () => {});
    expect(screen.getByTestId('coach-critique')).toBeTruthy();
  });

  it('↻ change de sujet', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Autre sujet'));
    await act(async () => {});
    expect(screen.getByText(TOPICS[1])).toBeTruthy();
    expect(practice.topic?.index).toBe(1);
  });

  it('l’Onde ouvre la prise ; Terminer ⇒ Retour ; → ⇒ Aujourd’hui, sujet suivant, Mémoire et Sceau (008)', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await act(async () => {});
    expect(screen.getByTestId('prise')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(30_000));
    expect(screen.getByTestId('prise-clock').props.children).toBe('0:30');
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(screen.queryByTestId('prise')).toBeNull();
    expect(screen.getByTestId('retour')).toBeTruthy();
    expect(screen.getByTestId('score')).toBeTruthy();
    expect(practice.history?.[0]).toMatchObject({
      topic: TOPICS[0],
      durationSec: 30,
      tics: 3,
    });
    expect(practice.stats?.doneDates).toContain(practice.history?.[0].date);
    expect(practice.stats?.streakDays).toBe(15);
    expect(practice.stats?.analysedMinutes).toBe(258.5);
    await fireEvent.press(screen.getByLabelText('Sujet suivant'));
    await act(async () => {});
    expect(screen.queryByTestId('retour')).toBeNull();
    expect(screen.getByTestId('today')).toBeTruthy();
    expect(screen.getByText(TOPICS[1])).toBeTruthy();
  });

  it('Retour : « Reprendre » relance la même prise (008)', async () => {
    await signedIn();
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Reprendre'));
    await act(async () => {});
    expect(screen.getByTestId('prise')).toBeTruthy();
    expect(screen.getByTestId('prise-clock').props.children).toBe('0:00');
  });

  it('Retour : « ? » ouvre la feuille Méthode PREP, l’anneau disparaît ensuite (008)', async () => {
    await signedIn();
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(screen.getByTestId('prep-hint')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Méthode PREP'));
    await act(async () => {});
    expect(screen.getByTestId('prep-sheet')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Essayer · 60 s'));
    await act(async () => {});
    expect(screen.getByTestId('prise')).toBeTruthy();
    expect(screen.getByText('PREP en 60 secondes')).toBeTruthy();
  });

  it('Dock : présent sur les onglets, absent sur splash, Seuil et prise', async () => {
    await mount();
    expect(screen.queryByRole('tab')).toBeNull(); // splash
    await act(async () => jest.advanceTimersByTime(2700));
    expect(screen.getByTestId('seuil')).toBeTruthy();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('Dock : navigation Aujourd’hui ⇄ Atelier et masquage pendant la prise', async () => {
    await signedIn();
    expect(screen.getByRole('tab', { name: 'Atelier' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await act(async () => {});
    expect(screen.getByRole('tab', { name: 'Atelier' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByTestId('atelier')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Aujourd’hui' }).props.accessibilityState).toMatchObject({ selected: false });
    await fireEvent.press(screen.getByRole('tab', { name: 'Aujourd’hui' }));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await act(async () => {});
    expect(screen.getByTestId('dock', { includeHiddenElements: true }).props.pointerEvents).toBe('none');
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Sujet suivant'));
    await act(async () => {});
    // Retour de Prise : même onglet, Dock de nouveau actif.
    expect(screen.getByRole('tab', { name: 'Aujourd’hui' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByTestId('dock').props.pointerEvents).toBe('box-none');
  });

  it('Atelier : défi en cours → prise → Terminer → Retour → ⇒ défi coché, suivant en cours (007/008)', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await act(async () => {});
    expect(screen.getByTestId('atelier')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Pause avant la chute, en cours, 90 secondes' }));
    await act(async () => {});
    expect(screen.getByTestId('prise')).toBeTruthy();
    expect(screen.getByText('Pause avant la chute')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await act(async () => {});
    expect(screen.getByTestId('retour')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Sujet suivant'));
    await act(async () => {});
    expect(practice.atelier.done.silence).toBe(3);
    expect(screen.getByRole('button', { name: 'Pause avant la chute, fait, 90 secondes' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Le silence qui conclut, en cours, 90 secondes' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Silence, 3 sur 4' })).toBeTruthy();
  });

  it('Atelier : station choisie persistée', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await act(async () => {});
    await fireEvent.press(screen.getByRole('button', { name: 'Structure, 1 sur 4' }));
    await act(async () => {});
    expect(practice.atelier.selected).toBe('structure');
    expect(screen.getByRole('button', { name: 'PREP en 60 secondes, en cours, 60 secondes' })).toBeTruthy();
  });

  it('Sceau : initiale du prénom, annoncé « Profil » (005)', async () => {
    await signedIn();
    expect(screen.getByTestId('seal-initial', { includeHiddenElements: true }).props.children).toBe('A');
    expect(screen.getByRole('button', { name: 'Profil' })).toBeTruthy();
  });

  it('Sceau : feuille Profil avec prénom et statistiques démo', async () => {
    await signedIn();
    await fireEvent.press(screen.getByLabelText('Profil'));
    await act(async () => {});
    expect(screen.getByTestId('profile')).toBeTruthy();
    expect(screen.getByText('Alex')).toBeTruthy();
    expect(screen.getByText('14\u00a0j')).toBeTruthy();
    expect(screen.getByText('4\u00a0h\u00a018')).toBeTruthy();
    expect(screen.getByText('\u221262\u00a0%')).toBeTruthy();
    expect(screen.getByText('Série')).toBeTruthy();
    expect(screen.getByText('Tics')).toBeTruthy();
  });

  it('Thème : Système → Sombre → Clair → Système, persisté', async () => {
    const { state } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Profil'));
    await act(async () => {});
    expect(screen.getByText('Système')).toBeTruthy();
    for (const [mode, label] of [['dark', 'Sombre'], ['light', 'Clair'], ['system', 'Système']] as const) {
      await fireEvent.press(screen.getByLabelText('Thème'));
      await act(async () => {});
      expect(state.theme).toBe(mode);
      expect(screen.getByText(label)).toBeTruthy();
    }
  });

  it('Coach haptique : préférence persistée', async () => {
    const { practice } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Profil'));
    await act(async () => {});
    await fireEvent.press(screen.getByRole('switch', { name: 'Coach haptique' }));
    await act(async () => {});
    expect(practice.prefs.hapticCoach).toBe(false);
  });

  it('Se déconnecter : session effacée, retour au Seuil', async () => {
    const { state } = await signedIn();
    await fireEvent.press(screen.getByLabelText('Profil'));
    await act(async () => {});
    await fireEvent.press(screen.getByLabelText('Se déconnecter'));
    await act(async () => {});
    expect(state.session).toBeNull();
    expect(state.profile).toMatchObject({ firstName: 'Alex' });
    expect(signOutSpy).toHaveBeenCalled();
    expect(screen.getByTestId('seuil')).toBeTruthy();
  });

  describe('verrou Face ID à l’ouverture', () => {
    const auth = LocalAuthentication.authenticateAsync as jest.Mock;
    afterEach(() => auth.mockReset().mockImplementation(() => Promise.resolve({ success: true })));

    it('succès ⇒ Aujourd’hui', async () => {
      auth.mockResolvedValueOnce({ success: true });
      await signedIn({ prefs: { faceIdLock: true, hapticCoach: true } });
      expect(auth).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('today')).toBeTruthy();
    });

    it('annulation ⇒ Seuil', async () => {
      auth.mockResolvedValueOnce({ success: false, error: 'user_cancel' });
      await signedIn({ prefs: { faceIdLock: true, hapticCoach: true } });
      expect(screen.getByTestId('seuil')).toBeTruthy();
    });

    it('préférence désactivée ⇒ pas de Face ID', async () => {
      auth.mockClear();
      await signedIn();
      expect(auth).not.toHaveBeenCalled();
    });
  });
});
