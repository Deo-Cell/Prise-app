// Diagnostic de l'analyse en développement (log Metro) ; muet en test et en production.
export function devLog(...args: unknown[]) {
  if (typeof __DEV__ !== 'undefined' && __DEV__ && process.env.NODE_ENV !== 'test') console.log('[analyse]', ...args);
}
