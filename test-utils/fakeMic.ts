import type { MicLevel } from '../src/services/mic';

// Micro factice : permission paramétrable, appels observables, URI d'enregistrement fixe.
export function fakeMic(permission: 'granted' | 'denied' = 'granted') {
  const mic = {
    level: { value: 0 } as MicLevel['level'],
    requestPermission: jest.fn(async () => permission),
    start: jest.fn(async () => undefined),
    pause: jest.fn(),
    resume: jest.fn(),
    stop: jest.fn(async () => 'file:///prise.m4a'),
    envelope: jest.fn(() => [{ t: 0, v: 0.5 }]),
  };
  return mic satisfies MicLevel;
}
