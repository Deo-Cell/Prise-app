import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { demoAnalysis } from '../src/features/prise/analysis';
import { TOPICS } from '../src/features/today/topics';
import { RootRouter } from '../src/navigation/RootRouter';
import type { AnalysisInput } from '../src/services/analyzer';
import { MockAuthService } from '../src/services/auth';
import type { PracticeRepository } from '../src/services/practice';
import { ServicesProvider, type Services } from '../src/services/ServicesProvider';
import { createSyncStatus, SYNC_RETRY_MS } from '../src/services/syncStatus';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { memoryPractice } from '../test-utils/memoryPractice';
import { memoryStore } from '../test-utils/memoryStore';

// 013 FR-015 — Parcours complet et 5 états (contenu, chargement, vide, erreur, hors ligne), suppression du compte.
jest.useFakeTimers();

const session = { method: 'email' as const, email: 'alex@exemple.fr', token: 'jwt', createdAt: '2026-12-06T00:00:00.000Z' };
const profile = { firstName: 'Alex', createdAt: '2026-12-06T00:00:00.000Z' };
const instantName = { listen: async () => ({ kind: 'name' as const, firstName: 'Alex' }) };
const flush = () => act(async () => {});

type Init = Parameters<typeof memoryPractice>[0];

async function mount({
  store: storeInit = {},
  practice: practiceInit = {},
  patch = {},
  extra = {},
}: {
  store?: Parameters<typeof memoryStore>[0];
  practice?: Init;
  patch?: Partial<PracticeRepository>;
  extra?: Partial<Services>;
} = {}) {
  const { store, state } = memoryStore(storeInit);
  const mp = memoryPractice(practiceInit);
  const practice = { ...mp.practice, ...patch };
  const auth = new MockAuthService({ latencyMs: 0 });
  await render(
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } }}>
        <ThemeProvider store={store}>
          <ServicesProvider overrides={{ store, auth, nameRecognizer: instantName, practice, ...extra }}>
            <RootRouter />
          </ServicesProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
  await flush();
  return { store: state, practice: mp.state, auth };
}

async function signedIn(opts: Parameters<typeof mount>[0] = {}) {
  const m = await mount({ ...opts, store: { session, profile, theme: 'dark' } });
  await act(async () => jest.advanceTimersByTime(2700));
  await flush();
  return m;
}

/** Promesse résolue à la demande (chargement lent). */
function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

/** Échoue une fois, puis délègue. */
const failOnce = <A extends unknown[], R>(real: (...a: A) => Promise<R>) => {
  let failed = false;
  return jest.fn((...a: A) => {
    if (failed) return real(...a);
    failed = true;
    return Promise.reject(new Error('réseau'));
  });
};

const alertSpy = () => jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
type AlertButton = { text?: string; style?: string; onPress?: () => unknown };
const pressAlert = async (spy: jest.SpyInstance, label: string) => {
  const buttons = spy.mock.calls.at(-1)?.[2] as AlertButton[];
  await act(async () => {
    await buttons.find((b) => b.text === label)?.onPress?.();
  });
};

describe('E2E — parcours principal (013)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('Seuil → Aujourd’hui → Prise → Terminer → Retour → Atelier → Profil → suppression du compte → Seuil', async () => {
    const { store, practice } = await mount({ practice: { history: [] } });

    // Splash ⇒ Seuil : prénom, e-mail, code
    await fireEvent.press(screen.getByTestId('splash'));
    await flush();
    const onde = screen.getByLabelText('Dire mon prénom');
    await fireEvent.press(onde);
    await fireEvent.press(onde);
    await flush();
    await fireEvent.press(screen.getByLabelText('Utiliser un e-mail'));
    await fireEvent.changeText(screen.getByPlaceholderText('nom@exemple.fr'), 'alex@exemple.fr');
    await fireEvent.press(screen.getByLabelText('Recevoir le code'));
    await flush();
    await fireEvent.changeText(screen.getByTestId('code-input'), '482916');
    await flush();

    // Aujourd'hui : contenu chargé
    expect(screen.getByTestId('today')).toBeTruthy();
    expect(screen.queryByTestId('today-loading')).toBeNull();
    expect(screen.getByText(TOPICS[0])).toBeTruthy();

    // Prise ⇒ Terminer ⇒ Retour
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await flush();
    expect(screen.getByTestId('prise')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(20_000));
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await flush();
    expect(screen.getByTestId('retour')).toBeTruthy();
    expect(screen.getByTestId('score')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Sujet suivant'));
    await flush();

    // Atelier : la prise est dans la Mémoire
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await flush();
    expect(screen.getByTestId('atelier')).toBeTruthy();
    expect(screen.queryByTestId('memory-empty')).toBeNull();
    expect(screen.getByLabelText(new RegExp(TOPICS[0].slice(0, 12)))).toBeTruthy();

    // Profil ⇒ « Supprimer le compte » ⇒ Annuler puis Supprimer
    await fireEvent.press(screen.getByLabelText('Profil'));
    await flush();
    expect(screen.getByTestId('profile')).toBeTruthy();
    const alert = alertSpy();
    await fireEvent.press(screen.getByLabelText('Supprimer le compte'));
    expect(alert).toHaveBeenCalledWith(
      'Supprimer le compte ?',
      'Vos prises et réglages seront effacés. Action irréversible.',
      expect.arrayContaining([expect.objectContaining({ text: 'Supprimer', style: 'destructive' })]),
    );
    await pressAlert(alert, 'Annuler');
    expect(store.session).not.toBeNull();
    expect(practice.resets).toBe(0);

    await fireEvent.press(screen.getByLabelText('Supprimer le compte'));
    await pressAlert(alert, 'Supprimer');
    await flush();
    expect(screen.getByTestId('seuil')).toBeTruthy();
    expect(store.session).toBeNull();
    expect(store.profile).toBeNull();
    expect(practice.resets).toBe(1);
    expect(practice.history).toEqual([]);
  });

  it('suppression impossible (hors ligne) : alerte, rien n’est purgé, reste connecté', async () => {
    const auth = new MockAuthService({ latencyMs: 0, forceOffline: true });
    const { store, practice } = await signedIn({ extra: { auth } });
    await fireEvent.press(screen.getByLabelText('Profil'));
    await flush();
    const alert = alertSpy();
    await fireEvent.press(screen.getByLabelText('Supprimer le compte'));
    await pressAlert(alert, 'Supprimer');
    await flush();
    expect(alert).toHaveBeenLastCalledWith('Suppression impossible', 'Vérifiez votre connexion puis réessayez.');
    expect(store.session).not.toBeNull();
    expect(practice.resets).toBe(0);
    expect(screen.getByTestId('profile')).toBeTruthy();
  });
});

describe('E2E — états (013)', () => {
  it('chargement : squelettes sur Aujourd’hui, aucune valeur par défaut, l’Onde ne lance rien', async () => {
    const settings = deferred<{ durationSec: 60; level: 5 }>();
    await signedIn({ patch: { getSettings: () => settings.promise } });
    expect(screen.getByTestId('today-loading')).toBeTruthy();
    expect(screen.queryByText('2:00')).toBeNull();
    expect(screen.queryByText(TOPICS[0])).toBeNull();
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await flush();
    expect(screen.queryByTestId('prise')).toBeNull();

    await act(async () => settings.resolve({ durationSec: 60, level: 5 }));
    await flush();
    expect(screen.queryByTestId('today-loading')).toBeNull();
    expect(screen.getByText('1:00')).toBeTruthy();
    expect(screen.getByText('5')).toBeTruthy();
  });

  it('chargement : squelettes sur l’Atelier puis contenu', async () => {
    const atelier = deferred<Awaited<ReturnType<PracticeRepository['getAtelier']>>>();
    const { practice } = await signedIn({ patch: { getAtelier: () => atelier.promise } });
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await flush();
    expect(screen.getByTestId('atelier-loading')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Silence, 2 sur 4' })).toBeNull();
    await act(async () => atelier.resolve(practice.atelier));
    await flush();
    expect(screen.queryByTestId('atelier-loading')).toBeNull();
    expect(screen.getByRole('button', { name: 'Silence, 2 sur 4' })).toBeTruthy();
  });

  it('vide : « Aucune prise enregistrée » dans la Mémoire', async () => {
    await signedIn({ practice: { history: [] } });
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await flush();
    expect(screen.getByTestId('memory-empty')).toBeTruthy();
    expect(screen.getByText('Aucune prise enregistrée')).toBeTruthy();
  });

  it('erreur : Aujourd’hui « Chargement impossible » ⇒ « Réessayer » ⇒ contenu', async () => {
    const mp = memoryPractice();
    await signedIn({ patch: { getSettings: failOnce(mp.practice.getSettings) } });
    expect(screen.getByTestId('load-error')).toBeTruthy();
    expect(screen.getByText('Chargement impossible')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Réessayer'));
    await flush();
    expect(screen.queryByTestId('load-error')).toBeNull();
    expect(screen.getByText('2:00')).toBeTruthy();
  });

  it('erreur au démarrage (préférences illisibles) : l’app démarre quand même', async () => {
    await signedIn({ patch: { getPrefs: () => Promise.reject(new Error('x')) } });
    expect(screen.getByTestId('today')).toBeTruthy();
  });

  it('erreur : Atelier puis Profil, chacun avec « Réessayer »', async () => {
    const mp = memoryPractice();
    let prefsDown = false;
    const getPrefs = () => (prefsDown ? Promise.reject(new Error('réseau')) : mp.practice.getPrefs());
    await signedIn({ patch: { getAtelier: failOnce(mp.practice.getAtelier), getPrefs } });
    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await flush();
    expect(screen.getByTestId('load-error')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Réessayer'));
    await flush();
    expect(screen.getByRole('button', { name: 'Silence, 2 sur 4' })).toBeTruthy();

    prefsDown = true;
    await fireEvent.press(screen.getByLabelText('Profil'));
    await flush();
    expect(screen.getByTestId('load-error')).toBeTruthy();
    expect(screen.queryByText('Série')).toBeNull();
    prefsDown = false;
    await fireEvent.press(screen.getByLabelText('Réessayer'));
    await flush();
    expect(screen.getByText('Série')).toBeTruthy();
  });

  it('erreur : fin de Prise « Analyse impossible » ⇒ « Réessayer » ⇒ Retour, une seule prise en Mémoire', async () => {
    const analyze = failOnce(async (i: AnalysisInput) => demoAnalysis(i));
    const mp = memoryPractice({ history: [] });
    const addHistory = jest.fn(mp.practice.addHistory);
    await signedIn({ patch: { ...mp.practice, addHistory }, extra: { analyzer: { analyze } } });
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await flush();
    await act(async () => jest.advanceTimersByTime(10_000));
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await flush();
    expect(screen.getByTestId('prise-error')).toBeTruthy();
    expect(screen.getByText('Analyse impossible')).toBeTruthy();
    expect(addHistory).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Réessayer'));
    await flush();
    expect(screen.getByTestId('retour')).toBeTruthy();
    expect(addHistory).toHaveBeenCalledTimes(1);
  });

  it('erreur : « Fermer » quitte la Prise sans enregistrer', async () => {
    const analyze = jest.fn(() => Promise.reject(new Error('x')));
    await signedIn({ extra: { analyzer: { analyze } } });
    await fireEvent.press(screen.getByLabelText('Démarrer la prise'));
    await flush();
    await fireEvent.press(screen.getByLabelText('Terminer'));
    await flush();
    await fireEvent.press(screen.getByLabelText('Fermer'));
    await flush();
    expect(screen.queryByTestId('prise-error')).toBeNull();
    expect(screen.getByTestId('today')).toBeTruthy();
  });

  it('hors ligne : pastille sur Aujourd’hui et l’Atelier, relance toutes les 20 s, retirée dès que la synchro reprend', async () => {
    const retry = jest.fn(async () => undefined);
    const sync = createSyncStatus(retry);
    await signedIn({ extra: { sync } });
    expect(screen.queryByTestId('offline')).toBeNull();

    await act(async () => sync.report(false));
    expect(screen.getByTestId('offline')).toBeTruthy();
    expect(screen.getByText('Hors ligne')).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(SYNC_RETRY_MS));
    expect(retry).toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('tab', { name: 'Atelier' }));
    await flush();
    expect(screen.getAllByTestId('offline').length).toBeGreaterThan(0);

    await act(async () => sync.report(true));
    expect(screen.queryByTestId('offline')).toBeNull();
  });
});
