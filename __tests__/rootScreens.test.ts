import { rootScreens } from '../src/navigation/rootScreens';

describe('rootScreens', () => {
  it('boot : aucun écran', () => expect(rootScreens({ phase: 'boot', signedIn: true })).toEqual([]));
  it('splash et verrou : écran seul', () => {
    expect(rootScreens({ phase: 'splash', signedIn: true })).toEqual(['Splash']);
    expect(rootScreens({ phase: 'gate', signedIn: true })).toEqual(['Gate']);
  });
  it('déconnecté : Seuil seulement, onglets inatteignables', () => {
    expect(rootScreens({ phase: 'ready', signedIn: false })).toEqual(['Seuil']);
  });
  it('connecté : onglets, Prise, Retour, feuilles, Profil — sans Seuil ni Splash', () => {
    const s = rootScreens({ phase: 'ready', signedIn: true });
    expect(s).toEqual(['Tabs', 'Prise', 'Retour', 'Prep', 'Transcript', 'Profile']);
    expect(s).not.toContain('Seuil');
  });
});
