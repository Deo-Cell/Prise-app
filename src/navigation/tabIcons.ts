import type { NativeBottomTabIcon } from '@react-navigation/bottom-tabs/unstable';
import type { TabParamList } from './types';

// Icônes de la barre système (006) : images modèles teintées par iOS, contour au repos → plein à la sélection.
// Sans icône, UITabBarItem réserve quand même la place de l'image et plaque le libellé en bas de la pastille.
const SOURCES = {
  Today: { idle: require('../../assets/icons/today.png'), focused: require('../../assets/icons/today-selected.png') },
  Atelier: { idle: require('../../assets/icons/atelier.png'), focused: require('../../assets/icons/atelier-selected.png') },
} as const;

export function tabIcon(tab: keyof TabParamList, focused: boolean): NativeBottomTabIcon {
  return { type: 'image', source: focused ? SOURCES[tab].focused : SOURCES[tab].idle, tinted: true };
}
