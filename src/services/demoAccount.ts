// Compte de démonstration pour la correction (README) : aucun e-mail n'est envoyé, le code fixe ouvre une vraie session
// Supabase (mot de passe du compte = ce code). Public par conception : le compte ne contient que des données fictives
// et la RLS l'isole des autres comptes. La suppression de ce compte est refusée côté serveur (migration protect_demo_account).
export const DEMO_ACCOUNT = { email: 'oliver@exemple.com', code: '156850' } as const;

export const isDemoEmail = (email: string) => email.trim().toLowerCase() === DEMO_ACCOUNT.email;
