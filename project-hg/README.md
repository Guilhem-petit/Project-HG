# Projet HG : site de coaching musculation et running

Site statique (HTML, CSS, JavaScript vanilla, aucune dépendance) qui oriente chaque visiteur vers
le programme adapté à son profil : QCM « Quel athlète es-tu ? », adaptation de l'entraînement à
son sport, morpho-anatomie, guides Sèche et Prise de masse, coaching Explosivité, contact.

| Fichier | Rôle |
|---|---|
| `ETAT_PROJET.md` | État du projet, mis à jour à chaque commit (avancement, reste à faire, placeholders) |
| `CAHIER_DES_CHARGES.md` | Cahier des charges complet et à jour |
| `DESIGN.md` | Référence visuelle unique (couleurs, typographie, composants) |
| `AGENTS.md` | Équipe d'agents IA, règles communes, outils, grille d'effort S/M/L |
| `PROMPT.md` | Prompt d'origine du projet |

## Lancer le site

Depuis ce dossier (`project-hg/`) :

```bash
python3 -m http.server 8000
```

Puis ouvre http://localhost:8000/ dans ton navigateur.

## Lancer le tableau de bord des agents

Avec le même serveur, ouvre http://localhost:8000/outils/dashboard/

Il affiche chaque agent (statut, tâche, niveau S/M/L, modèle, tokens), la frise des délégations,
l'avancement lu dans `ETAT_PROJET.md`, la consommation de tokens et les schémas de `docs/`.
Il se rafraîchit toutes les 5 secondes. Il n'est jamais lié depuis le site public.

Ses données viennent :
- de `outils/dashboard/activity.json`, écrit par les hooks Claude Code déclarés dans
  `.claude/settings.json` (`PreToolUse` et `PostToolUse` sur l'outil `Agent`, `SubagentStop`, `Stop`) ;
- de `outils/dashboard/tokens.json`, écrit par la status line.

Pour que les agents de `.claude/agents/` et ces hooks soient actifs, ouvre Claude Code **dans ce
dossier** (`cd project-hg && claude`). Sans hooks, `outils/dashboard/journal-manuel.sh` permet
d'inscrire une délégation à la main.

## Suivre les agents et les tokens en direct dans le terminal

Ouvre deux terminaux dans `project-hg/` :

```bash
claude
```

```bash
python3 outils/moniteur.py
```

Le premier fait travailler Claude Code et ses agents, avec la barre de tokens en bas de l'écran.
Le second affiche en continu (toutes les 2 secondes) les jauges jour / semaine, chaque agent
(actif, en attente, inactif, tâche, niveau S/M/L, modèle, durée, tokens) et les dernières
délégations. Ctrl+C pour le quitter.

## Modifier le contenu

Le contenu sportif est séparé de la logique, dans `js/data/` :

| Fichier | Contenu |
|---|---|
| `js/data/quiz-data.js` | Questions du QCM, points de chaque réponse, les 4 profils (description, points forts, programme, guide recommandé) |
| `js/data/sports-data.js` | Les 8 fiches sport (qualités, erreurs fréquentes, semaine type) |
| `js/data/morpho-data.js` | Critères de morphologie et variantes d'exercices |

Modifie les textes entre guillemets, sans toucher aux noms des propriétés. Pour le QCM, chaque
réponse donne des points aux profils `hybride`, `mobilite`, `force`, `endurance` ; le profil au plus
haut score gagne, les égalités sont départagées par `ordreEgalite`.

Les textes des pages (accueil, guides, explosivité, contact) sont directement dans les fichiers
HTML. Les placeholders à remplacer (prix, liens d'achat, témoignages, email, domaine) sont listés
dans `ETAT_PROJET.md`, section « Placeholders à remplacer ».

Les visuels se régénèrent avec `python3 outils/visuels/generer.py` (Pillow) et les schémas avec
`python3 outils/schemas/generer.py`.

## Régler le budget de tokens (status line)

La status line (`.claude/statusline.js`, déclarée dans `.claude/settings.json`) affiche en
permanence dans Claude Code :

```
Opus 5.5  ·  agent : dev-frontend  ·  fenêtre 5 h : 42 %
Jour    [███████░░░░░] 58 %  120k / 200k tokens — reste 80k
Semaine [███░░░░░░░░░] 24 %  340k / 1,4M tokens — reste 1,06M
```

Vert sous 60 %, orange de 60 à 85 %, rouge au-delà. Le budget se règle dans
`.claude/token-budget.json` :

```json
{ "jour": 200000, "semaine": 1400000 }
```

- Si ton forfait Claude (Pro, Max) transmet ses limites réelles, la barre « Semaine » affiche la
  limite réelle sur 7 jours et l'en-tête la fenêtre de 5 heures. Claude Code ne fournit pas de
  limite « jour » : cette barre est toujours calculée depuis les journaux locaux
  (`~/.claude/projects/**/*.jsonl`, fuseau Europe/Paris, semaine du lundi au dimanche).
- Les tokens comptés incluent les lectures de cache, qui pèsent lourd : règle le budget d'après
  ta consommation réelle des premiers jours.
- Les totaux sont mis en cache dans `~/.cache/projet-hg-statusline.json` (appel en ~50 ms).

## Rapport d'état obligatoire à chaque commit

Le hook `.githooks/pre-commit` refuse tout commit qui n'inclut pas `ETAT_PROJET.md`. Active-le
une fois par clone, depuis la racine du dépôt git :

```bash
git config core.hooksPath project-hg/.githooks
```

(Si `project-hg/` devient la racine du dépôt : `git config core.hooksPath .githooks`.)

## Rapports

- Schémas : `docs/architecture.html`, `docs/parcours-utilisateur.html`, `docs/equipe-agents.html`
- SEO : `docs/seo/rapport-seo.md`
- QA : `docs/qa/rapport-qa.md` et captures dans `docs/qa/captures/`
