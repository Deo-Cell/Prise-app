import { createGroqClient, type GroqClient } from './groq';

export type GroqEnv = { apiKey?: string; baseUrl?: string };
/** Jeton d'accès de la session Supabase (proxy `groq-coach`, 013) ; null sans session. */
export type SessionToken = () => Promise<string | null>;

// Variables lues littéralement pour être inlinées par Expo depuis .env (non versionné) — 012 R8.
export const groqEnv: GroqEnv = {
  apiKey: process.env.EXPO_PUBLIC_GROQ_API_KEY,
  baseUrl: process.env.EXPO_PUBLIC_GROQ_BASE_URL,
};

const PLACEHOLDER = /placeholder|your-|xxx/i;

/** Clé réelle présente (non vide, non placeholder) ? */
export const isGroqConfigured = ({ apiKey }: GroqEnv) => !!apiKey && apiKey.trim().length > 0 && !PLACEHOLDER.test(apiKey);

/** Proxy serveur (013 FR-012) : pas de clé dans le build, seulement l'adresse de l'Edge Function. */
export const isGroqProxy = (env: GroqEnv) =>
  !isGroqConfigured(env) && !!env.baseUrl && /^https:\/\//.test(env.baseUrl.trim()) && !PLACEHOLDER.test(env.baseUrl);

/**
 * Client Groq : clé ⇒ appel direct (recette) ; adresse du proxy + session ⇒ jeton de l'utilisateur (production) ;
 * sinon null (analyse native / démonstration). Sans session au moment de l'appel ⇒ rejet ⇒ repli de l'analyseur.
 */
export function loadGroq(env: GroqEnv = groqEnv, sessionToken?: SessionToken): GroqClient | null {
  if (isGroqConfigured(env)) return createGroqClient({ apiKey: env.apiKey!.trim(), baseUrl: env.baseUrl?.trim() || undefined });
  if (!sessionToken || !isGroqProxy(env)) return null;
  return createGroqClient({
    baseUrl: env.baseUrl!.trim(),
    headers: async () => {
      const token = await sessionToken();
      if (!token) throw new Error('session absente');
      return { Authorization: `Bearer ${token}` };
    },
  });
}
