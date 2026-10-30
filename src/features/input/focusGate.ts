// Porte de focus : une seule demande par apparition, quand le champ est posé et pas déjà focalisé (004 FR-001, FR-003).
export function createFocusGate() {
  let requested = false;
  return {
    shouldFocus({ ready, focused }: { ready: boolean; focused: boolean }) {
      if (!ready || requested || focused) return false;
      requested = true;
      return true;
    },
    reset() {
      requested = false;
    },
  };
}
