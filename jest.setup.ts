/* eslint-disable @typescript-eslint/no-require-imports */

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// Skia: chaque export devient un composant transparent ; les helpers usuels renvoient des valeurs simples.
jest.mock('@shopify/react-native-skia', () => {
  const React = require('react');
  const passthrough = (name: string) => {
    const C = ({ children }: { children?: unknown }) =>
      React.createElement(React.Fragment, null, children);
    C.displayName = name;
    return C;
  };
  const helpers: Record<string, unknown> = {
    vec: (x = 0, y = 0) => ({ x, y }),
    rect: (x: number, y: number, width: number, height: number) => ({ x, y, width, height }),
    Skia: {
      PathBuilder: {
        Make: () => {
          const builder: Record<string, unknown> = new Proxy({}, {
            get: (_t, k) => (k === 'build' || k === 'detach' ? () => ({ __path: true }) : () => builder),
          });
          return builder;
        },
      },
    },
  };
  return new Proxy(helpers, {
    get: (target, key: string) => {
      if (key === '__esModule') return true;
      if (!(key in target)) target[key] = passthrough(key);
      return target[key];
    },
  });
});

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy', Rigid: 'rigid', Soft: 'soft' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-blur', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { BlurView: (props: object) => React.createElement(View, { ...props, testID: 'blur' }) };
});

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { LinearGradient: (props: object) => React.createElement(View, { ...props, testID: 'gradient' }) };
});

jest.mock('expo-secure-store', () => {
  const mem = new Map<string, string>();
  return {
    getItemAsync: jest.fn((k: string) => Promise.resolve(mem.has(k) ? mem.get(k) : null)),
    setItemAsync: jest.fn((k: string, v: string) => { mem.set(k, v); return Promise.resolve(); }),
    deleteItemAsync: jest.fn((k: string) => { mem.delete(k); return Promise.resolve(); }),
    __reset: () => mem.clear(),
  };
});

// Moteur vocal absent en test (011) : services de démonstration ; les services réels se testent avec un faux moteur.
jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    isRecognitionAvailable: () => false,
    supportsOnDeviceRecognition: () => false,
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: false })),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
  },
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(() => Promise.resolve(true)),
  isEnrolledAsync: jest.fn(() => Promise.resolve(true)),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: true })),
}));

jest.mock('expo-audio', () => ({
  requestRecordingPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
  RecordingPresets: { LOW_QUALITY: {}, HIGH_QUALITY: {} },
  useAudioRecorder: () => ({
    isRecording: false,
    uri: 'file:///prise.m4a',
    prepareToRecordAsync: jest.fn(() => Promise.resolve()),
    record: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(() => Promise.resolve()),
    getStatus: () => ({ metering: -60, isRecording: true, durationMillis: 0 }),
  }),
  // Lecteur : position pilotée par play/seekTo/pause, sans horloge réelle.
  useAudioPlayer: () => {
    const React = require('react');
    const [p] = React.useState(() => ({
      currentTime: 0,
      playing: false,
      play: jest.fn(function (this: { playing: boolean }) { this.playing = true; }),
      pause: jest.fn(function (this: { playing: boolean }) { this.playing = false; }),
      seekTo: jest.fn(function (this: { currentTime: number }, s: number) { this.currentTime = s; return Promise.resolve(); }),
      release: jest.fn(),
    }));
    return p;
  },
  useAudioPlayerStatus: (p: { currentTime: number; playing: boolean }) => ({
    currentTime: p.currentTime,
    duration: 0,
    playing: p.playing,
    isLoaded: true,
    didJustFinish: false,
  }),
}));

jest.mock('expo-glass-effect', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    GlassView: (props: object) => React.createElement(View, props),
    GlassContainer: (props: object) => React.createElement(View, props),
    isLiquidGlassAvailable: jest.fn(() => false),
    isGlassEffectAPIAvailable: jest.fn(() => false),
  };
});

jest.mock('react-native-url-polyfill/auto', () => ({}));

// lucide-react-native n'est publié qu'en ESM (.mjs) : icône rendue comme une vue identifiable.
jest.mock('lucide-react-native/icons/lock', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { __esModule: true, default: (props: object) => React.createElement(View, { ...props, testID: 'icon-lock' }) };
});
