import { rootScreens } from '../src/navigation/rootScreens';

// Gardes de la pile racine (004 FR-015/FR-016 ; 014 : routes de src/app/).
describe('rootScreens', () => {
  it('boot : aucun écran', () => expect(rootScreens({ phase: 'boot', signedIn: true })).toEqual([]));
  it('splash et verrou : écran seul', () => {
    expect(rootScreens({ phase: 'splash', signedIn: true })).toEqual(['splash']);
    expect(rootScreens({ phase: 'gate', signedIn: true })).toEqual(['gate']);
  });
  it('déconnecté : Seuil seulement, onglets inatteignables', () => {
    expect(rootScreens({ phase: 'ready', signedIn: false })).toEqual(['seuil']);
  });
  it('connecté : onglets, Prise, Analyse impossible, Retour, feuilles, Profil — sans Seuil ni splash', () => {
    const s = rootScreens({ phase: 'ready', signedIn: true });
    expect(s).toEqual(['(tabs)', 'prise', 'prise-error', 'retour', 'prep', 'transcript', 'coach', 'profile']);
    expect(s).not.toContain('seuil');
  });
});
