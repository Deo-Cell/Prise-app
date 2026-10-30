import * as Haptics from 'expo-haptics';

// Grammaire haptique — DESIGN.md §4. Les erreurs (simulateur) sont ignorées.
const safe = (p: Promise<void>) => p.catch(() => undefined);

export const haptic = {
  tap: () => safe(Haptics.selectionAsync()), // Effleurement
  notch: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)), // Cran
  impact: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)), // Impact
  success: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)), // Succès
};
