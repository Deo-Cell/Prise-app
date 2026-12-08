// Textes exacts du Seuil — contracts/screens.md. Espace insécable avant « ? ».
export const SEUIL_COPY = {
  brand: 'prise',
  welcome: 'Bienvenue sur Prise',
  ask: 'Quel est votre prénom ?',
  askCaption: 'Touchez, puis parlez',
  micDenied: 'Autoriser le micro',
  listening: 'J’écoute…',
  hello: (firstName: string) => `Bonjour, ${firstName}.`,
  faceId: 'Continuer avec Face ID',
  useEmail: 'Utiliser un e-mail',
  retry: 'Réessayer',
  faceLabel: 'Face ID',
  emailTitle: 'Votre e-mail',
  emailPlaceholder: 'nom@exemple.fr',
  sendCode: 'Recevoir le code',
  codeTitle: 'Code envoyé',
  resend: 'Renvoyer',
  ondeA11y: 'Dire mon prénom',
} as const;

export type CopyContext = {
  step: 'welcome' | 'ask' | 'listening' | 'hello' | 'biometric' | 'biometricOk' | 'email' | 'code';
  firstName?: string | null;
  micDenied?: boolean;
  noBiometric?: boolean;
  canResend?: boolean;
};

export function titleFor({ step, firstName }: CopyContext) {
  if (step === 'welcome') return SEUIL_COPY.welcome;
  if (step === 'ask' || step === 'listening') return SEUIL_COPY.ask;
  return SEUIL_COPY.hello(firstName ?? '');
}

export function captionFor({ step, micDenied }: CopyContext) {
  if (step === 'listening') return SEUIL_COPY.listening;
  if (step === 'ask') return micDenied ? SEUIL_COPY.micDenied : SEUIL_COPY.askCaption;
  return null;
}

/** Textes visibles simultanément pour une étape (la zone d'actions est masquée sous panneau et feuille). */
export function visibleWords(ctx: CopyContext): string[] {
  const out: string[] = [SEUIL_COPY.brand, titleFor(ctx)];
  const caption = captionFor(ctx);
  if (caption) out.push(caption);
  switch (ctx.step) {
    case 'hello':
      out.push(SEUIL_COPY.retry, ...(ctx.noBiometric ? [SEUIL_COPY.useEmail] : [SEUIL_COPY.faceId, SEUIL_COPY.useEmail]));
      break;
    case 'biometric':
    case 'biometricOk':
      out.push(SEUIL_COPY.faceLabel);
      break;
    case 'email':
      out.push(SEUIL_COPY.emailTitle, SEUIL_COPY.emailPlaceholder, SEUIL_COPY.sendCode);
      break;
    case 'code':
      out.push(SEUIL_COPY.codeTitle);
      if (ctx.canResend) out.push(SEUIL_COPY.resend);
      break;
  }
  return out;
}

export const countWords = (texts: string[]) =>
  texts
    .join(' ')
    .split(/[\s ]+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
