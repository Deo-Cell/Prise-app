import { createGroqClient, type GroqClient } from './groq';

export type GroqEnv = { apiKey?: string; baseUrl?: string };

// Variables lues littéralement pour être inlinées par Expo depuis .env (non versionné) — 012 R8.
export const groqEnv: GroqEnv = {
  apiKey: process.env.EXPO_PUBLIC_GROQ_API_KEY,
  baseUrl: process.env.EXPO_PUBLIC_GROQ_BASE_URL,
};

const PLACEHOLDER = /placeholder|your-|xxx/i;

/** Clé réelle présente (non vide, non placeholder) ? */
export const isGroqConfigured = ({ apiKey }: GroqEnv) => !!apiKey && apiKey.trim().length > 0 && !PLACEHOLDER.test(apiKey);

/** Client Groq si configuré, sinon null (analyse native / démonstration). */
export const loadGroq = (env: GroqEnv = groqEnv): GroqClient | null =>
  isGroqConfigured(env) ? createGroqClient({ apiKey: env.apiKey!.trim(), baseUrl: env.baseUrl?.trim() || undefined }) : null;
