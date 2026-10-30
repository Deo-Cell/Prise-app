import { MockAuthService, type AuthService } from './auth';

export type SupabaseEnv = { url?: string; anonKey?: string };

// Variables lues littéralement pour être inlinées par Expo depuis .env (non versionné).
export const supabaseEnv: SupabaseEnv = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL,
  anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
};

const PLACEHOLDER = /placeholder|your-project|your-anon-key/i;

/** Identifiants réels présents (non vides, non placeholders de .env.example) ? */
export const isConfigured = ({ url, anonKey }: SupabaseEnv) =>
  !!url && !!anonKey && !PLACEHOLDER.test(url) && !PLACEHOLDER.test(anonKey);

// FR-007 : service réel dès que les identifiants existent, mock sinon (tests, démo).
export const selectAuthService = (env: SupabaseEnv, makeSupabase: () => AuthService): AuthService =>
  isConfigured(env) ? makeSupabase() : new MockAuthService();

export const isSupabaseConfigured = isConfigured(supabaseEnv);
