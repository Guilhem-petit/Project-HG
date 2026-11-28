# Rapport SEO et AI SEO, Projet HG

Date : 28 novembre 2026. Périmètre : les 7 pages du site, `robots.txt`, `sitemap.xml`, `llms.txt`. Domaine utilisé partout : `https://www.projet-hg.example` (placeholder).

## 1. Récapitulatif par page

| Page | title | Long. | meta description | Long. | h1 | Points corrigés |
|---|---|---|---|---|---|---|
| `index.html` | Programme musculation et running adapté à ton sport | HG | 56 | Programme de musculation et de running adapté à ton sport et à ta morphologie. Fais le QCM gratuit pour trouver ton profil d'athlète et ta semaine type. | 152 | Ton entraînement, taillé pour ton sport | Titre raccourci (62 à 56) avec « programme musculation et running » ; description plus riche en mots-clés ; og:image:alt, balises Twitter ; JSON-LD Organization, WebSite, FAQPage. |
| `pages/quiz.html` | QCM : quel athlète es-tu ? Ton programme | Projet HG | 52 | 10 questions pour trouver ton profil d'athlète (Hybride, Mobilité, Force ou Endurance) et le programme de musculation adapté. Gratuit, 3 minutes. | 145 | Quel athlète es-tu ? | Titre avec « ton programme » ; description reformulée (≤ 155) ; og:image:alt, Twitter ; JSON-LD BreadcrumbList et WebApplication. |
| `pages/sports.html` | Préparation physique par sport : running, foot | Projet HG | 58 | Préparation physique et musculation pour running, football, rugby, natation, basket, combat, tennis : qualités clés, erreurs à éviter, semaine type. | 148 | Ton sport décide de ton entraînement | Titre et description orientés « préparation physique » et sports ; og:image:alt, Twitter ; BreadcrumbList. |
| `pages/morpho.html` | Morpho-anatomie : adapte squat et soulevé | Projet HG | 53 | Fémurs, bras, buste, mobilité : découvre les variantes de squat, soulevé de terre, développé couché et tractions adaptées à ta morphologie. | 139 | Ton corps, tes variantes | Titre avec squat et soulevé ; lien interne vers la page sports ; og:image:alt, Twitter ; BreadcrumbList. |
| `pages/guides.html` | Guides Sèche et Prise de masse en PDF | Projet HG | 49 | Guide Sèche (8 semaines) et guide Prise de masse (12 semaines) : programme de musculation semaine par semaine, récupération et tableaux de suivi. | 145 | Sèche ou prise de masse | Titre « en PDF », description avec « programme de musculation » ; phrase d'intro sans négation en queue ; og:image:alt, Twitter ; BreadcrumbList et 2 Product (sans offre). |
| `pages/explosivite.html` | Coaching explosivité : sprint, saut, plongeon | Projet HG | 57 | Sprint, saut, changement de direction, plongeon : entraîne ton explosivité et produis ta force au bon moment. Séances types en salle et sur le terrain. | 151 | Ta force au moment X | Mot-clé « explosivité » en tête du titre et de la description ; lien interne vers la page sports ; og:image:alt, Twitter ; BreadcrumbList et Service. |
| `pages/contact.html` | Contact et réservation d'un coaching | Projet HG | 48 | Réserve ton coaching Explosivité ou pose ta question sur les guides. Indique ton sport et ton objectif, on te répond par email. | 127 | Parlons de ton entraînement | Titre et description inchangés (déjà conformes) ; « dans les meilleurs délais » remplacé par « dès que possible » ; og:image:alt, Twitter ; BreadcrumbList. |

Les 7 pages ont un seul h1 et une hiérarchie sans saut (vérifiée sur le DOM rendu, contenus générés par JavaScript compris). Canonical et Open Graph étaient déjà présents et corrects ; ont été ajoutés `og:image:alt`, `twitter:title`, `twitter:description` et `twitter:image`.

## 2. Relecture des textes (antislop-copywriting)

Les textes étaient déjà propres (aucun tiret cadratin ou demi-cadratin, pas de promesse chiffrée, boutons « verbe + objet »). Seules quatre retouches ont été faites :

- `pages/guides.html` : « Pas de régime extrême, pas de promesse de résultat : ... » devient « Aucun régime extrême ni promesse de résultat : ... » (négation en queue).
- `pages/contact.html` : « dans les meilleurs délais » devient « dès que possible » (formule creuse).
- `js/data/quiz-data.js` : « le cadre idéal pour reprendre » devient « un cadre simple pour reprendre » (structure des objets inchangée, chargement vérifié avec node).
- Deux liens internes ajoutés dans des phrases existantes (`explosivite.html`, `morpho.html`).

Placeholders conservés tels quels : `PRIX_GUIDE_SECHE`, `PRIX_GUIDE_MASSE`, `LIEN_ACHAT_GUIDE_*`, `[TÉMOIGNAGE À VENIR n]`, `EMAIL_CONTACT`. Les 6 questions de la FAQ n'ont pas été modifiées, car elles sont reprises à l'identique dans le JSON-LD.

## 3. Données structurées ajoutées (JSON-LD dans le `<head>`)

| Page | Types |
|---|---|
| `index.html` | Organization (nom, url, logo, description), WebSite, FAQPage (6 questions et réponses extraites du HTML visible, donc identiques) |
| `pages/guides.html` | BreadcrumbList, 2 × Product (Guide Sèche, Guide Prise de masse) sans `offers` ni prix |
| `pages/explosivite.html` | BreadcrumbList, Service (Coaching Explosivité) |
| `pages/quiz.html` | BreadcrumbList, WebApplication (le QCM, gratuit) |
| `pages/sports.html`, `morpho.html`, `contact.html` | BreadcrumbList |

Aucune donnée inventée : pas d'avis, de note, d'adresse, de téléphone ni de réseau social. Les 13 blocs ont été parsés avec `json.loads` (valides) et rechargés dans Chromium sans erreur.

## 4. Fichiers d'exploration

- `robots.txt` : `Allow: /`, `Disallow: /outils/` et `/docs/`, déclaration du sitemap.
- `sitemap.xml` : les 7 pages, jamais `outils/` ni `docs/`.
- `llms.txt` (format llmstxt.org) : titre, résumé, avertissement santé et une phrase par page.

## 5. Résultats SEO Audit

| Point | État |
|---|---|
| Titles uniques, entre 48 et 57 caractères | ✅ OK |
| Meta descriptions uniques, entre 127 et 152 caractères | ✅ OK |
| Un seul h1 par page, hiérarchie sans saut | ✅ OK |
| Canonical auto-référent et Open Graph complets | ✅ OK |
| Alt sur toutes les images, dimensions width/height renseignées | ✅ OK |
| Maillage interne (menu, pied de page, CTA croisés) | ✅ OK |
| robots.txt, sitemap.xml cohérents avec les canonicals | ✅ OK |
| Mots-clés naturels : programme musculation, préparation physique, explosivité, running | ✅ OK |
| « musculation pour footballeur », « reprise du sport » : présents seulement dans le contenu généré par JS (fiches sport) ou la FAQ | ⚠️ à améliorer (voir §7) |
| Pages `quiz` et `sports` : le contenu principal est rendu par JavaScript, donc peu de texte statique indexable | ⚠️ à améliorer |
| Domaine `.example` : rien n'est indexable tant que le vrai domaine n'est pas en place | ❌ bloquant avant mise en ligne |
| Image Open Graph `og-image.png` : à vérifier en 1200 × 630 une fois le domaine réel branché | ⚠️ à améliorer |

## 6. Résultats AI SEO

Ce qui rend le site citable par ChatGPT, Perplexity et les AI Overviews :
- une FAQ visible de 6 questions avec réponses courtes et autonomes, doublée d'un FAQPage ;
- Organization, WebSite, Service, Product et BreadcrumbList qui décrivent clairement qui fait quoi ;
- un `llms.txt` et un `robots.txt` qui n'interdisent aucun robot d'IA ;
- un HTML propre, sans CDN, lisible sans JavaScript pour l'accueil, les guides, l'explosivité et le contact ;
- un ton factuel, sans promesse chiffrée, avec des listes et des tableaux faciles à extraire (séances types).

Ce qui manque :
- de vraies preuves externes : avis réels, mentions, profils sociaux, nom et visage du coach (page « À propos » avec parcours réel) ;
- des contenus longs et sourcés (articles, études citées) : un site de sept pages reste peu cité ;
- le prix réel et le lien d'achat (le Product n'a volontairement pas d'`offers`) ;
- les fiches sport et les résultats du QCM en HTML statique : aujourd'hui ils n'existent que dans `js/data/sports-data.js` et sont rendus côté client, donc invisibles pour la plupart des robots d'IA.

## 7. Actions restantes pour le propriétaire

1. Choisir et acheter le vrai domaine, puis remplacer `https://www.projet-hg.example` dans tous les canonicals, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` et `llms.txt`.
2. Déclarer le site dans Google Search Console et Bing Webmaster Tools, soumettre `sitemap.xml`, vérifier l'indexation.
3. Tester chaque page avec le Rich Results Test et le Schema Markup Validator.
4. Publier de vrais témoignages (avec accord) puis ajouter Review/AggregateRating seulement s'ils sont réels.
5. Renseigner les prix et liens d'achat, puis ajouter `offers` aux deux Product.
6. Renseigner `EMAIL_CONTACT` et brancher un vrai envoi du formulaire.
7. Ajouter une page « À propos » (coach, parcours, diplômes réels) et les profils sociaux dans `sameAs`.
8. Envisager des pages statiques par sport (par exemple « musculation pour footballeur ») pour cibler ces requêtes et sortir du rendu uniquement JavaScript.
9. Mettre à jour `lastmod` du sitemap à chaque modification.
