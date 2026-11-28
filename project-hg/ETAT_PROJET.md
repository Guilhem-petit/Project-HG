# État du projet HG

**Dernière mise à jour : 28/11/2026**
**Commit : `chore: outillage, agents, status line et tableau de bord`**
Résumé : phase 0 terminée. Les skills de design, qualité, SEO et productivité sont installés dans
`.claude/skills/`, les agents ont un modèle et un effort par défaut, la status line affiche la
consommation de tokens, le tableau de bord est alimenté par les hooks, et un hook git impose la
mise à jour de ce fichier à chaque commit.

## Avancement global

<!-- avancement: 8/24 -->
`[████████░░░░░░░░░░░░░░░░] 33 %` (8 fonctionnalités terminées sur 24)

## ✅ Fonctionnalités terminées

1. **Skills installés** : `.claude/skills/` (et `.agents/skills/`), `skills-lock.json`
2. **Status line jour / semaine** : `.claude/statusline.js`, `.claude/settings.json`, `.claude/token-budget.json`
3. **Grille d'effort S / M / L** : `AGENTS.md`, `.claude/agents/*.md` (champs `model` et `effort`)
4. **Tableau de bord des agents** : `outils/dashboard/index.html`
5. **Hooks d'activité** : `outils/dashboard/hook.py`, `.claude/settings.json`, `outils/dashboard/activity.json`
6. **Hook git pre-commit** : `.githooks/pre-commit` (activé par `git config core.hooksPath project-hg/.githooks`)
7. **Rapport d'état et cahier des charges** : `ETAT_PROJET.md`, `CAHIER_DES_CHARGES.md`
8. **AGENTS.md à jour** : outils par agent, grille, règles de commit

## 🚧 En cours

- Phase 1, étape 1 : découpage du travail et schémas de `docs/` (chef-de-projet)

## ⏳ Reste à faire (par ordre de priorité)

1. Schémas `docs/` : architecture, parcours utilisateur, équipe d'agents (chef-de-projet, Diagram Design)
2. Contenu sportif dans `js/data/` : QCM, profils, sports, morpho (coach-expert)
3. `DESIGN.md`, `css/style.css`, structure des pages, visuels Canvas Design (designer-ui)
4. QCM « Quel athlète es-tu ? » `pages/quiz.html` (dev-frontend)
5. Page « Adaptation à ton sport » `pages/sports.html` (dev-frontend)
6. Accueil `index.html` (dev-frontend)
7. Guides, Explosivité, Morpho-anatomie (dev-frontend)
8. Contact / Réservation (dev-frontend)
9. Textes, SEO Audit, AI SEO (seo-marketing)
10. Audit et tests Playwright, corrections jusqu'à zéro bloquant (qa-testeur, dev-frontend)

## 🐞 Bugs connus

- Aucun pour l'instant.

## 📝 Choix faits sans me demander

- **Racine du site = `project-hg/`** : c'est là que se trouvent `AGENTS.md` et `.claude/agents/`.
  `project-hg/PROMPT.md` a été remplacé par la version complète du prompt (celle de la racine du dépôt).
- **Hook git** : le dépôt git a sa racine au-dessus de `project-hg/`, donc l'activation est
  `git config core.hooksPath project-hg/.githooks` (le hook est bien dans `.githooks/pre-commit`).
- **Anti-slop** : l'installateur `npx antislop-ai` est uniquement interactif (pas d'option pour
  répondre aux questions). Installé à la place avec `npx skills add miqdadbadjuber/anti-slop`, qui,
  d'après son README, copie exactement les mêmes dossiers (6 skills, dans ce projet).
- **Caveman** : la CLI `npx @caveman-ai/cli` active d'office six parties au niveau global (voix
  courte pour toutes les réponses, proxy de compression, choix automatique du modèle, télémétrie).
  Cela contredit la consigne (caveman seulement en interne, grille S/M/L choisie par chef-de-projet,
  réponses en français soigné). Seul le skill est installé dans le projet (`caveman`,
  `caveman-compress`, `caveman-help`) ; les 19 autres skills du paquet ont été retirés pour économiser
  le contexte. Pour la CLI complète : `npx @caveman-ai/cli@latest`, puis `caveman off auto`,
  `caveman off browse`, `caveman telemetry off` (voir son README).
- **UI UX Pro Max** : son installateur ajoute aussi `design`, `design-system`, `brand`, `ui-styling`,
  `banner-design` et `slides`. Conservés tels quels ; seul `ui-ux-pro-max` sert au projet.
- **Taste Skill** : installé via `npx skills` (dossier `.agents/skills/`, lien symbolique dans
  `.claude/skills/`). Même chose pour `find-skills`, `diagram-design`, anti-slop et caveman.
- **Status line** : Claude Code fournit les limites réelles du forfait pour 5 heures et 7 jours
  (`rate_limits.five_hour`, `rate_limits.seven_day`), mais pas pour une journée. La barre
  « Semaine » utilise la limite réelle quand elle existe ; la barre « Jour » est toujours calculée
  depuis les journaux locaux ; la fenêtre de 5 h est affichée en plus dans l'en-tête.
  Les tokens comptés incluent la lecture de cache, qui pèse lourd : ajuste le budget dans
  `.claude/token-budget.json` selon ton usage réel.
- **Tableau de bord** : il ne peut pas lire `~/.claude` depuis le navigateur ; la status line écrit
  donc un résumé dans `outils/dashboard/tokens.json`.
- **Agents** : modèle par défaut `sonnet` et effort `medium` pour les six agents ; la grille S/M/L
  ajuste chaque appel. Les agents ont reçu les outils `Bash` (pour les scripts des skills) et `Skill`.

## 🔁 Placeholders à remplacer

- **Image-to-Code** : l'URL du dépôt n'a pas été fournie dans le prompt (`[COLLE ICI L'URL DU DÉPÔT]`).
  Le skill n'est pas installé.
