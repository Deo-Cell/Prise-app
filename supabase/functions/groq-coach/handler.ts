// Proxy Groq (013 FR-011) : la clé GROQ_API_KEY reste sur le serveur ; l'app n'envoie que le jeton de session.
// Gestionnaire pur (Request ⇒ Response, API Web standard) : exécuté par Deno (index.ts), testé par Jest.

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
/** Modèles autorisés : mêmes constantes que src/services/groq.ts. */
export const ALLOWED_MODELS = {
  transcription: ['whisper-large-v3-turbo'],
  chat: ['openai/gpt-oss-120b'],
} as const;
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // limite Groq (offre gratuite)
export const MAX_JSON_BYTES = 200 * 1024;

type Route = keyof typeof ALLOWED_MODELS;
const UPSTREAM: Record<Route, string> = { transcription: 'audio/transcriptions', chat: 'chat/completions' };

export type ProxyDeps = {
  groqKey: string | undefined;
  /** Vérifie l'en-tête `Authorization` de l'utilisateur (jeton de session Supabase). */
  verifyUser: (authorization: string) => Promise<boolean>;
  fetch?: typeof fetch;
  groqBaseUrl?: string;
};

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const fail = (status: number, message: string) =>
  new Response(JSON.stringify({ error: { message } }), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });

/** `/functions/v1/groq-coach/chat/completions` ⇒ 'chat' ; chemin inconnu ⇒ null. */
export function routeOf(pathname: string): Route | null {
  const path = pathname.replace(/\/+$/, '');
  if (path.endsWith('/audio/transcriptions')) return 'transcription';
  if (path.endsWith('/chat/completions')) return 'chat';
  return null;
}

const isAllowed = (route: Route, model: unknown) => (ALLOWED_MODELS[route] as readonly string[]).includes(String(model));

async function chatBody(req: Request): Promise<BodyInit | Response> {
  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_JSON_BYTES) return fail(413, 'payload too large');
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return fail(400, 'invalid json');
  }
  const p = payload as { model?: unknown; messages?: unknown; stream?: unknown } | null;
  if (!p || typeof p !== 'object' || !isAllowed('chat', p.model) || !Array.isArray(p.messages) || p.stream === true) {
    return fail(400, 'invalid request');
  }
  return JSON.stringify(p);
}

async function transcriptionBody(req: Request): Promise<BodyInit | Response> {
  // FormData Web (Deno / Node) ; les types globaux de React Native masquent `get`, d'où l'interface minimale.
  let form: { get(name: string): unknown };
  try {
    form = (await req.formData()) as unknown as { get(name: string): unknown };
  } catch {
    return fail(400, 'invalid form');
  }
  const file = form.get('file');
  if (!(file instanceof Blob) || file.size === 0) return fail(400, 'file required');
  if (file.size > MAX_AUDIO_BYTES) return fail(413, 'payload too large');
  if (!isAllowed('transcription', form.get('model'))) return fail(400, 'invalid request');
  return form as unknown as BodyInit;
}

export function createGroqProxy({ groqKey, verifyUser, fetch: doFetch = fetch, groqBaseUrl = GROQ_BASE_URL }: ProxyDeps) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    if (req.method !== 'POST') return fail(405, 'method not allowed');
    const route = routeOf(new URL(req.url).pathname);
    if (!route) return fail(404, 'not found');

    const authorization = req.headers.get('Authorization') ?? '';
    const authorized = /^Bearer\s+\S+$/i.test(authorization) && (await verifyUser(authorization).catch(() => false));
    if (!authorized) return fail(401, 'unauthorized');
    if (!groqKey) return fail(500, 'server misconfigured');

    const limit = route === 'chat' ? MAX_JSON_BYTES : MAX_AUDIO_BYTES;
    if (Number(req.headers.get('Content-Length') ?? 0) > limit) return fail(413, 'payload too large');

    const body = route === 'chat' ? await chatBody(req) : await transcriptionBody(req);
    if (body instanceof Response) return body;

    const headers: Record<string, string> = { Authorization: `Bearer ${groqKey}` };
    if (route === 'chat') headers['Content-Type'] = 'application/json';
    let upstream: Response;
    try {
      upstream = await doFetch(`${groqBaseUrl}/${UPSTREAM[route]}`, { method: 'POST', headers, body });
    } catch {
      return fail(502, 'upstream unavailable');
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...CORS_HEADERS, 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
    });
  };
}

/** Utilisateur Supabase valide ? (`GET /auth/v1/user` ; la clé anon seule n'a pas d'utilisateur ⇒ refus). */
export function supabaseUserVerifier(supabaseUrl: string, anonKey: string, doFetch: typeof fetch = fetch) {
  return async (authorization: string) => {
    const res = await doFetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: anonKey },
    });
    if (!res.ok) return false;
    const user = (await res.json().catch(() => null)) as { id?: unknown } | null;
    return typeof user?.id === 'string' && user.id.length > 0;
  };
}
