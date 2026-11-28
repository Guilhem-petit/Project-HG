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

Le cahier des charges complet est dans [`PROMPT.md`](PROMPT.md).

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
├── assets/img/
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
chef-de-projet → coach-expert (contenu) → designer-ui (maquette)
             → dev-frontend (code) → seo-marketing (textes, SEO) → qa-testeur (validation)
```

## Règles communes à tous les agents

1. **Contenu original** : ne jamais copier un site, un programme ou un texte existant.
2. **Sécurité du pratiquant** : pas de promesse de résultat chiffrée ni de conseil médical.
   Un avertissement santé (consulter un médecin avant de reprendre le sport) figure sur le site.
3. **Pas de dépendance externe** sans accord explicite.
4. **Placeholders explicites** pour images, prix, témoignages et liens d'achat
   (ex. `<!-- IMAGE : athlète en sprint -->`, `PRIX_GUIDE_SECHE`).
5. **Petits commits** avec message clair en français (`feat: ajoute le QCM`, `fix: menu mobile`).
6. **Accessibilité** : contrastes suffisants, `alt` sur les images, navigation au clavier.
7. Toute modification passe par `qa-testeur` avant d'être considérée comme terminée.
