// Edge Function Supabase « groq-coach » (013) — point d'entrée Deno, exclu de tsc (voir tsconfig.json).
// Déploiement : supabase secrets set GROQ_API_KEY=… && supabase functions deploy groq-coach
// SUPABASE_URL et SUPABASE_ANON_KEY sont fournies par la plateforme.
import { createGroqProxy, supabaseUserVerifier } from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

Deno.serve(
  createGroqProxy({
    groqKey: Deno.env.get('GROQ_API_KEY'),
    verifyUser: supabaseUserVerifier(supabaseUrl, anonKey),
  }),
);
