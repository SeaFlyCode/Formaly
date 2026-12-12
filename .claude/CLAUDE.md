# Formaly

Convertisseur/éditeur de fichiers 100% client-side (aucun fichier envoyé à un serveur). Vite + React 19 + TypeScript + Tailwind v4.

## Knowledge base

Ce projet maintient une base de connaissance dans `.claude/knowledge/`.

- **Avant d'agir** sur l'architecture, consulter `architecture.md`.
- **Après un fix** → ajouter une entrée dans `incidents.md`.
- **Après une tâche faite** → mettre à jour `roadmap.md`.
- **Si nouveau composant** → mettre à jour `architecture.md`.

Voir skill `knowledge-base` pour le détail.

## Hygiène disque (obligatoire)

- **Gestionnaire** : pnpm uniquement (store global partagé). Pas de `npm install`/`yarn`, pas de `package-lock.json`.
- **Nettoyage en fin de tâche** : une fois build/tests terminés, supprimer les artefacts régénérables : `dist`, `build`, `.next`, `coverage` et `*.tsbuildinfo`. Ne jamais supprimer sources, `.env`, volumes Docker ni données.
- **Indexation WebStorm** : marquer les dossiers générés ci-dessus comme *Excluded* (Settings > Directories).
- **Nouveau fichier lourd** (captures, logs, sorties de tests) : l'ajouter à `.gitignore` et prévoir sa purge.

## CI/CD (GitHub Actions)

Règles complètes : section « CI/CD (GitHub Actions) » de `~/.claude/CLAUDE.md` (runners GitHub, jamais sur le VPS ; actions épinglées par SHA ; secrets hors code ; déploiement par tag exact, jamais `latest`).

- **Périmètre** : pas d'image publiée dans le registre depuis ce projet. CI = `.github/workflows/ci.yml` (install `--frozen-lockfile`, lint, typecheck, tests). Lire les workflows existants avant de les modifier.
- Workflow `deploy.yml` existant : le lire avant toute modification.
