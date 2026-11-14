---
trigger: always_on
description: Exécution stricte et autonome du workflow de développement et de PR dans Docker.
---

# Autonomous Containerized PR Workflow Guidelines

Ces règles régissent le comportement de l'agent d'IA pour toute demande d'implémentation, de correction ou de création de Pull Request.

## Règle absolue d'isolation (Container-Only Execution)
- **Aucune commande `git`, `gh` ou `npm` ne doit être exécutée directement sur la machine hôte.**
- **Toutes** les opérations (création de branche, tests, lint, build, commit, push, création de PR) s'exécutent **strictement à l'intérieur d'un conteneur Docker** via `./docker-run.sh <commande>`.

## Parallélisation & Isolation totale (1 Conteneur = 1 PR, sans worktrees sur l'hôte)
- **Ne pas utiliser de git worktrees sur la machine hôte.**
- Chaque PR s'exécute dans son propre conteneur Docker éphémère.
- **Copie locale interne dans le conteneur** : Le conteneur copie/clone le repo depuis `/workspace` vers un répertoire interne (`git clone /workspace /repo && cd /repo`) pour une isolation parfaite à vitesse maximale (sans impact sur les fichiers hôtes).
- Chaque conteneur :
  1. Se rebase/synchronise sur `origin/main` (`git fetch origin main && git rebase origin/main`).
  2. Crée sa branche `feat/<nom>` ou `fix/<nom>`.
  3. Applique les modifications de code.
  4. Exécute les vérifications (`npm run format:check && npm run lint && npm run typecheck && npm test`).
  5. Commite (1 seul commit atomique par PR).
  6. Pousse vers GitHub (`git push -u origin <nom-de-branche>`).
  7. Crée la PR via `gh pr create`.
- Le conteneur s'autodétruit à la fin (`--rm`).

## Règle du commit unique par PR (Squash systématique)
- Chaque PR ne doit comporter qu'un **seul et unique commit**.
- En cas de modifications ultérieures sur la PR : squasher les commits intermédiaires (`git reset --soft origin/main && git commit -m "..."`) et pousser avec `git push --force-with-lease`.

## Fermeture et nettoyage des conteneurs
- Dès qu'une PR est terminée ou mergée, tout conteneur associé doit être immédiatement fermé et supprimé (`docker compose down --remove-orphans` ou `docker stop <id> && docker rm <id>`).

## Politique d'autorisations (Scope Session & Docker uniquement)
- **Aucune autorisation globale permanente (« tout autoriser ») sur le dépôt ne doit être supposée ou demandée.**
- Seules les commandes relatives aux conteneurs Docker (`./docker-run.sh`, `docker compose`) sont à autoriser, et **strictement pour la session active**.
