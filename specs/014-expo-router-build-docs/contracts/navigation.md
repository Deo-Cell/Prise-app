# Contracts — 014

- `useSessionActions()` : `{ signOut, deleteAccount, startPrise }` (inchangé).
- `useRootState()` : `{ phase, signedIn, afterSplash, afterGate, toApp }`.
- `handoff<T>(v): string` ; `useHandoff<T>(): T | null`.
- `routes` : `prise(p)`, `retour(r)`, `priseError(s)`, `prep(p)`, `transcript(w)`, `coach(c)`, `profile()` ⇒ `Href`.
- `finishPrise(services, state): Promise<'retour' | 'error'>`.
