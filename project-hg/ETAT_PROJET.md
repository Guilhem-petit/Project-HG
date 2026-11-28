# État du projet HG

**Dernière mise à jour : 28/11/2026**
**Commit : `chore: activity.json n'est plus suivi par git`**
Résumé : ajout de la page `pages/compte.html` (inscription, code à 6 chiffres reçu par mail,
connexion, déconnexion) et d'un petit serveur Python sans dépendance, `serveur/serveur.py`.
Un fichier par compte dans `serveur/donnees/utilisateurs/<email>.json`, mot de passe haché
(scrypt), dossier exclu de git. Mode d'emploi dans `serveur/README.md`.
Avatar de profil vide en haut à droite de chaque page (`js/main.js`) : un clic ouvre un panneau
qui invite à se connecter, ou affiche le mail du compte connecté avec la déconnexion.
Nouvel onglet **Calendrier** (`pages/calendrier.html`) : chaque utilisateur note ses séances (type,
km, durée, note), les jours se colorent selon le type, résumé du mois ; enregistré par compte dans
`serveur/donnees/calendriers/`. Les sessions survivent désormais au redémarrage du serveur.
Profil : nom d'utilisateur et photo importée (visible dans l'avatar). Page Contact : chat avec
l'administrateur « Projet HG » à la place du formulaire mail ; l'admin voit toutes les conversations
et répond ; pastille de messages non lus sur l'avatar.

## Avancement global

<!-- avancement: 28/28 -->
`[████████████████████████████] 100 %` (28 fonctionnalités terminées sur 28)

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
24. **Validation QA, zéro bloquant** : `docs/qa/rapport-qa.md`, `docs/qa/captures/` (21 captures + résultat du QCM + menu)
25. **Comptes utilisateurs et avatar de profil** : `pages/compte.html`, `js/compte.js`, `js/main.js` (avatar), `serveur/serveur.py`, `serveur/README.md` (parcours serveur testé en entier ; avatar testé dans Chrome sans écran dans les deux états ; règle CSS globale `[hidden]` ajoutée)
26. **Calendrier d'entraînement** : `pages/calendrier.html`, `js/calendrier.js`, `js/data/seances-data.js`, routes `/api/seances…` de `serveur/serveur.py` (testé dans Chrome : ajout, modification, suppression, clavier, changement de mois, 375 / 1024 / 1280 px, persistance après redémarrage)
27. **Profil : nom et photo** : `pages/compte.html`, `js/compte.js`, `js/main.js`, routes `/api/profil…` et `/api/photo` (testé dans Chrome : nom refusé « Projet HG », import d'une image PNG recadrée, avatar mis à jour)
28. **Chat avec l'administrateur** : `pages/contact.html`, `js/chat.js` (remplace `js/contact.js`), routes `/api/messages…` et `/api/conversations`, compte admin créé par `--creer-admin` (testé dans Chrome : échange utilisateur ↔ admin, non-lus, « Lu », 375 / 1280 px ; contrôles d'accès vérifiés)

## 🚧 En cours

- Rien : les 28 fonctionnalités prévues sont terminées.

## ⏳ Reste à faire (par ordre de priorité)

1. **Remplacer le domaine** `https://www.projet-hg.example` par le vrai domaine (canonical, Open Graph,
   JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`) : bloquant avant la mise en ligne.
2. **Renseigner les prix et liens d'achat** (`PRIX_GUIDE_*`, `LIEN_ACHAT_GUIDE_*`), puis ajouter `offers`
   aux données Product de `pages/guides.html`.
3. **Brancher l'envoi du formulaire** (service d'email ou backend) et renseigner `EMAIL_CONTACT`.
   Le serveur `serveur/serveur.py` sait déjà envoyer des mails (SMTP) : réutilisable pour le contact.
   **Comptes** : configurer le SMTP (`HG_SMTP_*`, voir `serveur/README.md`), choisir un hébergeur Python
   avec HTTPS, puis passer la page compte en revue QA dans un navigateur réel.
4. **Publier de vrais témoignages** (avec accord) à la place des 3 placeholders de l'accueil.
5. **Trancher le conflit « pilules »** : DESIGN.md impose des boutons et puces en pilule, anti-slop
   (R-11) déconseille de tout arrondir ainsi. DESIGN.md a été suivi (ordre de priorité demandé) ;
   à confirmer ou changer.
6. **SEO** : pages statiques par sport (ex. « musculation pour footballeur ») pour plus de texte
   indexable ; Search Console, Bing Webmaster, test des résultats enrichis ; page « À propos » avec `sameAs`.
7. **Fournir l'URL du dépôt Image-to-Code** pour l'installer (dev-frontend).
8. **Logo et photos réelles** quand ils existent (`[LOGO]`, emplacements de photos).
9. **Ajuster le budget de tokens** dans `.claude/token-budget.json` (le budget par défaut est très en
   dessous de la consommation réelle, lectures de cache comprises).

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
- **Activité des agents** : `outils/dashboard/activity.json` est réécrit par les hooks à chaque tâche ; il n'est plus suivi par git
  (sinon le hook pre-commit bloquait sur un simple horodatage). Il est recréé automatiquement s'il manque.
- **Moniteur terminal** : `outils/moniteur.py` (Python standard, réutilise `.claude/statusline.js` pour les jauges).
  Il ne voit que l'activité des sessions Claude Code lancées sur la même machine.
- **Thème clair (v2)** : fond blanc cassé `#f4f3ef`, sections `#ebeae5`, texte `#111111`, texte
  secondaire `#55595f`, accent `#b13a0a` avec texte blanc dessus, bordures de champs `#767b84` (contrastes vérifiés avec
  antislop-human). Les schémas de `docs/` restent en sombre (outils internes).
- **Corrections QA** : en-tête opaque (le `backdrop-filter` rognait le menu mobile), lien du bandeau à
  44 px, tableaux de séances défilables au clavier (`role="region"`, `tabindex="0"`), `color-scheme: dark`,
  `touch-action: manipulation`, titres équilibrés, bouton d'envoi pleine largeur sur mobile, CTA
  « Voir les séances Explosivité ». Les CTA « Je découvre le guide… » du QCM sont gardés (verbe + objet).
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
