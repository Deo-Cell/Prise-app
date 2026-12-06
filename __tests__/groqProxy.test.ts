/**
 * @jest-environment node
 */
import {
  createGroqProxy,
  MAX_AUDIO_BYTES,
  MAX_JSON_BYTES,
  routeOf,
  supabaseUserVerifier,
} from '../supabase/functions/groq-coach/handler';

// 013 FR-011 : proxy Groq — utilisateur vérifié, clé serveur, entrées validées.
const BASE = 'https://projet.supabase.co/functions/v1/groq-coach';
const USER = 'Bearer user-jwt';
const SERVER_KEY = 'server-side-key';

function setup({ user = true, noKey = false } = {}) {
  const groqKey = noKey ? undefined : SERVER_KEY;
  const upstream = jest.fn(async (_url: string, _init: RequestInit) =>
    new Response(JSON.stringify({ text: 'ok' }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  );
  const verifyUser = jest.fn(async (auth: string) => user && auth === USER);
  const handle = createGroqProxy({ groqKey, verifyUser, fetch: upstream as unknown as typeof fetch });
  return { handle, upstream, verifyUser };
}

const chat = (body: unknown, headers: Record<string, string> = { Authorization: USER }) =>
  new Request(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const audio = (fields: Record<string, string | Blob>, headers: Record<string, string> = { Authorization: USER }) => {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  return new Request(`${BASE}/audio/transcriptions`, { method: 'POST', headers, body: form });
};

const COACH = { model: 'openai/gpt-oss-120b', messages: [{ role: 'user', content: 'x' }] };

describe('Edge Function groq-coach', () => {
  it('routes : suffixes connus seulement', () => {
    expect(routeOf('/functions/v1/groq-coach/audio/transcriptions')).toBe('transcription');
    expect(routeOf('/groq-coach/chat/completions/')).toBe('chat');
    expect(routeOf('/groq-coach/models')).toBeNull();
  });

  it('OPTIONS ⇒ 204 CORS', async () => {
    const res = await setup().handle(new Request(BASE, { method: 'OPTIONS' }));
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
  });

  it('GET ⇒ 405 ; chemin inconnu ⇒ 404', async () => {
    const { handle, upstream } = setup();
    expect((await handle(new Request(`${BASE}/chat/completions`))).status).toBe(405);
    expect((await handle(new Request(`${BASE}/models`, { method: 'POST', headers: { Authorization: USER } }))).status).toBe(404);
    expect(upstream).not.toHaveBeenCalled();
  });

  it.each([
    ['sans Authorization', {}],
    ['jeton invalide', { Authorization: 'Bearer autre' }],
    ['schéma inattendu', { Authorization: 'Basic abc' }],
  ])('%s ⇒ 401 sans contacter Groq', async (_, headers) => {
    const { handle, upstream } = setup();
    const res = await handle(chat(COACH, headers));
    expect(res.status).toBe(401);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('vérification de l’utilisateur en échec ⇒ 401', async () => {
    const upstream = jest.fn();
    const handle = createGroqProxy({ groqKey: SERVER_KEY, verifyUser: () => Promise.reject(new Error('down')), fetch: upstream });
    expect((await handle(chat(COACH))).status).toBe(401);
  });

  it('clé serveur absente ⇒ 500', async () => {
    expect((await setup({ noKey: true }).handle(chat(COACH))).status).toBe(500);
  });

  it('chat : relayé avec la clé serveur, jeton utilisateur jamais transmis', async () => {
    const { handle, upstream } = setup();
    const res = await handle(chat(COACH));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ text: 'ok' });
    const [url, init] = upstream.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(init.headers).toEqual({ Authorization: `Bearer ${SERVER_KEY}`, 'Content-Type': 'application/json' });
    expect(JSON.parse(String(init.body))).toEqual(COACH);
  });

  it.each([
    ['JSON invalide', '{', 400],
    ['modèle non autorisé', { ...COACH, model: 'llama-3.3-70b-versatile' }, 400],
    ['messages absents', { model: COACH.model }, 400],
    ['flux demandé', { ...COACH, stream: true }, 400],
    ['corps trop gros', { ...COACH, pad: 'x'.repeat(MAX_JSON_BYTES) }, 413],
  ])('chat : %s ⇒ %i', async (_, body, status) => {
    const { handle, upstream } = setup();
    expect((await handle(chat(body))).status).toBe(status);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('transcription : fichier et modèle Whisper relayés', async () => {
    const { handle, upstream } = setup();
    const res = await handle(audio({ file: new Blob([new Uint8Array(64)], { type: 'audio/m4a' }), model: 'whisper-large-v3-turbo', language: 'fr' }));
    expect(res.status).toBe(200);
    const [url, init] = upstream.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/audio/transcriptions');
    expect(init.headers).toEqual({ Authorization: `Bearer ${SERVER_KEY}` });
    const sent = init.body as FormData;
    expect(sent.get('model')).toBe('whisper-large-v3-turbo');
    expect(sent.get('language')).toBe('fr');
  });

  it.each([
    ['sans fichier', { model: 'whisper-large-v3-turbo' }, 400],
    ['modèle non autorisé', { file: new Blob([new Uint8Array(8)]), model: 'whisper-1' }, 400],
  ])('transcription : %s ⇒ %i', async (_, fields, status) => {
    const { handle, upstream } = setup();
    expect((await handle(audio(fields as Record<string, string | Blob>))).status).toBe(status);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('transcription : Content-Length > 25 Mo ⇒ 413', async () => {
    const { handle } = setup();
    const req = new Request(`${BASE}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: USER, 'Content-Length': String(MAX_AUDIO_BYTES + 1) },
      body: 'x',
    });
    expect((await handle(req)).status).toBe(413);
  });

  it('Groq injoignable ⇒ 502 ; erreur Groq relayée telle quelle', async () => {
    const down = createGroqProxy({ groqKey: SERVER_KEY, verifyUser: async () => true, fetch: () => Promise.reject(new Error('x')) });
    expect((await down(chat(COACH))).status).toBe(502);
    const limited = createGroqProxy({
      groqKey: SERVER_KEY,
      verifyUser: async () => true,
      fetch: async () => new Response('{"error":{"message":"rate"}}', { status: 429 }),
    });
    expect((await limited(chat(COACH))).status).toBe(429);
  });

  it('supabaseUserVerifier : /auth/v1/user avec jeton et clé anon ; sans utilisateur ⇒ refus', async () => {
    const doFetch = jest.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ id: 'u1' }), { status: 200 }));
    const verify = supabaseUserVerifier('https://projet.supabase.co/', 'anon', doFetch as unknown as typeof fetch);
    expect(await verify(USER)).toBe(true);
    expect(doFetch.mock.calls[0][0]).toBe('https://projet.supabase.co/auth/v1/user');
    expect(doFetch.mock.calls[0][1].headers).toEqual({ Authorization: USER, apikey: 'anon' });
    doFetch.mockResolvedValueOnce(new Response('{}', { status: 401 }));
    expect(await verify(USER)).toBe(false);
    doFetch.mockResolvedValueOnce(new Response('{}', { status: 200 }));
    expect(await verify(USER)).toBe(false);
  });
});
