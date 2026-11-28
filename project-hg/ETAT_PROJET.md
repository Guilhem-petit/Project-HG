# État du projet HG

**Dernière mise à jour : 28/11/2026**
**Commit : `feat: textes et SEO`**
Résumé : phase 1, étape 5 (seo-marketing, niveau M). Textes relus avec antislop-copywriting,
titles et descriptions réécrits, Open Graph et Twitter complets, 13 blocs JSON-LD (Organization,
WebSite, FAQPage, Product, Service, WebApplication, BreadcrumbList), `robots.txt`, `sitemap.xml`,
`llms.txt`, rapport dans `docs/seo/rapport-seo.md`. Contraste des bordures de champs relevé,
README complet.

## Avancement global

<!-- avancement: 23/24 -->
`[███████████████████████░] 96 %` (23 fonctionnalités terminées sur 24)

## ✅ Fonctionnalités terminées

1. **Skills installés** : `.claude/skills/` (et `.agents/skills/`), `skills-lock.json`
2. **Status line jour / semaine** : `.claude/statusline.js`, `.claude/settings.json`, `.claude/token-budget.json`
3. **Grille d'effort S / M / L** : `AGENTS.md`, `.claude/agents/*.md` (champs `model` et `effort`)
4. **Tableau de bord des agents** : `outils/dashboard/index.html`
5. **Hooks d'activité** : `outils/dashboard/hook.py`, `.claude/settings.json`, `outils/dashboard/activity.json`
6. **Hook git pre-commit** : `.githooks/pre-commit` (activé par `git config core.hooksPath project-hg/.githooks`)
7. **Rapport d'état et cahier des charges** : `ETAT_PROJET.md`, `CAHIER_DES_CHARGES.md`
8. **AGENTS.md à jour** : outils par agent, grille, règles de commit
9. **Schémas du projet** : `docs/architecture.html`, `docs/parcours-utilisateur.html`, `docs/equipe-agents.html` (générateur : `outils/schemas/generer.py`)
10. **Contenu du QCM** : `js/data/quiz-data.js` (chaque profil peut gagner : vérifié sur 200 000 parcours aléatoires, 22 à 28 % chacun)
11. **Contenu des 8 sports** : `js/data/sports-data.js`
12. **Contenu morpho-anatomie et guides** : `js/data/morpho-data.js`, `docs/contenu/guides-explosivite.md`
13. **Design system** : `DESIGN.md`, `css/style.css`, `assets/fonts/` (Big Shoulders, OFL)
14. **Structure des pages** : `docs/structure-pages.md`
15. **Visuels Canvas Design** : `assets/img/` (hero, 4 profils, 2 couvertures, Open Graph, favicon), `docs/visuels/` (philosophie, PDF des couvertures), générateur `outils/visuels/generer.py`
16. **Socle commun** (menu fixe, burger accessible au clavier, Échap, focus gardé, bandeau sport) : `js/main.js`, toutes les pages
17. **QCM « Quel athlète es-tu ? »** : `pages/quiz.html`, `js/quiz.js` (progression, retour, résultat, `localStorage` en try/catch)
18. **Adaptation à ton sport** : `pages/sports.html`, `js/sports.js` (8 sports, lien direct `sports.html#rugby`)
19. **Accueil** : `index.html` (hero, 4 profils, bloc sport orange, guides, explosivité, témoignages placeholders, FAQ)
20. **Guides et Explosivité** : `pages/guides.html`, `pages/explosivite.html`
21. **Morpho-anatomie** : `pages/morpho.html`, `js/morpho.js`
22. **Contact / Réservation** : `pages/contact.html`, `js/contact.js` (validation, erreurs sous les champs, confirmation)
23. **SEO et citations IA** : balises de toutes les pages, JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`, `docs/seo/rapport-seo.md`

## 🚧 En cours

- Étape 6 : audit qa-testeur (Web Design Guidelines, anti-slop, Playwright) et corrections

## ⏳ Reste à faire (par ordre de priorité)

Étape 1 : cadrage (chef-de-projet)
[ ] 1. Relire les trois schémas de `docs/` et les tenir à jour à chaque changement d'architecture — agent : chef-de-projet — niveau : S — fichier(s) : `docs/architecture.html`, `docs/parcours-utilisateur.html`, `docs/equipe-agents.html`

Étape 2 : contenu sportif (coach-expert)
[ ] 2. Questions et grille de score du QCM (10 questions, 4 profils, un profil garanti), descriptions des profils, programmes et guides recommandés — agent : coach-expert — niveau : L — fichier(s) : `js/data/quiz-data.js`
[ ] 3. Contenu « Adaptation à ton sport » (qualités prioritaires, erreurs fréquentes, semaine type pour 8 sports) — agent : coach-expert — niveau : M — fichier(s) : `js/data/sports-data.js`
[ ] 4. Contenu morpho-anatomie (explications et variantes pour squat, soulevé de terre, développé couché, tractions) — agent : coach-expert — niveau : M — fichier(s) : `js/data/morpho-data.js`
[ ] 5. Contenu des guides Sèche et Prise de masse, de l'Explosivité (volets salle et hors salle) et de l'avertissement santé — agent : coach-expert — niveau : M — fichier(s) : `docs/contenu/`

Étape 3 : design (designer-ui)
[ ] 6. Design system : `DESIGN.md` (fusion UI UX Pro Max, base sportive, charte) et variables de `css/style.css` — agent : designer-ui — niveau : L — fichier(s) : `DESIGN.md`, `css/style.css`
[ ] 7. Structure des pages (sections dans l'ordre) pour le QCM, Sports, Accueil, Guides, Explosivité, Morpho, Contact — agent : designer-ui — niveau : M — fichier(s) : `docs/structure-pages.md`
[ ] 8. Visuels Canvas Design : couvertures des guides, visuels des 4 profils, image Open Graph — agent : designer-ui — niveau : M — fichier(s) : `assets/img/`

Étape 4 : pages et code (dev-frontend)
[ ] 9. Socle commun : navigation fixe avec burger accessible, bandeau « Adapte ton entraînement à ton sport », animations légères — agent : dev-frontend — niveau : M — fichier(s) : `js/main.js`, `css/style.css`
[ ] 10. QCM « Quel athlète es-tu ? » : logique, barre de progression, retour, résultat, sauvegarde dans `localStorage` (try/catch) — agent : dev-frontend — niveau : L — fichier(s) : `pages/quiz.html`, `js/quiz.js`
[ ] 11. Page « Adaptation à ton sport » avec choix du sport et semaine type — agent : dev-frontend — niveau : M — fichier(s) : `pages/sports.html`, `js/sports.js`
[ ] 12. Accueil : hero, bouton « Trouve ton profil », 4 profils, bloc sport mis en avant, aperçu guides et coaching, FAQ, footer avec avertissement santé — agent : dev-frontend — niveau : M — fichier(s) : `index.html`
[ ] 13. Page Guides (Sèche, Prise de masse, liens d'achat en placeholders) — agent : dev-frontend — niveau : M — fichier(s) : `pages/guides.html`
[ ] 14. Page Coaching Explosivité (le « moment X », volets salle et hors salle, bouton de réservation) — agent : dev-frontend — niveau : M — fichier(s) : `pages/explosivite.html`
[ ] 15. Page Morpho-anatomie avec l'outil interactif — agent : dev-frontend — niveau : M — fichier(s) : `pages/morpho.html`, `js/morpho.js`
[ ] 16. Page Contact / Réservation avec validation côté client et message de confirmation — agent : dev-frontend — niveau : M — fichier(s) : `pages/contact.html`, `js/contact.js`

Étape 5 : textes et référencement (seo-marketing)
[ ] 17. Accroches, appels à l'action et textes de vente, relus avec antislop-copywriting — agent : seo-marketing — niveau : M — fichier(s) : `index.html`, `pages/*.html`
[ ] 18. SEO : titles, meta descriptions, Open Graph, schema.org (Organization, FAQPage, Product, Service), `robots.txt`, `sitemap.xml`, `llms.txt`, rapports SEO Audit et AI SEO — agent : seo-marketing — niveau : M — fichier(s) : `index.html`, `pages/*.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, `docs/seo/`

Étape 6 : qualité (qa-testeur, puis dev-frontend)
[ ] 19. Audit et tests Playwright (QCM, liens, formulaire, captures 375 / 768 / 1280 px), accessibilité, contrastes, anti-slop — agent : qa-testeur — niveau : M — fichier(s) : `docs/qa/`
[ ] 20. Corrections des points bloquants, puis nouvel audit, jusqu'à zéro bloquant — agent : dev-frontend — niveau : M — fichier(s) : `index.html`, `pages/*.html`, `css/style.css`, `js/`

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
- **Design** : DESIGN.md part du design system UI UX Pro Max (pattern Hero + preuve sociale + CTA,
  Dark Mode OLED, orange) et de `design-md/nike` (affiche en capitales, CTA pilule, cartes plates).
  Le vert d'accent proposé par UI UX Pro Max est retiré (une seule couleur d'accent demandée).
  Inter (Google Fonts) est remplacée : titres en Big Shoulders Bold (OFL, fournie avec Canvas Design,
  auto-hébergée en woff2 de 20 Ko), texte en polices système. Aucune ressource externe.
- **Taste Skill** : son kit complet (assets, photos via recherche en ligne, effets) n'est pas copié ;
  ses règles maison sont appliquées (bords égaux, une action par écran, entrée du hero, survols,
  aucune légende sous les visuels, pas d'apparition au défilement). Ses règles « pages sombres
  réservées à la tech » cèdent devant DESIGN.md (ordre de priorité demandé).
- **Visuels** : pas de photo (aucune fournie) ; 8 visuels abstraits Canvas Design générés par
  `outils/visuels/generer.py` (Pillow). Les visuels de personnes restent des emplacements nommés.
- **Étapes designer-ui et dev-frontend** : réalisées directement par la session principale en suivant
  les fiches de ces agents (et inscrites au tableau de bord), pour garder le CSS et le HTML cohérents.
- **Pages statiques** : l'en-tête et le pied de page sont écrits en HTML dans chaque page (pas
  d'injection par JavaScript) pour le référencement et le fonctionnement sans JS. Le contenu des
  fiches (QCM, sports, morpho) est rendu par JavaScript depuis `js/data/`, comme demandé.
- **Domaine** : les URL canoniques et Open Graph utilisent `https://www.projet-hg.example`
  (placeholder `DOMAINE`).
- **Contact** : le sport est prérempli depuis le dernier résultat du QCM s'il existe.
- **Contraste** : `--trait-fort` passe de `#5a606b` à `#767c89` (bordures de champs à 3,85:1 au minimum, vérifié avec le script d'antislop-human).
- **Tokens** : `outils/dashboard/tokens.json` est régénéré par la status line et n'est plus suivi par git.
- **QCM** : profil Force → guide Prise de masse ; Hybride → coaching Explosivité ; Endurance → page
  Sports ; Mobilité → guide Sèche. Égalité départagée dans l'ordre Hybride, Force, Endurance, Mobilité.
  La question du sport a 8 réponses (une par fiche sport). Durées : Sèche 8 semaines, Prise de masse 12.
- **Délégations** : les agents de `project-hg/.claude/agents/` ne sont pas chargés quand la session
  Claude Code est ouverte à la racine du dépôt (au-dessus de `project-hg/`), et leurs hooks non plus.
  Pendant cette construction, chaque agent a donc été lancé comme sous-agent généraliste avec sa fiche
  de rôle, et chaque délégation a été inscrite dans le tableau de bord avec
  `outils/dashboard/journal-manuel.sh` (même script que les hooks). Ouvre Claude Code dans
  `project-hg/` pour que les agents et les hooks soient actifs.
- **Agents** : modèle par défaut `sonnet` et effort `medium` pour les six agents ; la grille S/M/L
  ajuste chaque appel. Les agents ont reçu les outils `Bash` (pour les scripts des skills) et `Skill`.
- **Diagram Design** : option (d) « tokens collés » pour la style guide gate, sans éditer les fichiers du skill. Skin sombre : paper `#0b0c0e`, paper-2 `#15171b`, ink `#f5f5f2`, muted `#b4b8bf`, soft `#9a9fa8`, accent orange `#ff5a1f` (1 à 2 éléments focaux par schéma). Polices système uniquement, aucune ressource externe (les `<link>` Google Fonts des modèles sont retirés).

## 🔁 Placeholders à remplacer

- **Prix** : `PRIX_GUIDE_SECHE`, `PRIX_GUIDE_MASSE` (`index.html`, `pages/guides.html`)
- **Liens d'achat** : `LIEN_ACHAT_GUIDE_SECHE`, `LIEN_ACHAT_GUIDE_MASSE` (`pages/guides.html`, boutons `href="#LIEN_..."`)
- **Témoignages** : `[TÉMOIGNAGE À VENIR 1]` à `3` (`index.html`), à remplacer par de vrais avis avec accord
- **Email de contact** : `EMAIL_CONTACT` (`pages/contact.html`) ; envoi réel du formulaire à brancher (aucun backend)
- **Domaine** : `https://www.projet-hg.example` dans les canonical, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` et `llms.txt` (bloquant avant la mise en ligne)
- **Logo** : logo texte « PROJET HG » en attendant un vrai logo `[LOGO]`
- **Photos** : aucune photo réelle ; visuels abstraits Canvas Design à la place

- **Image-to-Code** : l'URL du dépôt n'a pas été fournie dans le prompt (`[COLLE ICI L'URL DU DÉPÔT]`).
  Le skill n'est pas installé.
