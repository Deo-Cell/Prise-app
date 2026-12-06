import { COACH_MODEL, createGroqClient, GROQ_BASE_URL, whisperTokens, WHISPER_MODEL, withTimeout, xhrUpload } from '../src/services/groq';
import { isGroqConfigured, isGroqProxy, loadGroq } from '../src/services/groqConfig';

// FormData de React Native (fichier par uri) : remplacé en test par un enregistreur des champs.
class RecordingForm {
  fields: [string, unknown][] = [];
  append(name: string, value: unknown) {
    this.fields.push([name, value]);
  }
}
const NativeFormData = globalThis.FormData;
beforeAll(() => {
  globalThis.FormData = RecordingForm as unknown as typeof FormData;
});
afterAll(() => {
  globalThis.FormData = NativeFormData;
});
const KEY = 'test-key';

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
const fail = (status: number, body: unknown = {}) => ({ ok: false, status, json: async () => body }) as Response;

function client(res: Response) {
  const fetch = jest.fn(async (..._args: unknown[]) => res);
  const upload = jest.fn(async (..._args: unknown[]) => res);
  return { fetch, upload, groq: createGroqClient({ apiKey: KEY, fetch: fetch as unknown as typeof globalThis.fetch, upload }) };
}

const field = (body: unknown, name: string) => (body as RecordingForm).fields.find(([k]) => k === name)?.[1];

describe('client Groq — Whisper (012 FR-004)', () => {
  it('multipart : fichier, modèle turbo, fr, verbose_json, horodatage par mot, prompt des tics', async () => {
    const { fetch, upload, groq } = client(ok({ text: 'Euh du coup', words: [{ word: 'Euh', start: 0, end: 0.3 }] }));
    const t = await groq.transcribe('file:///prise.m4a');
    expect(fetch).not.toHaveBeenCalled(); // fetch d'Expo : parties { uri } refusées ⇒ envoi XHR
    const [url, init] = upload.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${GROQ_BASE_URL}/audio/transcriptions`);
    expect(init.headers).toEqual({ Authorization: `Bearer ${KEY}` });
    expect(field(init.body, 'file')).toMatchObject({ uri: 'file:///prise.m4a', name: 'prise.m4a', type: 'audio/m4a' });
    expect(field(init.body, 'model')).toBe(WHISPER_MODEL);
    expect(WHISPER_MODEL).toBe('whisper-large-v3-turbo');
    expect(field(init.body, 'language')).toBe('fr');
    expect(field(init.body, 'response_format')).toBe('verbose_json');
    expect(field(init.body, 'timestamp_granularities[]')).toBe('word');
    const prompt = String(field(init.body, 'prompt'));
    for (const tic of ['euh', 'heu', 'en fait', 'du coup', 'genre', 'voilà']) expect(prompt.toLowerCase()).toContain(tic);
    expect(t).toEqual({ text: 'Euh du coup', words: [{ word: 'Euh', start: 0, end: 0.3 }] });
  });

  it('mots mal formés ignorés ; erreur HTTP ⇒ rejet avec le message Groq', async () => {
    const { groq } = client(ok({ text: 'a', words: [{ word: 'a' }, { word: 'b', start: 1, end: 2 }] }));
    expect((await groq.transcribe('file:///p.wav')).words).toEqual([{ word: 'b', start: 1, end: 2 }]);
    await expect(client(fail(401, { error: { message: 'Invalid API Key' } })).groq.transcribe('file:///p.m4a')).rejects.toThrow('Invalid API Key');
    await expect(client(fail(503)).groq.transcribe('file:///p.m4a')).rejects.toThrow('503');
  });

  it('adresse de base configurable (proxy / Edge Function)', async () => {
    const upload = jest.fn(async (..._args: unknown[]) => ok({ text: '', words: [] }));
    await createGroqClient({ apiKey: KEY, baseUrl: 'https://proxy.example/groq/', upload }).transcribe('file:///p.m4a');
    expect((upload.mock.calls[0] as unknown as [string])[0]).toBe('https://proxy.example/groq/audio/transcriptions');
  });
});

describe('client Groq — coach JSON (012 FR-007)', () => {
  it('modèle, json_object, messages ; contenu JSON parsé (blocs ``` tolérés)', async () => {
    const { fetch, groq } = client(ok({ choices: [{ message: { content: '```json\n{"relevance":0.5}\n```' } }] }));
    const out = await groq.chatJson([{ role: 'user', content: 'x' }]);
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${GROQ_BASE_URL}/chat/completions`);
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({ model: COACH_MODEL, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: 'x' }] });
    expect(COACH_MODEL).toBe('openai/gpt-oss-120b');
    expect(body.reasoning_effort).toBe('low');
    expect(out).toEqual({ relevance: 0.5 });
  });

  it('erreur HTTP ou JSON invalide ⇒ rejet', async () => {
    await expect(client(fail(429)).groq.chatJson([])).rejects.toThrow('429');
    await expect(client(ok({ choices: [{ message: { content: 'pas du json' } }] })).groq.chatJson([])).rejects.toThrow();
  });
});

describe('envoi XHR du fichier (React Native)', () => {
  type Fake = { method?: string; url?: string; headers: Record<string, string>; body?: unknown; aborted: boolean; status: number; responseText: string; onload?: () => void; onerror?: () => void };
  let last: Fake;
  const NativeXHR = globalThis.XMLHttpRequest;
  beforeEach(() => {
    globalThis.XMLHttpRequest = class {
      headers: Record<string, string> = {};
      aborted = false;
      status = 0;
      responseText = '';
      onload?: () => void;
      onerror?: () => void;
      method?: string;
      url?: string;
      body?: unknown;
      constructor() {
        last = this as unknown as Fake;
      }
      open(method: string, url: string) {
        this.method = method;
        this.url = url;
      }
      setRequestHeader(k: string, v: string) {
        this.headers[k] = v;
      }
      send(body: unknown) {
        this.body = body;
      }
      abort() {
        this.aborted = true;
      }
    } as unknown as typeof XMLHttpRequest;
  });
  afterAll(() => {
    globalThis.XMLHttpRequest = NativeXHR;
  });

  it('POST, en-têtes, corps FormData ; réponse 200 ⇒ JSON', async () => {
    const body = new FormData();
    const p = xhrUpload('https://api/x', { headers: { Authorization: 'Bearer k' }, body });
    expect(last).toMatchObject({ method: 'POST', url: 'https://api/x', headers: { Authorization: 'Bearer k' }, body });
    last.status = 200;
    last.responseText = '{"text":"ok"}';
    last.onload?.();
    const res = await p;
    expect(res.ok).toBe(true);
    await expect(res.json()).resolves.toEqual({ text: 'ok' });
  });

  it('statut d’erreur ⇒ ok false ; panne réseau ⇒ rejet ; annulation ⇒ abort', async () => {
    const p = xhrUpload('u', { headers: {}, body: new FormData() });
    last.status = 401;
    last.responseText = '{}';
    last.onload?.();
    expect((await p).ok).toBe(false);

    const q = xhrUpload('u', { headers: {}, body: new FormData() });
    last.onerror?.();
    await expect(q).rejects.toThrow('Network request failed');

    const ctrl = new AbortController();
    const r = xhrUpload('u', { headers: {}, body: new FormData(), signal: ctrl.signal });
    ctrl.abort();
    await expect(r).rejects.toThrow('aborted');
    expect(last.aborted).toBe(true);
  });
});

describe('délai', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('rejette au délai et annule le signal, même si la tâche l’ignore', async () => {
    let signal: AbortSignal | undefined;
    const p = withTimeout(8_000, (s) => {
      signal = s;
      return new Promise<string>(() => {});
    });
    jest.advanceTimersByTime(8_000);
    await expect(p).rejects.toThrow('timeout');
    expect(signal?.aborted).toBe(true);
  });

  it('résout avant le délai', async () => {
    await expect(withTimeout(1_000, async () => 'ok')).resolves.toBe('ok');
  });
});

describe('mots Whisper ⇒ jetons', () => {
  it('horodatage par mot conservé, espaces retirés', () => {
    expect(whisperTokens({ text: ' Euh du', words: [{ word: ' Euh', start: 0, end: 0.3 }, { word: ' du', start: 0.4, end: 0.6 }] }, 10)).toEqual([
      { text: 'Euh', start: 0, end: 0.3 },
      { text: 'du', start: 0.4, end: 0.6 },
    ]);
  });

  it('sans horodatage ⇒ répartis sur la durée ; hallucination sur silence ⇒ aucun mot', () => {
    expect(whisperTokens({ text: 'a b', words: [] }, 4).map((t) => t.start)).toEqual([0, 2]);
    expect(whisperTokens({ text: 'Sous-titres réalisés par la communauté d’Amara.org', words: [{ word: 'Sous-titres', start: 0, end: 1 }] }, 10)).toEqual([]);
    expect(whisperTokens({ text: '', words: [] }, 10)).toEqual([]);
  });
});

describe('configuration Groq (012 R8)', () => {
  it('clé vide ou placeholder ⇒ non configuré ⇒ pas de client', () => {
    expect(isGroqConfigured({})).toBe(false);
    expect(isGroqConfigured({ apiKey: '  ' })).toBe(false);
    expect(isGroqConfigured({ apiKey: 'your-groq-key' })).toBe(false);
    expect(loadGroq({ apiKey: '' })).toBeNull();
    expect(loadGroq({})).toBeNull();
  });

  it('clé présente ⇒ client', () => {
    expect(isGroqConfigured({ apiKey: KEY })).toBe(true);
    expect(loadGroq({ apiKey: KEY })).not.toBeNull();
  });

  it('Jest : aucune clé dans l’environnement ⇒ analyse sans Groq', () => {
    expect(process.env.EXPO_PUBLIC_GROQ_API_KEY ?? '').toBe('');
  });
});

describe('mode proxy Edge Function (013 FR-012)', () => {
  const PROXY = 'https://projet.supabase.co/functions/v1/groq-coach';
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('adresse https sans clé ⇒ proxy ; avec clé ou sans adresse https ⇒ non', () => {
    expect(isGroqProxy({ baseUrl: PROXY })).toBe(true);
    expect(isGroqProxy({ apiKey: KEY, baseUrl: PROXY })).toBe(false);
    expect(isGroqProxy({ baseUrl: 'http://projet.local/groq' })).toBe(false);
    expect(isGroqProxy({ baseUrl: 'https://your-project.supabase.co/functions/v1/groq-coach' })).toBe(false);
    expect(isGroqProxy({})).toBe(false);
  });

  it('proxy sans source de session ⇒ pas de client', () => {
    expect(loadGroq({ baseUrl: PROXY })).toBeNull();
  });

  it('coach : jeton de session en Authorization, aucune clé Groq', async () => {
    const f = jest.fn(async (..._args: unknown[]) => ok({ choices: [{ message: { content: '{"a":1}' } }] }));
    globalThis.fetch = f as unknown as typeof fetch;
    const groq = loadGroq({ baseUrl: PROXY }, async () => 'jwt-session');
    expect(await groq!.chatJson([{ role: 'user', content: 'x' }])).toEqual({ a: 1 });
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${PROXY}/chat/completions`);
    expect(init.headers).toEqual({ Authorization: 'Bearer jwt-session', 'Content-Type': 'application/json' });
  });

  it('sans session au moment de l’appel ⇒ rejet (repli de l’analyseur), aucune requête', async () => {
    const f = jest.fn();
    globalThis.fetch = f as unknown as typeof fetch;
    const groq = loadGroq({ baseUrl: PROXY }, async () => null);
    await expect(groq!.chatJson([{ role: 'user', content: 'x' }])).rejects.toThrow('session absente');
    expect(f).not.toHaveBeenCalled();
  });

  it('en-têtes dynamiques aussi pour Whisper', async () => {
    const upload = jest.fn(async (..._args: unknown[]) => ok({ text: '', words: [] }));
    const groq = createGroqClient({ baseUrl: PROXY, headers: async () => ({ Authorization: 'Bearer jwt-2' }), upload });
    await groq.transcribe('file:///p.m4a');
    expect((upload.mock.calls[0] as [string, { headers: Record<string, string> }])[1].headers).toEqual({ Authorization: 'Bearer jwt-2' });
  });
});
