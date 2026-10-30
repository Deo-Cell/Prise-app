import type { SharedValue } from 'react-native-reanimated';
import { MockNameRecognizer } from '../src/services/nameRecognizer';

jest.useFakeTimers();

const level = () => ({ value: 0 }) as SharedValue<number>;

describe('MockNameRecognizer', () => {
  it('reconnaît après ≥ 400 ms de parole puis ≥ 700 ms de silence', async () => {
    const lv = level();
    const p = new MockNameRecognizer().listen({ level: lv, signal: new AbortController().signal });
    lv.value = 0.4;
    jest.advanceTimersByTime(500);
    lv.value = 0;
    jest.advanceTimersByTime(750);
    await expect(p).resolves.toEqual({ kind: 'name', firstName: 'Alex' });
  });

  it('résout à 2,6 s de parole continue', async () => {
    const lv = level();
    let result: unknown = null;
    new MockNameRecognizer().listen({ level: lv, signal: new AbortController().signal }).then((r) => (result = r));
    lv.value = 0.5;
    jest.advanceTimersByTime(2500);
    await Promise.resolve();
    expect(result).toBeNull();
    jest.advanceTimersByTime(150);
    await Promise.resolve();
    expect(result).toEqual({ kind: 'name', firstName: 'Alex' });
  });

  it('abandonne après 6 s sans parole', async () => {
    const p = new MockNameRecognizer().listen({ level: level(), signal: new AbortController().signal });
    jest.advanceTimersByTime(6000);
    await expect(p).resolves.toEqual({ kind: 'no-speech' });
  });

  it('s’interrompt sur abort', async () => {
    const ctrl = new AbortController();
    const p = new MockNameRecognizer().listen({ level: level(), signal: ctrl.signal });
    ctrl.abort();
    await expect(p).resolves.toEqual({ kind: 'cancelled' });
  });
});
