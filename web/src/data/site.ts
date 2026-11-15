export interface NavLink {
  label: string;
  href: string;
}

export interface FeatureItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface UseCaseItem {
  persona: string;
  tag: string;
  situation: string;
  howItHelps: string;
  outcome: string;
}

export interface StepItem {
  angle: 0 | 30 | 60 | 90;
  step: string;
  statusLabel: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE = {
  name: 'Carnet Immo',
  tagline: "L'assistant IA d'aide à la décision immobilière",
  description:
    "Carnet Immo accompagne votre achat immobilier de la visite à l'offre : visites guidées hors-ligne, audit IA des PV d'AG et DPE, comparateur avec prix réels DVF et négociation chiffrée.",
  url: 'https://mobile.carnet-immo.alexandre-em.fr',
  email: 'contact@carnet-immo.fr',
  privacyEmail: 'privacy@carnet-immo.fr',
  locale: 'fr_FR',
  language: 'fr',
  appStoreUrl: 'https://apps.apple.com/fr/app/carnet-immo',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.carnetimmo.app',
  lastLegalUpdate: '15 novembre 2026',
  lastLegalUpdateIso: '2026-11-15',
} as const;

export const NAV_LINKS: NavLink[] = [
  { label: 'Pourquoi Carnet Immo', href: '/#pourquoi' },
  { label: 'Fonctionnalités', href: '/#fonctionnalites' },
  { label: "Cas d'usage", href: '/#cas-usage' },
  { label: 'Tarifs', href: '/#tarifs' },
  { label: 'FAQ', href: '/#faq' },
];

export const LEGAL_LINKS: NavLink[] = [
  { label: 'Politique de confidentialité', href: '/confidentialite/' },
  { label: "Conditions d'utilisation", href: '/cgu/' },
  { label: 'Supprimer mes données', href: '/supprimer-mes-donnees/' },
];

export const PROBLEMS = [
  {
    title: 'Des informations éparpillées partout',
    detail:
      'Photos dans la galerie, notes dans un bloc-notes, PDF de diagnostics par e-mail : après 4 visites, impossible de se souvenir quel appartement avait des fenêtres double vitrage ou un dégât des eaux.',
  },
  {
    title: "Des PV d'AG de 80 pages illisibles",
    detail:
      'Les procès-verbaux de copropriété cachent souvent des travaux votés, des impayés ou des procédures en cours. Sans outil, on survole et on découvre la facture après le compromis.',
  },
  {
    title: 'Négocier au feeling coûte cher',
    detail:
      'Demander -10 % sans preuves chiffrées braque le vendeur. Pour négocier efficacement, il faut des faits sourcés : écart au prix réel du quartier (DVF) et coût des travaux détectés.',
  },
];

export const STEPS: StepItem[] = [
  {
    angle: 0,
    step: 'Étape 01',
    statusLabel: 'À visiter · 0°',
    title: 'Ajoutez le bien en 15 secondes',
    description:
      'Adresse, prix affiché, surface et type (appartement ou maison). La checklist de documents et les questions de visite s’adaptent automatiquement.',
  },
  {
    angle: 30,
    step: 'Étape 02',
    statusLabel: 'Visité · 30°',
    title: 'Visitez hors-ligne, à une main',
    description:
      'Prenez des photos classées par pièce, dictez vos notes, cochez les points forts et faibles même au sous-sol sans réseau. Synchronisation automatique dès le retour du signal.',
  },
  {
    angle: 60,
    step: 'Étape 03',
    statusLabel: 'Négociation · 60°',
    title: "L'IA audite dossier & marché DVF",
    description:
      "Importez vos PDF (PV d'AG, DPE, taxe foncière) ou lancez l'analyse avec vos seules photos. L'IA extrait charges réelles, travaux votés et calcule votre fourchette d'offre.",
  },
  {
    angle: 90,
    step: 'Étape 04',
    statusLabel: 'Offre · 90°',
    title: 'Comparez et envoyez votre offre',
    description:
      'Comparez vos biens sur des critères homogènes calibrés sur les ventes notariées de la rue (DVF), puis copiez votre lettre d’offre chiffrée et suivez le délai SRU.',
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'visite',
    badge: 'Terrain · Hors-ligne',
    title: 'Mode visite guidée 100 % offline-first',
    description:
      'Conçu pour être utilisé sur place à une main. Vos photos, notes vocales et tags positifs/négatifs restent accessibles même dans une cave ou un immeuble sans 4G.',
    highlights: [
      'Checklist adaptée Appartement vs Maison individuelle',
      'Photos étiquetées par pièce + pense-bête des questions à poser',
      'Zéro blocage : avancez même si vous n’avez aucun PDF',
    ],
  },
  {
    id: 'ia',
    badge: 'Moteur IA · Gemini Flash',
    title: "Audit intelligent des PV d'AG, DPE et photos",
    description:
      "Déposez vos PDF (jusqu'à plusieurs dizaines de pages) : l'IA repère les travaux votés, litiges, impayés de copropriété et anomalies visuelles, en citant chaque page source.",
    highlights: [
      'Dégradation gracieuse : fonctionne avec 0, 1 ou tous les documents',
      'Traçabilité complète : numéro de page du PV d’AG ou photo citée',
      'Confidentialité : vos documents ne servent jamais à entraîner l’IA',
    ],
  },
  {
    id: 'comparateur',
    badge: 'Open Data · DVF Etalab',
    title: 'Comparateur objectif calibré sur les ventes réelles',
    description:
      'Fini les moyennes approximatives. Carnet Immo interroge les transactions notariées réelles (DVF) des 36 derniers mois dans votre rue pour situer le prix au m².',
    highlights: [
      'Mètre ruban visuel du prix demandé face au marché local',
      'Coût réel mensuel : crédit, charges de copro, taxe foncière et travaux',
      'Classement de vos biens favoris par score pondéré',
    ],
  },
  {
    id: 'negociation',
    badge: 'Stratégie · 3 seuils',
    title: "Argumentaire de négociation et lettre d'offre",
    description:
      'Obtenez une stratégie chiffrée à 3 seuils — Prix d’attaque, Prix cible « La Bonne Affaire » et Seuil plafond « Walk-Away » — avec un modèle d’e-mail prêt à envoyer.',
    highlights: [
      'Décomposition mathématique ligne par ligne de votre offre',
      'Arguments sourcés sur les défauts et travaux identifiés',
      'Suivi du statut des offres et des échéances du compromis',
    ],
  },
];

export const USE_CASES: UseCaseItem[] = [
  {
    persona: 'Primo-accédant (Résidence principale)',
    tag: 'Sérénité',
    situation:
      "Vous achetez votre premier appartement et craignez de passer à côté d'un ravalement voté, d'une chaudière collective vétuste ou d'un DPE F caché.",
    howItHelps:
      "Carnet Immo lit les 3 derniers PV d'AG et le DPE à votre place, chiffre les charges réelles et liste les questions précises à poser avant la contre-visite.",
    outcome: 'Vous signez votre offre en connaissant le vrai coût mensuel du logement.',
  },
  {
    persona: 'Investisseur locatif',
    tag: 'Rentabilité',
    situation:
      'Vous évaluez la rentabilité nette de plusieurs studios ou T2 et devez négocier sous le prix du marché pour sécuriser votre cash-flow.',
    howItHelps:
      'Le comparateur confronte chaque bien aux ventes notariées DVF de la rue, intègre la taxe foncière et génère une offre d’achat argumentée au centime près.',
    outcome: 'Des décisions rapides, objectives et des marges de négociation chiffrées.',
  },
  {
    persona: 'Acquéreur en visites intensives',
    tag: 'Organisation',
    situation:
      'Vous enchaînez 6 visites dans le week-end. Tout se mélange : surfaces Carrez, étages, luminosité, travaux de toiture et coordonnées d’agents.',
    howItHelps:
      'Chaque bien dispose de sa fiche claire avec photo principale, porte de statut (0° à 90°), jauges de documents et classement immédiat.',
    outcome: 'Votre top 3 ressort clairement dès le dimanche soir sans tableur Excel.',
  },
  {
    persona: 'Contre-visite & Négociation',
    tag: 'Pouvoir de négociation',
    situation:
      'Un bien vous plaît mais son prix au m² dépasse le quartier et la salle de bain est à refaire.',
    howItHelps:
      'Vous présentez des arguments factuels (transactions DVF récentes, pages exactes du PV d’AG, photos des défauts) et un e-mail d’empathie tactique.',
    outcome: 'Une négociation crédible, apaisée et souvent acceptée par le vendeur.',
  },
];

export const PRICING_TIERS = [
  {
    name: 'Accès Gratuit',
    price: '0 €',
    period: 'Pour démarrer',
    description:
      'Toutes les fonctions de suivi de visites, photos, notes, checklist et comparateur financées par la publicité régulée.',
    features: [
      'Biens et visites illimités (hors-ligne)',
      'Comparateur & prix de marché DVF',
      '1 crédit IA offert via vidéos récompensées / 24h',
    ],
    cta: 'Télécharger gratuitement',
    featured: false,
  },
  {
    name: 'Pack Standard (10 crédits)',
    price: '9,99 €',
    period: 'Soit ~1,00 € / analyse',
    description:
      'Le favori des acquéreurs actifs : auditez jusqu’à 10 biens complets (PV d’AG, DPE, photos, stratégie d’offre).',
    features: [
      '1 crédit = 1 analyse IA complète',
      'Aucune expiration des crédits',
      'Garantie : 0 crédit débité en cas d’erreur',
      'Restauration sans compte via Store orderId',
    ],
    cta: 'Disponible dans l’app',
    featured: true,
  },
  {
    name: 'Sans Publicité',
    price: '4,99 €',
    period: 'Achat unique à vie',
    description:
      'Supprimez définitivement bannières et interstitiels et recevez 1 analyse IA offerte pour tester le moteur.',
    features: [
      'Interface 100 % épurée à vie',
      '+ 1 crédit d’analyse IA inclus',
      'Restauration en 1 clic sur nouvel appareil',
    ],
    cta: 'Option In-App',
    featured: false,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Faut-il créer un compte pour utiliser Carnet Immo ?',
    answer:
      'Non. Carnet Immo adopte une architecture « Guest-First » sans friction : vous accédez immédiatement à toutes les fonctionnalités sans mot de passe ni inscription. Vos achats et crédits restent restaurables à tout moment grâce au numéro de commande Apple App Store ou Google Play.',
  },
  {
    question: "L'application fonctionne-t-elle sans réseau lors d'une visite ?",
    answer:
      'Oui. Le mode visite terrain est conçu offline-first : vous pouvez prendre des photos, rédiger ou dicter des notes et cocher vos critères dans un parking ou un sous-sol sans connexion. Les données se synchronisent automatiquement dès que vous retrouvez du réseau.',
  },
  {
    question: "Puis-je lancer une analyse IA si je n'ai pas encore les PV d'AG ?",
    answer:
      "Oui, grâce au principe de dégradation gracieuse. L'absence de documents ne bloque jamais votre parcours : avec vos seules photos et notes de visite, l'IA détecte déjà les alertes visuelles et prépare les questions clés à poser à l'agent ou au vendeur.",
  },
  {
    question: "Mes documents PDF et photos servent-ils à entraîner l'IA ?",
    answer:
      'Non. Les documents (PV d’AG, DPE, taxe foncière) et photos transmis au moteur Google Gemini Flash ne sont pas utilisés pour entraîner les modèles d’intelligence artificielle.',
  },
  {
    question: "D'où viennent les prix au m² du comparateur ?",
    answer:
      "Carnet Immo s'appuie sur la base publique officielle DVF (Demandes de Valeurs Foncières d'Etalab / data.gouv.fr), qui recense les transactions notariées réelles géolocalisées des 36 derniers mois.",
  },
  {
    question: 'Que se passe-t-il si une analyse IA échoue techniquement ?',
    answer:
      'Aucun crédit ne vous est débité si l’analyse échoue techniquement. Vous ne consommez un crédit que lorsqu’un rapport d’analyse complet est généré avec succès.',
  },
  {
    question: 'Comment supprimer mes données personnelles ?',
    answer:
      "Comme vous utilisez l'app sans compte, vos données locales sont supprimées dès la désinstallation ou l'effacement des données de l'app. Pour toute donnée synchronisée côté serveur, vous pouvez demander l'effacement complet depuis notre page dédiée « Supprimer mes données ».",
  },
];
