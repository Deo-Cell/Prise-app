import { initialSeuil, seuilMachine, type SeuilEvent, type SeuilState } from '../src/features/seuil/seuilMachine';

const run = (events: SeuilEvent[], from: SeuilState = initialSeuil) => events.reduce(seuilMachine, from);
const hello = run([{ type: 'TIMER_WELCOME' }, { type: 'LISTEN' }, { type: 'NAME', firstName: 'Alex' }]);

describe('seuilMachine', () => {
  it('welcome → ask au timer ou au toucher', () => {
    expect(run([{ type: 'TIMER_WELCOME' }]).step).toBe('ask');
    expect(run([{ type: 'TAP' }]).step).toBe('ask');
  });

  it('ask → listening, puis micro refusé', () => {
    const ask = run([{ type: 'TAP' }]);
    expect(seuilMachine(ask, { type: 'LISTEN' }).step).toBe('listening');
    const denied = seuilMachine(ask, { type: 'MIC_DENIED' });
    expect(denied).toMatchObject({ step: 'ask', micDenied: true });
  });

  it('listening → hello avec le prénom', () => {
    expect(hello).toMatchObject({ step: 'hello', firstName: 'Alex' });
  });

  it('listening → ask sur silence ou mise en arrière-plan', () => {
    const listening = run([{ type: 'TAP' }, { type: 'LISTEN' }]);
    expect(seuilMachine(listening, { type: 'NO_SPEECH' }).step).toBe('ask');
    expect(seuilMachine(listening, { type: 'BACKGROUND' }).step).toBe('ask');
  });

  it('hello → ask sur « Réessayer » : le prénom est redemandé puis corrigé', () => {
    const retry = seuilMachine(hello, { type: 'RETRY_NAME' });
    expect(retry).toMatchObject({ step: 'ask', firstName: null });
    const again = run([{ type: 'LISTEN' }, { type: 'NAME', firstName: 'Anaïs' }], retry);
    expect(again).toMatchObject({ step: 'hello', firstName: 'Anaïs' });
  });

  it('voie biométrique : succès et échec', () => {
    const ok = run([{ type: 'FACE_TAP' }, { type: 'BIO_OK' }], hello);
    expect(ok.step).toBe('biometricOk');
    expect(seuilMachine(ok, { type: 'BIO_DONE' }).step).toBe('done');
    expect(run([{ type: 'FACE_TAP' }, { type: 'BIO_FAIL' }], hello).step).toBe('hello');
  });

  it('biométrie indisponible : Face ID ignoré', () => {
    const noBio = seuilMachine(hello, { type: 'BIO_UNAVAILABLE' });
    expect(noBio.noBiometric).toBe(true);
    expect(seuilMachine(noBio, { type: 'FACE_TAP' }).step).toBe('hello');
  });

  it('voie e-mail : feuille, voile, envoi, hors ligne', () => {
    const email = seuilMachine(hello, { type: 'EMAIL_TAP' });
    expect(email.step).toBe('email');
    expect(seuilMachine(email, { type: 'SCRIM' }).step).toBe('hello');
    expect(seuilMachine(email, { type: 'SEND_OFFLINE' })).toMatchObject({ step: 'email', unavailable: true });
    expect(seuilMachine(email, { type: 'SEND_OK' })).toMatchObject({ step: 'code', code: '' });
  });

  it('code : saisie, erreur, expiration, succès, voile', () => {
    const code = run([{ type: 'EMAIL_TAP' }, { type: 'SEND_OK' }], hello);
    const typed = seuilMachine(code, { type: 'DIGIT', code: '48a2916999' });
    expect(typed.code).toBe('482916');
    const wrong = seuilMachine(typed, { type: 'CODE_WRONG' });
    expect(wrong).toMatchObject({ step: 'code', code: '', shakeKey: typed.shakeKey + 1 });
    expect(seuilMachine(typed, { type: 'CODE_EXPIRED' })).toMatchObject({ step: 'code', expired: true, code: '' });
    expect(seuilMachine(typed, { type: 'CODE_OK' }).step).toBe('done');
    expect(seuilMachine(code, { type: 'SCRIM' }).step).toBe('hello');
  });

  it('ignore les événements hors de leur étape', () => {
    expect(seuilMachine(initialSeuil, { type: 'CODE_OK' })).toBe(initialSeuil);
    expect(seuilMachine(hello, { type: 'NAME', firstName: 'Zoé' })).toBe(hello);
  });
});
