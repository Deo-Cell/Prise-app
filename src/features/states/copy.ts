// États non nominaux (013) : textes courts, ≤ 12 mots par écran avec le reste de l'interface.
export const STATE_COPY = {
  loading: 'Chargement',
  loadError: 'Chargement impossible',
  retry: 'Réessayer',
  empty: 'Aucune prise enregistrée',
  offline: 'Hors ligne',
  priseError: 'Analyse impossible',
  close: 'Fermer',
} as const;

// Suppression du compte (013 FR-001/FR-002) : alerte native, texte à la demande.
export const DELETE_COPY = {
  action: 'Supprimer le compte',
  title: 'Supprimer le compte ?',
  message: 'Vos prises et réglages seront effacés. Action irréversible.',
  cancel: 'Annuler',
  confirm: 'Supprimer',
  failedTitle: 'Suppression impossible',
  failedMessage: 'Vérifiez votre connexion puis réessayez.',
} as const;
