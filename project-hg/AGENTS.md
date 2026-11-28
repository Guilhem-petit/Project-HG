# AGENTS.md — Projet HG

Site de coaching sportif (musculation + running) pour aider les gens à se remettre en forme.
Ce fichier décrit l'équipe d'agents IA du projet et les règles communes. Il est lu
automatiquement par la plupart des assistants de code (Claude Code, Codex, Cursor, Copilot…).
Les définitions détaillées de chaque agent sont dans `.claude/agents/`.

## Le projet en bref

- **Objectif** : orienter chaque visiteur vers le programme adapté à son profil, puis
  l'amener à acheter un guide ou réserver un coaching.
- **Public** : débutants qui se remettent en forme ET sportifs confirmés qui veulent performer.
- **Langue** : français. Ton motivant, direct, bienveillant, sans jargon inutile.
- **Point fort à mettre en avant partout** : l'adaptation de l'entraînement à son sport.

### Fonctionnalités
1. **QCM « Quel athlète es-tu ? »** → 4 profils : Hybride, Mobilité, Force, Endurance
2. **Morpho-anatomie** → variantes d'exercices selon la morphologie
3. **Guides** → Guide Sèche, Guide Prise de masse
4. **Coaching Explosivité** → produire sa force au moment X ; volets salle et hors salle (piscine, sprint)
5. **Adaptation à ton sport** (mise en avant) → qualités prioritaires et semaine type par sport
6. **Contact / Réservation**

Le cahier des charges complet et à jour est dans [`CAHIER_DES_CHARGES.md`](CAHIER_DES_CHARGES.md)
(il part de [`PROMPT.md`](PROMPT.md)). L'état du projet est dans [`ETAT_PROJET.md`](ETAT_PROJET.md).
La référence visuelle unique est [`DESIGN.md`](DESIGN.md).

## Stack technique

- HTML5 + CSS3 + JavaScript vanilla, sans framework ni dépendance externe
- Responsive mobile-first
- Contenu (questions du QCM, sports, variantes morpho) dans des objets JS séparés de la logique (`js/data/`)
- Code commenté en français

## Arborescence cible

```
/
├── index.html
├── pages/            quiz.html, morpho.html, guides.html, explosivite.html, sports.html, contact.html
├── css/style.css
├── js/
│   ├── main.js       navigation, animations
│   ├── quiz.js       logique du QCM
│   ├── morpho.js     outil morpho-anatomie
│   └── data/         quiz-data.js, sports-data.js, morpho-data.js
├── assets/img/       visuels Canvas Design (couvertures, profils, Open Graph)
├── docs/             schémas (architecture, parcours, équipe), rapports QA et SEO
├── outils/dashboard/ tableau de bord interne des agents (jamais lié depuis le site)
├── DESIGN.md, ETAT_PROJET.md, CAHIER_DES_CHARGES.md
├── AGENTS.md
├── PROMPT.md
└── .claude/agents/   définitions des agents
```

## L'équipe d'agents

| Agent | Rôle | Intervient quand… |
|---|---|---|
| `chef-de-projet` | Découpe le travail, distribue aux autres agents, vérifie la cohérence | Toute nouvelle fonctionnalité ou demande large |
| `coach-expert` | Rédige et valide le contenu sportif (programmes, QCM, morpho, sports) | Tout texte ou donnée liée à l'entraînement |
| `designer-ui` | Charte graphique, maquettes, parcours utilisateur, CSS | Nouvelle page, refonte visuelle |
| `dev-frontend` | Écrit le HTML/CSS/JS, la logique du QCM et des outils | Implémentation de code |
| `seo-marketing` | Accroches, appels à l'action, SEO, balises meta | Textes de vente, référencement |
| `qa-testeur` | Relit, teste, vérifie accessibilité, responsive et bugs | Avant chaque commit / fin de tâche |

### Ordre de travail habituel

```
chef-de-projet → coach-expert (contenu) → designer-ui (DESIGN.md, CSS, visuels)
             → dev-frontend (code) → seo-marketing (textes, SEO) → qa-testeur (validation)
             → dev-frontend corrige chaque point bloquant → qa-testeur, jusqu'à zéro bloquant
```

## Règles communes à tous les agents

1. **Contenu original** : ne jamais copier un site, un programme ou un texte existant.
2. **Sécurité du pratiquant** : pas de promesse de résultat chiffrée ni de conseil médical.
   Un avertissement santé (consulter un médecin avant de reprendre le sport) figure sur le site.
3. **Pas de dépendance externe** sur le site publié (HTML/CSS/JS vanilla, aucun CDN). Les skills
   de `.claude/skills/` sont des outils de développement, jamais chargés par le site.
4. **Placeholders explicites** pour images, prix, témoignages et liens d'achat
   (ex. `<!-- IMAGE : athlète en sprint -->`, `PRIX_GUIDE_SECHE`).
5. **Petits commits** avec message clair en français (`feat: ajoute le QCM`, `fix: menu mobile`).
6. **Accessibilité** : contrastes suffisants, `alt` sur les images, navigation au clavier.
7. Toute modification passe par `qa-testeur` avant d'être considérée comme terminée.
8. **Rapport d'état à chaque commit, sans exception** : `ETAT_PROJET.md` (et `CAHIER_DES_CHARGES.md`
   s'il a changé) est mis à jour et inclus dans le commit. Le hook `.githooks/pre-commit` refuse
   tout commit sans `ETAT_PROJET.md`. Activation : `git config core.hooksPath project-hg/.githooks`
   depuis la racine du dépôt.
9. **Aucun tiret cadratin (—) dans les textes du site** (règle R-02 d'anti-slop).
10. **Économie de contexte** : un skill n'est chargé que quand la tâche en cours en a besoin, jamais
    tous d'un coup. `caveman` sert uniquement aux échanges internes entre agents et à la lecture de
    fichiers ; le site, les rapports, `ETAT_PROJET.md`, `CAHIER_DES_CHARGES.md` et les messages à
    l'utilisateur restent en français normal et soigné.

## Outils installés et qui s'en sert

Ordre de priorité en cas de conflit de design : **`DESIGN.md` > anti-slop > les autres**.

| Outil (dossier `.claude/skills/`) | Source | Utilisé par | Pour quoi |
|---|---|---|---|
| `ui-ux-pro-max` (+ `design`, `design-system`, `brand`, `ui-styling`, `banner-design`, `slides` installés avec lui) | nextlevelbuilder/ui-ux-pro-max-skill | designer-ui | Générer le design system de départ (pattern, palette, typo, placement des CTA) |
| Awesome DESIGN.md (`design-md/nike`, fusionné dans `DESIGN.md`) | voltagent/awesome-design-md | designer-ui → tous | Base de style sportif ; `DESIGN.md` est la référence visuelle unique |
| `design-taste-frontend` (Taste Skill) | leonxlnx/taste-skill | designer-ui, dev-frontend | Construire et finir chaque page |
| `antislop`, `antislop-ui`, `antislop-copywriting`, `antislop-human`, `antislop-layoutmobile`, `antislop-code` | miqdadbadjuber/anti-slop | tous | Filtre anti « rendu IA » : interface, textes, accessibilité, mobile, commentaires de code |
| `canvas-design` | ComposioHQ/awesome-claude-skills | designer-ui | Visuels PNG/PDF : couvertures des guides, visuels des 4 profils, image Open Graph |
| Image-to-Code | **URL du dépôt non fournie** | dev-frontend | Reproduire une capture ou une maquette fournie (à installer quand l'URL sera connue) |
| `web-design-guidelines` | vercel-labs/agent-skills | qa-testeur | Audit UI, accessibilité, UX après chaque page |
| `playwright-cli` (+ CLI `playwright-cli`) | microsoft/playwright-cli | qa-testeur (et dev-frontend pour vérifier) | Navigateur réel : QCM, liens, formulaire, captures 375 / 768 / 1280 px |
| `seo-audit`, `ai-seo` | coreyhaines31/marketingskills | seo-marketing | Audit SEO technique et on-page ; citations par les IA (FAQ, schema.org, `llms.txt`) |
| `caveman`, `caveman-compress`, `caveman-help` | juliusbrussee/caveman | tous (interne seulement) | Réduire les tokens des échanges internes et de la lecture de fichiers |
| `find-skills` | vercel-labs/skills | chef-de-projet | Chercher un skill quand aucune ressource ne couvre une tâche (noté dans `ETAT_PROJET.md` avant toute installation) |
| `diagram-design` | cathrynlavery/diagram-design | chef-de-projet | Schémas de `docs/` : architecture, parcours utilisateur, équipe d'agents |

## Effort des agents : grille S / M / L

Chaque agent a un modèle et un effort par défaut dans son frontmatter (`model: sonnet`,
`effort: medium`). Avant chaque délégation, `chef-de-projet` classe la tâche et choisit le modèle
et l'effort de l'appel (paramètres `model` et `effort` de l'outil Agent) :

| Niveau | Exemples | Modèle | Effort |
|---|---|---|---|
| **S** | petite correction, renommage, texte court | `haiku` | `low` |
| **M** | une page, un composant, un jeu de données | `sonnet` | `medium` |
| **L** | architecture, logique du QCM, refonte, bug difficile | `opus` | `high` |

- La description de chaque délégation commence par le niveau : `[M] Écrire la page guides`.
  Le hook du tableau de bord (`outils/dashboard/hook.py`) lit ce préfixe.
- Si un agent échoue deux fois sur la même tâche, `chef-de-projet` la reclasse au niveau supérieur.

## Outils internes

- **Status line** : `.claude/statusline.js`, déclarée dans `.claude/settings.json`. Budget modifiable
  dans `.claude/token-budget.json`.
- **Tableau de bord** : `outils/dashboard/index.html`, alimenté par les hooks Claude Code
  (`PreToolUse`/`PostToolUse` sur l'outil `Agent`, `SubagentStop`, `Stop`) qui écrivent
  `outils/dashboard/activity.json`. Lancement : `python3 -m http.server 8000` dans `project-hg/`,
  puis http://localhost:8000/outils/dashboard/
