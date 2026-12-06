import { DarkTheme, DefaultTheme } from 'expo-router';
import type { Theme as NavTheme } from 'expo-router/react-navigation';
import { font, type Theme } from '../theme/theme';

// Thème React Navigation dérivé des tokens : fond bg (aucun flash entre transitions), polices Outfit.
export function navigationTheme(t: Theme): NavTheme {
  const base = t.scheme === 'dark' ? DarkTheme : DefaultTheme;
  return {
    dark: t.scheme === 'dark',
    colors: {
      primary: t.magenta,
      background: t.bg,
      card: t.sheet,
      text: t.ink,
      border: t.border,
      notification: t.magenta,
    },
    fonts: {
      regular: { ...base.fonts.regular, fontFamily: font.regular },
      medium: { ...base.fonts.medium, fontFamily: font.medium },
      bold: { ...base.fonts.bold, fontFamily: font.medium },
      heavy: { ...base.fonts.heavy, fontFamily: font.medium },
    },
  };
}
