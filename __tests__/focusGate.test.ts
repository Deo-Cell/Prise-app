import { createFocusGate } from '../src/features/input/focusGate';

describe('createFocusGate', () => {
  it('attend que le champ soit prêt', () => {
    const g = createFocusGate();
    expect(g.shouldFocus({ ready: false, focused: false })).toBe(false);
    expect(g.shouldFocus({ ready: true, focused: false })).toBe(true);
  });

  it('une seule demande par apparition', () => {
    const g = createFocusGate();
    expect(g.shouldFocus({ ready: true, focused: false })).toBe(true);
    expect(g.shouldFocus({ ready: true, focused: false })).toBe(false);
  });

  it('ignore un champ déjà focalisé', () => {
    const g = createFocusGate();
    expect(g.shouldFocus({ ready: true, focused: true })).toBe(false);
    expect(g.shouldFocus({ ready: true, focused: false })).toBe(true);
  });

  it('reset : nouvelle apparition, nouvelle demande', () => {
    const g = createFocusGate();
    g.shouldFocus({ ready: true, focused: false });
    g.reset();
    expect(g.shouldFocus({ ready: true, focused: false })).toBe(true);
  });
});
