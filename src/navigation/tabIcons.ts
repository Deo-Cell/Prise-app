import type { ImageSourcePropType } from 'react-native';
import type { TabParamList } from './types';

// Icônes de la barre système (006) : images modèles teintées par iOS, contour au repos → plein à la sélection.
// Sans icône, UITabBarItem réserve quand même la place de l'image et plaque le libellé en bas de la pastille.
export const TAB_ICONS: Record<keyof TabParamList, { default: ImageSourcePropType; selected: ImageSourcePropType }> = {
  index: { default: require('../../assets/icons/today.png'), selected: require('../../assets/icons/today-selected.png') },
  atelier: { default: require('../../assets/icons/atelier.png'), selected: require('../../assets/icons/atelier-selected.png') },
};
