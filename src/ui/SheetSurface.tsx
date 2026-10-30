import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { useGlassMode } from './glassMode';

// Fond d'une feuille système : rien en natif (Liquid Glass d'iOS), verre épais en recette, aplat si opaque.
export function SheetSurface() {
  const t = useTheme();
  const mode = useGlassMode();
  if (mode === 'native') return null;
  if (mode === 'opaque') return <View testID="sheet-surface" style={[StyleSheet.absoluteFill, { backgroundColor: t.sheet }]} />;
  return <Glass level="thick" radius={0} style={StyleSheet.absoluteFill} />;
}
