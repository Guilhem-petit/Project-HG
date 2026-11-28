# Cahier des charges : Projet HG

Version du 28/11/2026 (fin de la phase 1 : toutes les fonctionnalités F1 à F9 sont livrées et validées par qa-testeur). Ce document part de `PROMPT.md` et évolue avec les décisions prises
(voir aussi « Choix faits » dans `ETAT_PROJET.md`).

## 1. Contexte

Projet HG est un site de coaching sportif (musculation et running) qui aide les gens à se remettre
en forme. Il oriente chaque visiteur vers le programme adapté à son profil, puis l'amène à acheter
un guide ou à réserver un coaching. Point fort de la marque, mis en avant partout : l'adaptation de
l'entraînement à son sport.

## 2. Cible

- Débutants qui reprennent le sport après une pause, sans repères.
- Sportifs confirmés (running, sports collectifs, natation, combat, raquette) qui veulent performer.

## 3. Objectifs

1. Faire passer le visiteur de l'accueil au QCM en un clic.
2. Lui donner un profil (Hybride, Mobilité, Force, Endurance) et un programme recommandé.
3. L'amener en un clic du résultat du QCM vers l'achat d'un guide ou la réservation d'un coaching.
4. Faire comprendre que l'entraînement s'adapte à son sport et à sa morphologie.

## 4. Fonctionnalités et critères d'acceptation

| # | Fonctionnalité | Page / fichiers | Critères d'acceptation |
|---|---|---|---|
| F1 | Accueil | `index.html` | Hero avec accroche et bouton « Trouve ton profil » vers le QCM ; 4 profils en cartes ; bloc « Adapte ton entraînement à ton sport », le plus visible de la page ; aperçu des guides et du coaching explosivité ; témoignages en placeholders identifiables ; FAQ spécifique ; footer avec avertissement santé |
| F2 | QCM « Quel athlète es-tu ? » | `pages/quiz.html`, `js/quiz.js`, `js/data/quiz-data.js` | 8 à 12 questions à choix (objectif, niveau, fréquence, sport, matériel, raideurs, effort court ou long…) ; barre de progression ; bouton retour ; score vers 4 profils ; **un profil renvoyé quelles que soient les réponses** ; résultat avec description, points forts, axes de progression, programme et guide recommandés, bouton d'action ; résultat dans `localStorage` (dans un `try/catch`) ; avertissement santé visible |
| F3 | Morpho-anatomie | `pages/morpho.html`, `js/morpho.js`, `js/data/morpho-data.js` | Explication (fémurs, bras, buste, mobilité hanches, épaules, chevilles) ; outil interactif qui affiche des variantes adaptées pour squat, soulevé de terre, développé couché, tractions, avec une courte explication chacune |
| F4 | Guides | `pages/guides.html` | Guide Sèche et Guide Prise de masse avec couvertures Canvas Design ; public, contenu, durée, prix (placeholder), bouton d'achat (lien fictif identifiable) |
| F5 | Coaching Explosivité | `pages/explosivite.html` | Le « moment X » (départ de sprint, saut, changement de direction, plongeon) ; volet salle (pliométrie, balistique, vitesse sous charge) et volet hors salle (sprint, piscine, terrain) avec une séance type chacun ; bouton « Réserver un coaching » |
| F6 | Adaptation à ton sport (mise en avant) | `pages/sports.html`, `js/sports.js`, `js/data/sports-data.js` | Bandeau ou bouton vers la page sur toutes les pages ; choix du sport : running, football, rugby, natation, basket, sports de combat, tennis, autre ; pour chaque sport : qualités prioritaires, erreurs fréquentes, semaine type musculation + pratique |
| F7 | Contact / Réservation | `pages/contact.html`, `js/chat.js` | Chat avec l'administrateur « Projet HG » à la place du formulaire mail (voir F13) ; visiteur non connecté : invitation à se connecter ou créer un compte |
| F8 | SEO et citations IA | toutes les pages, `robots.txt`, `sitemap.xml`, `llms.txt` | `<title>` ≤ 60 caractères, meta description ≤ 155, un seul h1, hiérarchie des titres, Open Graph, données structurées schema.org (Organization, FAQPage, Product, Service), FAQ structurées |
| F9 | Outillage interne | `.claude/`, `outils/dashboard/`, `.githooks/` | Status line jour / semaine ; tableau de bord rafraîchi toutes les 5 s ; hook git qui refuse un commit sans `ETAT_PROJET.md` |
| F10 | Comptes utilisateurs | `pages/compte.html`, `js/compte.js`, `js/main.js` (avatar), `serveur/serveur.py` | Inscription email + mot de passe (8 caractères min.) ; code à 6 chiffres envoyé par mail (10 min, 5 essais, renvoi après 1 min) ; connexion email + mot de passe ; mot de passe haché (scrypt), jamais en clair ; un fichier par compte dans `serveur/donnees/utilisateurs/`, hors git ; avatar vide en haut à droite de chaque page : non connecté → « Se connecter » et « Créer un compte », connecté → mail, « Mon compte » et « Me déconnecter » |
| F11 | Calendrier d'entraînement | `pages/calendrier.html`, `js/calendrier.js`, `js/data/seances-data.js`, `serveur/serveur.py` | Réservé aux comptes connectés ; grille du mois (lundi en premier), mois précédent / suivant, retour à aujourd'hui, flèches du clavier ; ajout, modification et suppression d'une séance (type, distance en km pour course, vélo, natation, durée, note) ; jour coloré selon le type de séance, pastilles si plusieurs types ; résumé du mois (séances, km, temps) ; enregistré côté serveur (`serveur/donnees/calendriers/`) et retrouvé à chaque connexion |
| F12 | Profil : nom et photo | `pages/compte.html`, `js/compte.js`, `js/main.js`, `serveur/serveur.py` | Nom d'utilisateur modifiable (2 à 30 caractères, « Projet HG » interdit) ; photo importée (JPEG, PNG, WebP), recadrée en carré 256 × 256 dans le navigateur, retirable ; la photo remplace la silhouette de l'avatar en haut à droite |
| F13 | Chat avec l'administrateur | `pages/contact.html`, `js/chat.js`, `serveur/serveur.py` | Tout utilisateur connecté écrit à « Projet HG » (questions, coaching, entraînements) ; l'admin se connecte avec l'identifiant « Projet HG », voit la liste des conversations (nom, photo, dernier message, non lus) et répond ; séparateurs de jour, heure, « Lu » ; nouveaux messages vérifiés toutes les 5 s sur la page, pastille de non-lus sur l'avatar ; conversations enregistrées par utilisateur côté serveur |

## 5. Contraintes techniques

- Site : HTML5, CSS3, JavaScript vanilla ; aucun framework, aucune dépendance, aucun CDN, aucune
  police ni image chargée depuis un autre site.
- Arborescence : `index.html`, `pages/`, `css/`, `js/`, `js/data/`, `assets/img/` pour le site ;
  `outils/` pour les outils internes ; `docs/` pour les schémas et rapports.
- Le contenu (questions, profils, sports, variantes morpho) est dans `js/data/*.js`, sous forme
  d'objets faciles à modifier sans toucher à la logique.
- Mobile-first, menu fixe, burger accessible au clavier (`aria-expanded`, Échap pour fermer).
- Accessibilité WCAG AA : contrastes, `alt`, labels visibles, focus visible, cibles de 44 px.
- Animations légères, désactivées avec `prefers-reduced-motion`.
- Code commenté en français ; chaque fichier complet.
- Le site fonctionne ouvert via `python3 -m http.server 8000` depuis `project-hg/`, sauf les comptes et le
  calendrier, qui demandent `python3 serveur/serveur.py` (Python standard, sans dépendance).

## 6. Charte graphique

Référence unique : `DESIGN.md` (fusion du design system UI UX Pro Max, du DESIGN.md sportif
choisi dans Awesome DESIGN.md et de la charte du projet).
- **Fond blanc cassé (`#f4f3ef`), texte noir, rendu sobre et épuré** (décision du propriétaire du 28/11/2026, qui remplace le fond sombre du prompt initial). **Une seule** couleur d'accent : orange brûlé `#b13a0a`.
- Titres en typographie grasse, en capitales, polices système (aucune police externe).
- Boutons en pilule, une action principale par écran.

## 7. Règles de contenu

- Français, tutoiement. Ton motivant, direct, bienveillant, sans jargon.
- Contenu 100 % original.
- Avertissement santé (consulter un médecin avant de reprendre, surtout en cas de douleur ou
  d'antécédents) dans le footer et sur la page du QCM.
- Aucune promesse chiffrée, aucun conseil médical, aucun dosage de compléments.
- Prix, témoignages et liens d'achat : placeholders clairement identifiables (`PRIX_GUIDE_SECHE`,
  `[TÉMOIGNAGE À VENIR]`, `LIEN_ACHAT_GUIDE_SECHE`).
- Aucun chiffre sans source (règle anti-slop R-17) ; aucun tiret cadratin dans les textes (R-02).

## 8. Outils utilisés

Voir le tableau « Outils installés et qui s'en sert » dans `AGENTS.md` : UI UX Pro Max,
Awesome DESIGN.md, Taste Skill, anti-slop, Canvas Design, Web Design Guidelines, Playwright CLI,
SEO Audit, AI SEO, Caveman, Find Skills, Diagram Design. Image-to-Code : URL à fournir.

## 9. Planning par phases

| Phase | Contenu | Commit |
|---|---|---|
| 0 | Outillage, agents, status line, tableau de bord, rapport d'état | `chore: outillage, agents, status line et tableau de bord` |
| 1.1 | Découpage et schémas (chef-de-projet) | `docs: découpage du travail et schémas` |
| 1.2 | Contenu sportif `js/data/` (coach-expert) | `feat: ajoute le contenu sportif` |
| 1.3 | `DESIGN.md`, CSS, structure, visuels (designer-ui) | `feat: ajoute le design system et les visuels` |
| 1.4 | HTML et JavaScript des 7 pages (dev-frontend) | `feat: ajoute les pages et le QCM` |
| 1.5 | Textes, SEO Audit, AI SEO (seo-marketing) | `feat: textes et SEO` |
| 1.6 | Audit, tests Playwright, corrections (qa-testeur, dev-frontend) | `fix: corrections QA` |
| Fin | Vérification finale, README | `docs: vérification finale et README` |

## 10. Décisions prises en cours de projet

- Police d'affiche Big Shoulders (OFL) auto-hébergée ; texte en polices système.
- Visuels abstraits Canvas Design (philosophie « Trajectoire ») en l'absence de photos.
- QCM : 10 questions, grille équilibrée (29 points max par profil), départage Hybride > Force > Endurance > Mobilité.
- Passage au fond blanc et texte noir, sobre et épuré (28/11/2026), puis blanc cassé `#f4f3ef` moins éblouissant ; accent orange brûlé `#b13a0a` pour garder le contraste AA.
- Boutons en pilule (DESIGN.md) malgré la réserve d'anti-slop R-11 : à confirmer par le propriétaire.
- Domaine placeholder `https://www.projet-hg.example` à remplacer avant la mise en ligne.
- Comptes et calendrier (28/11/2026) : petit serveur Python sans dépendance plutôt qu'un service externe ;
  inscription vérifiée par code mail, connexion ensuite par mot de passe ; données dans des fichiers JSON
  par utilisateur, exclus de git ; sessions de 7 jours qui survivent au redémarrage du serveur.
- Chat et profil (28/11/2026) : le formulaire mail de la page Contact est remplacé par un chat avec
  l'administrateur « Projet HG » ; mot de passe admin jamais écrit dans le code (création par
  `--creer-admin`, stockage haché) ; rafraîchissement par interrogation toutes les 5 s, sans WebSocket.
