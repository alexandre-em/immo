# Cahier des charges — Appli d'aide à la décision immobilière

Nov 2, 2026 · Équipe Produit & Tech (Mis à jour suite au cadrage MVP)

## Résumé et mode d'emploi

Cette application mobile accompagne un acquéreur immobilier (résidence principale ou investisseur), bien par bien, de la première visite à la décision d'achat, grâce à un moteur IA multimodal qui analyse les documents et les photos collectés.

**Le projet en cinq lignes**

- Chaque bien suit un parcours d'acquisition fluide : ajout, visite terrain, documents collectés, analyse IA, décision.
- Les documents sont des **accélérateurs d'évaluation optionnels** : l'absence de documents ne bloque jamais le parcours (principe de dégradation gracieuse).
- Deux flux alimentent l'IA : les observations de visite (photos, notes) et les documents disponibles (PV d'AG, DPE, taxe foncière, charges).
- Modèle économique hybride : accès gratuit financé par la publicité régulée (bannières + interstitiels), option In-App « Supprimer les pubs », et moteur IA consommant des crédits (achetés ou gagnés via vidéos récompensées).
- Le moteur IA produit trois sorties clés : simulateur financier de prêt/charges, comparateur multi-biens alimenté par les données réelles DVF, et argumentaire de négociation chiffré.

**Conventions de lecture**

- **MVP** : Périmètre arrêté pour le lancement initial, centré à 100% sur l'achat immobilier.
- **v2 (Après MVP)** : Évolutions actées pour la suite (mode location, adaptation du design pour tablettes/iPad, analyse vidéo pour usage personnel, liaison de compte Google Sign-in, partage multi-utilisateurs).
- Marché cible : France (vocabulaire légal : compromis, PV d'AG, DPE, taxe foncière). Langue par défaut : français.
- Plateforme cible : Application mobile en priorité (React Native iOS & Android) avec architecture offline-first pour la visite terrain. En v2, adaptation complète du design et de l'ergonomie pour l'utilisation sur tablette (iPad & tablettes Android).

---

## Contexte et objectifs

L'application réduit le risque d'une décision immobilière précipitée en transformant une visite et une pile de documents administratifs en une analyse lisible, comparable et immédiatement exploitable.

**Problème résolu**

- Les informations utiles sont dispersées : photos, impressions de visite, PV d'assemblée générale, diagnostics, taxe foncière.
- Les PV d'AG (souvent 60 à 80 pages) et les diagnostics sont longs, austères et techniques ; l'acquéreur les lit mal ou pas du tout.
- Comparer plusieurs biens sur des critères homogènes est difficile, et négocier le prix sans arguments chiffrés et sourcés l'est encore plus.

**Objectifs produit**

1. Guider la visite et la collecte avec une checklist adaptée au type de bien (appartement en copropriété ou maison individuelle).
2. Extraire automatiquement des PV d'AG et diagnostics les charges réelles, les travaux votés/anticipés et les anomalies.
3. Chiffrer le coût réel mensuel : mensualité de crédit, charges réelles, taxe foncière et budget travaux estimé.
4. Comparer plusieurs biens avec un score objectif calibré sur les prix réels du marché local (données DVF).
5. Fournir un argumentaire de négociation sourcé (citations de pages de PV d'AG et écart vs transactions notariées de la rue).
6. Suivre la décision : offres faites, statuts, historique et échéances du compromis.

**Principes directeurs**

- **Fluidité terrain & Parcours non-bloquant** : L'utilisateur peut lancer une analyse à tout moment, même sans document ou avec un dossier incomplet.
- **Guest-First (Zéro friction)** : Aucune obligation de créer un compte avec mot de passe pour utiliser l'app. Les achats sont protégés et restaurables via le numéro de commande du Store (`orderId`).
- **L'IA assiste, l'acquéreur décide** : Chaque chiffre et argument cite explicitement sa source (page du PDF, photo). L'analyse rappelle qu'elle ne se substitue pas à une expertise technique ou juridique.

---

## Utilisateurs cibles

Le cœur de cible du MVP est l'acquéreur immobilier individuel.

| Profil | Besoin principal | Statut |
| :--- | :--- | :--- |
| **Acheteur de résidence principale** | Comprendre les charges de copropriété, les travaux votés et la facture d'énergie avant d'offrir | **Cœur de cible MVP** |
| **Investisseur locatif (acquéreur)** | Auditer la rentabilité nette, les charges réelles et négocier le prix d'achat | **Cible MVP** |
| **Locataire** | Vérifier l'état du logement, le DPE et les charges locatives | **Reporté en v2** |
| **Couple / Famille (décision partagée)** | Partager des fiches, photos et comparatifs en temps réel | **Reporté en v2** |

---

## Périmètre

| Lot | Contenu | Statut |
| :--- | :--- | :--- |
| **MVP** | Écran d'accueil / Dashboard avec alertes intelligentes (infos manquantes, prochains RDV, échéances) et top 3 de la sélection, écran dédié « Tous les biens » avec catalogue complet et filtres, ajout de bien (mode Achat), visite terrain (photos, notes, tags), checklist de documents optionnelle avec dégradation gracieuse, moteur IA Gemini Flash (audit PV d'AG, DPE, photos), simulateur financier, comparateur avec prix de marché DVF, suivi d'offres, modèle hybride (pubs régulées, In-App suppression pubs, crédits IA avec restauration `orderId`). | **Validé** |
| **v2 (Après MVP)** | Mode Location (quittances, charges locatives), adaptation du design et ergonomie pour tablette (iPad / tablettes Android : mise en page multi-colonnes, vue master-detail), stockage et lecteur vidéo pour visionnage personnel par l'utilisateur (exclu de l'analyse IA), simulateur de prêt immobilier bancaire complet (taux, durée, assurance, taux d'endettement 35%), liaison optionnelle à un compte Google Sign-In, partage de dossier à plusieurs. | **Planifié v2** |
| **Hors périmètre** | Recherche d'annonces (scraping), intermédiation d'agences/courtiers, signature électronique, conseil juridique certifié. | **Exclu** |

---

## Parcours utilisateur & Spécifications fonctionnelles

### 00 · Écran d'accueil & Tableau de bord décisionnel
L'écran d'accueil centralise la vue d'ensemble de la recherche immobilière et oriente l'acquéreur vers les actions et vigilances prioritaires :
- **Bandeau d'alertes intelligentes & informations utiles** :
  - *Informations et documents obligatoires manquants* : alertes visuelles prioritaires sur les dossiers incomplets (ex: 3 derniers PV d'AG non collectés avant contre-visite, DPE expiré ou manquant, budget d'acquisition non calibré).
  - *Prochains rendez-vous & visites planifiées* : rappel chronologique des visites à venir (date, heure, adresse exacte du bien, coordonnées de l'agent ou du vendeur).
  - *Alertes décisionnelles & échéances clés* : notifications d'analyse IA terminée prête à consulter, délai de rétractation SRU en cours (décompte des 10 jours), date de validité d'une offre d'achat déposée.
- **Sélection restreinte (Les 3 premiers biens de sa sélection)** :
  - En dessous du bandeau d'alertes, l'écran d'accueil affiche exclusivement **les 3 premiers biens de la sélection active** (cartes synthétiques : photo, indicateur de porte 0°-90°, adresse, prix affiché et score global) pour une consultation rapide et efficace à une main.
- **Accès au catalogue complet** :
  - Bouton d'action direct « Voir tous les biens (N) » pour basculer instantanément vers l'écran dédié exhaustif.

### 00-bis · Écran dédié « Tous les biens » (Catalogue complet)
- **Rôle** : Écran autonome dédié à la gestion exhaustive du carnet immobilier de l'acquéreur sans restriction de nombre.
- **Fonctionnalités & Contrôles** :
  - *Filtres par statut de décision* : sélection rapide via les 4 portes (0° Repéré, 30° Visité, 60° Offre en cours, 90° Sous compromis / Validé).
  - *Filtres typologiques* : Appartement vs Maison, tranche de budget, surface minimale.
  - *Outils de tri* : par score global d'opportunité, par date d'ajout/visite, par prix croissant/décroissant.
  - *Recherche instantanée* : barre de recherche textuelle sur l'adresse, la ville ou le contact vendeur/agence.

### 01 · Ajout du bien
- **Entrées** : Adresse, type de bien (`appartement` ou `maison`), prix demandé, surface, nombre de pièces. Le mode de transaction est fixé par défaut à `achat` pour le MVP.
- **Comportement** : Crée la fiche du bien en base locale (avec synchro backend asynchrone) et prépare la checklist adaptée.

### 02 · Visite terrain
- **Entrées** : Photos prises sur place, notes écrites ou vocales, points forts et points faibles (tags positifs/négatifs).
- **Rôle de la vidéo** : La vidéo est formellement exclue de l'analyse IA. Si l'enregistrement vidéo est proposé à l'utilisateur, il a pour unique vocation son visionnage personnel (aide-mémoire). Pour le MVP, la capture est concentrée sur les photos.
- **Comportement** : Mode visite utilisable à une main et 100% hors-ligne avec file de synchronisation automatique (`SyncQueue`).

### 03 · Documents collectés (Optionnels)
- **Entrées** : Fichiers PDF ou photos de documents papier reçus.
- **Checklist adaptative** :
  - *Appartement* : 3 derniers PV d'AG, Diagnostic technique global (DTG), Taxe foncière, DPE, factures d'énergie.
  - *Maison individuelle* : DPE, Taxe foncière, factures. Les documents de copropriété sont explicitement marqués « Non applicables ».
- **Caractère non bloquant** : L'utilisateur peut lancer l'analyse avec 0 document, 1 document ou le dossier complet.

### ◆ · Porte de monétisation & Crédits IA
- **Comportement** : Le lancement d'une analyse IA consomme des crédits (ou nécessite un abonnement). Les crédits s'obtiennent par packs In-App ou en visionnant des vidéos publicitaires récompensées.
- **Garantie** : Si l'analyse IA échoue techniquement, aucun crédit n'est débité.

### 04 · Moteur IA (Google Gemini Flash)
- **Comportement** : Ingestion multimodale directe (sans OCR externe payant) grâce à la fenêtre de 1M tokens. Dégradation gracieuse selon la complétude du dossier :
  - *Dossier complet* : Audit complet des charges, travaux votés en AG, litiges, DPE et anomalies visibles sur photos.
  - *Dossier partiel (photos seules)* : Audit de l'état visible, détection d'alertes visuelles, questions clés à poser à l'agent/vendeur.
- **Sortie structurée** : Objet JSON strict (`responseSchema`), traçabilité des affirmations (citations de pages ou photos), indice de complétude.

### 05 · Évaluation budgétaire & Coût réel (Simulateur de prêt avancé en v2)
- **Comportement MVP** : Confrontation directe du prix du bien avec le budget d'acquisition configuré par l'acquéreur (idéal / max) et calcul du coût global d'acquisition (prix + charges réelles de copropriété + taxe foncière lissée extraites par l'IA + budget travaux estimé).
- **Évolution v2** : Simulateur de crédit immobilier bancaire complet intégrant l'apport personnel, la durée d'emprunt (15/20/25 ans), le taux d'intérêt nominal, le taux d'assurance (TAEA) et le contrôle du taux d'endettement maximal légal à 35% (normes HCSF).

### 06 · Comparateur multi-biens
- **Entrées** : Biens de l'utilisateur, critères personnalisables.
- **Données réelles DVF** : Utilisation du prix moyen réel au m² constaté dans la rue/quartier (API DVF) pour calibrer le score objectif, éliminant les moyennes hardcodées.

### 07 · Argumentaire de négociation & Stratégie d'offre
- **Posture IA** : Persona de négociateur professionnel / chasseur immobilier d'élite appliquant les principes de psychologie comportementale.
- **Entrées** : Faiblesses détectées par l'IA (travaux en copro, DPE dégradé, défauts visibles) + écart de prix vs transactions réelles notariées DVF.
- **La Fourchette Tactique à 3 seuils** :
  1. 🟢 **Prix d'attaque (Ancrage bas)** : Offre basse audacieuse mais rigoureusement justifiée pour ancrer la discussion.
  2. 🟡 **Prix cible (« La Bonne Affaire »)** : Le point d'équilibre optimal calculé au chiffre précis (biais de précision, ex: 237 450 €) où tous les travaux et passifs sont absorbés.
  3. 🔴 **Prix plafond / Seuil de réticence (« Walk-Away »)** : Le montant maximum absolu au-delà duquel l'achat cesse d'être une bonne affaire. Règle produit : si le vendeur refuse de descendre sous ce seuil, l'application recommande formellement d'abandonner et de passer au bien suivant.
- **Sorties** :
  - Tableau de décomposition de l'offre ligne par ligne (soustraction mathématique inattaquable).
  - Script complet de lettre d'offre / e-mail d'empathie tactique prêt à copier-coller (compliment -> contraintes chiffrées -> offre précise -> clôture collaborative).

### 08 · Suivi de décision
- **Comportement** : Suivi des statuts (`repéré`, `visité`, `analysé`, `offre faite`, `compromis signé`), historique des montants proposés et rappels des échéances clés (délai de rétractation SRU, conditions suspensives).

---

## Moteur IA & Architecture Technique

| Entrée analysée | Traitement IA | Donnée produite | Destination |
| :--- | :--- | :--- | :--- |
| **PV d'AG, Taxe foncière, Factures** | Extraction des charges réelles, travaux votés, impayés de copro | Charges, taxes & travaux | Simulateur financier |
| **Photos de visite & Notes** | Détection d'anomalies visuelles, état des pièces clés | Score qualité & alertes | Comparateur |
| **Ensemble des éléments + DVF** | Confrontation prix vs marché DVF + synthèse des faiblesses sourcées | Arguments chiffrés | Argumentaire de négociation |

**Choix du modèle** : **Google Gemini Flash (1.5 Flash / 2.0 Flash)** via Google AI Studio.
- **Avantages** : Fenêtre de 1 million de tokens, multimodale native (PDF + images), 100% gratuit au démarrage (15 RPM / 1500 RPD en Free Tier), sorties JSON typées.
- **Confidentialité** : Les documents ne sont pas utilisés pour entraîner les modèles.

---

## Modèle économique hybride

L'application associe monétisation publicitaire et achats intégrés :

1. **Parcours gratuit financé par la publicité** :
   - Bannières discrètes en bas d'écran.
   - Interstitiels à fréquence régulée (cap de fréquence intelligent : max 1 toutes les 3-4 minutes ou aux transitions majeures comme la fin d'une visite).
2. **Achat In-App « Supprimer les publicités »** :
   - Achat non-consommable unique à **4,99 € TTC** pour une interface 100% propre à vie + **1 analyse IA offerte** (produit d'appel pour tester l'audit de copropriété).
   - Restaurable en un clic via Google Play / App Store sans compte.
3. **Crédits pour le Moteur IA (Grille tarifaire pérenne)** :
   - Règle simple : **1 crédit = 1 analyse complète d'un bien**.
   - **Pack Découverte (3 crédits)** : **4,99 € TTC** (~1,66 € / analyse).
   - **Pack Standard (10 crédits)** : **9,99 € TTC** (~1,00 € / analyse) — *Le best-seller pour les visites*.
   - **Pack Chasseur (25 crédits)** : **19,99 € TTC** (~0,80 € / analyse) — *Pour investisseurs et acquéreurs intensifs*.
   - **Passerelle gratuite fortement incitative (Rewarded Ads)** : 10 vidéos publicitaires récompensées = 1 crédit offert (capé à un maximum de 1 crédit gratuit par 24h pour inciter massivement à l'achat direct de packs).
4. **Pérennité des crédits & Découplage du matériel** :
   - Les crédits ne sont pas prisonniers d'un `deviceId` éphémère : ils sont indexés en base sur les numéros de commande Store (`orderId` Google Play / Apple).
   - Un bouton « Récupérer mes achats » sur la page Achats permet de retrouver instantanément l'utilisateur en base et de restaurer son solde de crédits et son historique à partir de ses preuves d'achat du Store.
   - Dès la récupération validée, le backend ré-associe automatiquement le solde au `deviceId` du nouvel appareil : tous les démarrages futurs retrouvent instantanément les données sans invite répétée.

---

## Architecture & Authentification « Guest-First »

- **Zéro contrainte d'inscription** : L'utilisateur accède immédiatement à toutes les fonctionnalités au premier lancement.
- **Conformité Store simplifiée** : Pas d'identifiants de test requis pour les reviewers Google Play / Apple, et dispense de l'obligation de suppression de compte web Google.
- **v2** : Possibilité optionnelle de lier son compte invité à un compte Google (Google Sign-In) en un clic pour synchroniser plusieurs appareils.

---

## Sources de données externes

- **API DVF (Demandes de Valeurs Foncières - data.gouv.fr / Etalab)** : Transactions notariales réelles géolocalisées des 36 derniers mois pour alimenter le comparateur et l'argumentaire de prix.
- **API Adresse (adresse.data.gouv.fr)** : Géocodage et auto-complétion des adresses en France.
- **Google AI Studio API** : Moteur d'analyse multimodal Gemini Flash.

---

## Glossaire

| Terme | Définition |
| :--- | :--- |
| **PV d'AG** | Procès-verbal d'assemblée générale de copropriétaires : décisions votées, litiges, impayés, travaux futurs. |
| **DPE** | Diagnostic de performance énergétique (classe A à G) obligatoire pour la vente. |
| **DTG** | Diagnostic technique global : état des parties communes et plan pluriannuel de travaux d'un immeuble. |
| **DVF** | Base publique des Demandes de Valeurs Foncières recensant les prix réels des ventes notariales en France. |
| **Dégradation gracieuse** | Capacité du moteur IA à produire une analyse utile même si certains documents ou données sont absents. |
| **Crédits** | Unité consommée pour lancer une analyse IA, rechargeable par achat ou visionnage de pub récompensée. |
| **OrderId** | Identifiant unique de reçu de transaction émis par Google Play (ex. GPA.XXXX-...) ou Apple. |
