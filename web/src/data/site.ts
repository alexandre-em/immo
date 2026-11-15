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
  tagline: "L'assistant d'aide à la décision immobilière",
  description:
    "Carnet Immo accompagne votre achat immobilier de la visite à l'offre : carnet de visite même sans réseau, résumé clair des PV d'AG et diagnostics, comparateur basé sur les vraies ventes du quartier et conseils de négociation chiffrés.",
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
      'Photos dans le téléphone, notes sur un papier, diagnostics reçus par e-mail : après quelques visites, difficile de se souvenir quel appartement avait du double vitrage ou une fuite à surveiller.',
  },
  {
    title: 'Des dossiers de copropriété de 80 pages',
    detail:
      "Les comptes-rendus d'assemblée générale (PV d'AG) cachent souvent des travaux déjà votés ou des charges élevées. Sans aide, on les lit en diagonale et on découvre la facture trop tard.",
  },
  {
    title: 'Négocier au hasard coûte cher',
    detail:
      'Proposer un prix « au feeling » peut braquer le vendeur. Pour négocier sereinement, il faut des repères concrets : les prix réellement vendus dans la rue et le coût des travaux à prévoir.',
  },
];

export const STEPS: StepItem[] = [
  {
    angle: 0,
    step: 'Étape 01',
    statusLabel: 'À visiter · 0°',
    title: 'Ajoutez le bien en 15 secondes',
    description:
      'Indiquez l’adresse, le prix affiché, la surface et s’il s’agit d’un appartement ou d’une maison. Votre liste de points à vérifier se prépare toute seule.',
  },
  {
    angle: 30,
    step: 'Étape 02',
    statusLabel: 'Visité · 30°',
    title: 'Visitez l’esprit tranquille, même sans réseau',
    description:
      'Prenez des photos rangées par pièce, notez vos impressions ou dictez un mémo vocal, même dans une cave ou un parking. Tout reste bien classé dans votre carnet.',
  },
  {
    angle: 60,
    step: 'Étape 03',
    statusLabel: 'Négociation · 60°',
    title: 'Faites le tri dans vos documents et les prix',
    description:
      "Ajoutez vos documents (PV d'AG, DPE, taxe foncière) ou utilisez simplement vos photos. L'assistant repère les travaux à prévoir, calcule les charges et estime le juste prix.",
  },
  {
    angle: 90,
    step: 'Étape 04',
    statusLabel: 'Offre · 90°',
    title: 'Comparez et envoyez votre offre',
    description:
      'Comparez vos coups de cœur avec les vraies ventes du quartier, puis reprenez le modèle de message chiffré pour faire votre offre d’achat en toute confiance.',
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'visite',
    badge: 'En visite · Même sans réseau',
    title: 'Un carnet de visite simple, utilisable à une main',
    description:
      'Tout est pensé pour ne rien oublier sur place : prenez des photos par pièce, enregistrez vos remarques à la voix et cochez les points forts ou faibles, même sans connexion.',
    highlights: [
      'Liste de contrôle adaptée Appartement ou Maison',
      'Pense-bête des questions utiles à poser à l’agent ou au vendeur',
      'Aucun blocage : avancez même si vous n’avez encore aucun document',
    ],
  },
  {
    id: 'ia',
    badge: 'Lecture de documents · Sans effort',
    title: "Vos PV d'AG et diagnostics résumés en langage clair",
    description:
      'Plus besoin de décrypter 80 pages de copropriété : déposez vos documents et découvrez en un coup d’œil les travaux votés, les charges réelles et les points de vigilance.',
    highlights: [
      'Fonctionne déjà avec vos seules photos si vous n’avez pas les PDF',
      'Chaque information renvoie à la page exacte du document d’origine',
      'Vos documents restent privés et ne servent jamais à entraîner une IA',
    ],
  },
  {
    id: 'comparateur',
    badge: 'Comparateur · Prix du quartier',
    title: 'Comparez vos coups de cœur aux vraies ventes de la rue',
    description:
      'Fini les estimations floues. Carnet Immo s’appuie sur les prix réels des ventes enregistrées chez les notaires autour du bien pour savoir si le prix demandé est cohérent.',
    highlights: [
      'Repère visuel immédiat : prix du bien face aux ventes voisines',
      'Estimation du coût réel par mois (crédit, charges, taxe foncière, travaux)',
      'Classement clair de vos biens préférés selon vos priorités',
    ],
  },
  {
    id: 'negociation',
    badge: 'Négociation · Arguments prêts',
    title: "Une offre d'achat chiffrée et un message prêt à envoyer",
    description:
      'Recevez trois repères simples — prix de départ, prix juste et prix maximum à ne pas dépasser — accompagnés d’un exemple de message courtois pour défendre votre offre.',
    highlights: [
      'Détail transparent de chaque euro déduit (travaux, DPE, écart de prix)',
      'Arguments factuels tirés de votre dossier et des photos',
      'Suivi simple de vos offres envoyées et des dates importantes',
    ],
  },
];

export const USE_CASES: UseCaseItem[] = [
  {
    persona: 'Premier achat (Résidence principale)',
    tag: 'Sérénité',
    situation:
      "Vous achetez votre premier logement et vous craignez de passer à côté d'un ravalement déjà voté, d'une chaudière vieillissante ou d'une mauvaise note énergétique.",
    howItHelps:
      'Carnet Immo lit les comptes-rendus de copropriété et le DPE à votre place, résume les charges réelles et vous donne les bonnes questions à poser avant de vous engager.',
    outcome: 'Vous signez votre offre en connaissant le vrai budget mensuel du logement.',
  },
  {
    persona: 'Investisseur locatif',
    tag: 'Rentabilité',
    situation:
      'Vous étudiez plusieurs studios ou T2 et vous devez acheter au bon prix pour préserver votre rentabilité.',
    howItHelps:
      'Le comparateur confronte chaque bien aux ventes notariées de la rue, intègre la taxe foncière et les travaux, puis prépare une proposition d’achat argumentée.',
    outcome: 'Des décisions rapides, objectives et des marges de négociation claires.',
  },
  {
    persona: 'Visites enchaînées le week-end',
    tag: 'Organisation',
    situation:
      'Vous visitez 5 ou 6 logements en deux jours. Tout finit par se mélanger : surfaces, étages, luminosité, travaux et coordonnées des agences.',
    howItHelps:
      'Chaque bien a sa fiche propre avec photo principale, état d’avancement (0° à 90°), liste des documents reçus et classement immédiat.',
    outcome: 'Votre top 3 ressort clairement dès le dimanche soir sans tableur compliqué.',
  },
  {
    persona: 'Contre-visite & Négociation',
    tag: 'Pouvoir de négociation',
    situation:
      'Un bien vous plaît vraiment, mais son prix semble au-dessus du quartier et la salle de bain est à refaire.',
    howItHelps:
      'Vous appuyez votre proposition sur des faits concrets (ventes récentes dans la rue, pages du PV d’AG, photos des défauts) avec un message prêt à copier.',
    outcome: 'Une discussion apaisée, crédible et bien plus souvent acceptée par le vendeur.',
  },
];

export const PRICING_TIERS = [
  {
    name: 'Accès Gratuit',
    price: '0 €',
    period: 'Pour démarrer',
    description:
      'Toutes les fonctions pour suivre vos visites, ranger vos photos, comparer vos biens et vérifier les prix du quartier (financé par quelques publicités discrètes).',
    features: [
      'Biens et visites illimités, même sans réseau',
      'Comparateur & prix des ventes du quartier',
      '1 analyse de dossier offerte par jour en regardant de courtes vidéos',
    ],
    cta: 'Télécharger gratuitement',
    featured: false,
  },
  {
    name: 'Pack Standard (10 analyses)',
    price: '9,99 €',
    period: 'Soit ~1,00 € / bien analysé',
    description:
      'Le choix idéal si vous comparez plusieurs biens : obtenez jusqu’à 10 analyses complètes (copropriété, DPE, photos et conseils d’offre).',
    features: [
      '1 crédit = 1 analyse complète d’un bien',
      'Vos crédits n’expirent jamais',
      'Garantie : aucun crédit débité en cas de problème',
      'Récupérable sans compte en cas de changement de téléphone',
    ],
    cta: 'Disponible dans l’app',
    featured: true,
  },
  {
    name: 'Sans Publicité',
    price: '4,99 €',
    period: 'Achat unique à vie',
    description:
      'Retirez définitivement toutes les publicités de l’application et recevez 1 analyse complète offerte pour essayer.',
    features: [
      'Application 100 % sans publicité à vie',
      '+ 1 analyse complète de bien incluse',
      'Récupérable en 1 clic sur votre nouvel appareil',
    ],
    cta: 'Option dans l’app',
    featured: false,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Faut-il créer un compte pour utiliser Carnet Immo ?',
    answer:
      "Non. Vous utilisez l'application dès l'ouverture, sans créer de compte ni retenir de mot de passe. Si vous achetez des analyses ou l'option sans publicité, vous pouvez tout récupérer facilement sur un nouveau téléphone grâce à votre reçu App Store ou Google Play.",
  },
  {
    question: "L'application fonctionne-t-elle sans réseau pendant une visite ?",
    answer:
      'Oui. Vous pouvez prendre des photos, écrire vos remarques ou enregistrer un mémo vocal même dans une cave, un parking ou un immeuble sans réseau. Rien n’est perdu.',
  },
  {
    question: "Puis-je lancer une analyse si je n'ai pas encore les documents ?",
    answer:
      "Oui, sans problème. Même avec quelques photos prises pendant la visite et aucun PDF, l'assistant vous aide déjà à repérer les points à vérifier et prépare les questions importantes à poser au vendeur.",
  },
  {
    question: 'Mes documents et photos restent-ils confidentiels ?',
    answer:
      'Oui. Vos documents (PV d’AG, diagnostics, taxe foncière) et vos photos restent strictement privés et ne servent jamais à entraîner des modèles d’intelligence artificielle.',
  },
  {
    question: "D'où viennent les prix du quartier affichés dans le comparateur ?",
    answer:
      'Les prix de référence proviennent des données publiques officielles des ventes immobilières enregistrées chez les notaires en France au cours des 3 dernières années.',
  },
  {
    question: 'Que se passe-t-il si une analyse rencontre un problème technique ?',
    answer:
      'Aucun crédit ne vous est retiré si l’analyse n’aboutit pas. Vous ne dépensez un crédit que lorsque votre rapport complet est bien affiché.',
  },
  {
    question: 'Comment supprimer mes données personnelles ?',
    answer:
      'Désinstaller l’application efface immédiatement tout ce qui est enregistré sur votre téléphone. Pour supprimer également les éléments envoyés lors de vos analyses, vous pouvez faire une demande en 1 minute sur notre page « Supprimer mes données ».',
  },
];
