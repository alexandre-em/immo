# Autonomous Containerized PR Workflow Guidelines

Ces règles régissent le comportement de l'agent d'IA pour toute demande d'implémentation, de correction ou de création de Pull Request.

---

## 1. Règle absolue d'isolation (Container-Only Execution)
- **Aucune commande `git`, `gh` ou `npm` ne doit être exécutée directement sur la machine hôte.**
- **Toutes** les opérations (création de branche, tests, lint, build, commit, push, création de PR) s'exécutent **strictement à l'intérieur d'un conteneur Docker**.
- L'agent utilise le helper `./docker-run.sh <commande>` (ou `docker compose run --rm agent <commande>`) depuis la racine du dépôt.

---

## 2. Parallélisation & Isolation totale (1 Conteneur = 1 PR, sans worktrees sur l'hôte)

Pour paralléliser des PRs ou travailler sans jamais impacter la branche courante de l'hôte :
- **Ne pas utiliser de git worktrees sur la machine hôte.**
- Chaque PR s'exécute dans son propre conteneur Docker éphémère en tâche de fond.
- **Copie locale ultra-rapide dans le conteneur** : Pour ne pas re-télécharger le dépôt depuis GitHub tout en gardant une isolation parfaite, le conteneur clone ou copie le dépôt depuis `/workspace` vers un répertoire interne (ex: `/repo`) :
  ```bash
  git clone /workspace /repo && cd /repo
  ```
- Chaque conteneur dispose ainsi de son propre système de fichiers et de son propre code :
  1. Se synchronise avec `origin/main` via rebase.
  2. Crée sa branche `feat/<nom>` ou `fix/<nom>`.
  3. Applique les modifications de code.
  4. Exécute les vérifications (`npm run format:check && npm run lint && npm run typecheck && npm test`).
  5. Commite (**1 seul commit atomique par PR, squashez si modifications ultérieures**).
  6. Pousse vers GitHub (`git push -u origin <nom-de-branche>`).
  7. Crée la PR via `gh pr create`.
- Le conteneur se détruit automatiquement (`--rm`), sans laisser de fichiers temporaires sur la machine hôte.

---

## 3. Règle stricte du Commit Unique (1 PR = 1 Seul Commit Atomique)
- **Chaque Pull Request ne doit contenir qu'un seul et unique commit pour maintenir un historique Git linéaire et propre.**
- Si des modifications supplémentaires ou des corrections sont apportées sur la branche d'une PR :
  - **Squasher systématiquement** tous les commits intermédiaires :
    ```bash
    # Option A (amend direct) :
    git commit --amend --no-edit

    # Option B (squash global avant push) :
    git reset --soft origin/main
    git commit -m "feat/fix: <message clair et atomique>"
    ```
  - Pousser avec sécurité :
    ```bash
    git push --force-with-lease origin <nom-de-branche>
    ```

---

## 4. Cycle de vie d'une tâche / PR (100% dans Docker)

À chaque demande d'implémentation de fonctionnalité ou correction de bug :

### Étape 1 : Rebase sur `origin/main` & Branche dédiée
- **Avant toute implémentation**, s'assurer que le dépôt est strictement à jour avec `origin/main` :
  ```bash
  git fetch origin main
  git checkout -b feat/<nom-kebab-case> origin/main
  # Ou sur une branche existante :
  git rebase origin/main
  ```

### Étape 2 : Implémentation du code
- Application des modifications de code pour le composant ou la fonctionnalité.

### Étape 3 : Validation & Tests (dans Docker)
- Lancer les vérifications complètes dans le conteneur :
  ```bash
  # Pour mobile :
  sh -c "cd mobile && npm ci && npm run format:check && npm run lint && npm run typecheck && npm test"

  # Pour back (si concerné) :
  sh -c "cd back && npm ci && npm run format:check && npm run lint && npm run typecheck && npm test"
  ```

### Étape 4 : Commit Unique & Atomique (dans Docker)
- Ajouter et commiter les fichiers dans le conteneur avec l'identité GitHub officielle :
  ```bash
  git add <fichiers>
  git commit -m "feat/fix: <message clair>"
  ```
- **Règle absolue : 1 seul commit par PR.** Si des commits existent déjà sur la branche, les squasher avant de pousser (`git reset --soft origin/main && git commit -m "..."`).

### Étape 5 : Push & Création de PR (dans Docker)
- Pousser la branche via le conteneur (authentifié via `GH_TOKEN`) :
  ```bash
  git push -u origin <nom-de-branche> # ou --force-with-lease si squash
  ```
- Créer la Pull Request via GitHub CLI dans le conteneur :
  ```bash
  gh pr create --title "<Titre explicite>" --body "## Description
  <Résumé des modifications>

  ## Vérifications effectuées (Docker)
  - [x] Linting & Format
  - [x] Typechecking
  - [x] Tests unitaires
  "
  ```
- Fournir le lien de la PR créée à l'utilisateur. Ne jamais merger la PR soi-même (l'utilisateur valide et fusionne manuellement sur GitHub).

### Étape 6 : Nettoyage et fermeture du conteneur
- Dès que le cycle de la PR est achevé (ou lorsqu'une PR est mergée/fermée) :
  - **Fermer et supprimer le conteneur** associé à cette PR pour libérer immédiatement les ressources mémoire et CPU :
    ```bash
    docker compose down --remove-orphans
    # Ou si conteneur nommé dédié :
    docker stop <container-id-or-name> && docker rm <container-id-or-name>
    ```
  - Ne laisser aucun conteneur actif ou en sommeil après la fin d'une tâche.

---

## 5. Politique d'autorisations (Scope Session & Docker uniquement)
- **Aucune autorisation globale permanente (« tout autoriser ») sur le dépôt ne doit être supposée ou demandée.**
- Seules les commandes nécessaires au lancement et à la gestion des conteneurs Docker (`./docker-run.sh`, `docker compose`) sont à autoriser, et **strictement restreintes à la session en cours**.
