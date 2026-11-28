# Rapport QA : Projet HG

Date : 28 novembre 2026. Testeur : agent `qa-testeur`. Aucune correction n'a été faite dans le site, aucun commit.
Méthode : Chromium réel via Playwright (`playwright-cli` pour le test du lien d'évitement et du focus, scripts Node `require('playwright')` pour les parcours longs), serveur `python3 -m http.server 8000`.
Référentiels : `AGENTS.md`, `DESIGN.md`, `CAHIER_DES_CHARGES.md` section 4, skills `web-design-guidelines` (règles de `references/command.md`), `antislop` (partie 2, règles R-xx), `antislop-human`, `antislop-layoutmobile`.

## Verdict : 2 bloquants

## Tableau récapitulatif (page × largeur)

Erreurs console = erreurs et avertissements JS, plus requêtes en échec ou HTTP ≥ 400. Débordement = `scrollWidth` supérieur à la largeur. Menu = burger ouvert/fermé au clic et à Échap.

| Page | Largeur | Erreurs console | Requêtes en échec | Débordement | Menu burger | Statut |
|---|---|---|---|---|---|---|
| index | 375 | 0 | 0 | aucun (375) | s'ouvre/ferme, mais panneau de 80 px | ❌ (B1) |
| index | 768 | 0 | 0 | aucun (768) | idem | ❌ (B1) |
| index | 1280 | 0 | 0 | aucun | sans objet (nav horizontale) | ✅ |
| quiz | 375 | 0 | 0 | aucun | panneau de 80 px | ❌ (B1) |
| quiz | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| quiz | 1280 | 0 | 0 | aucun | sans objet | ✅ |
| sports | 375 | 0 | 0 | aucun | panneau de 80 px | ❌ (B1) |
| sports | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| sports | 1280 | 0 | 0 | aucun | sans objet | ✅ |
| morpho | 375 | 0 | 0 | aucun | panneau de 80 px | ❌ (B1) |
| morpho | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| morpho | 1280 | 0 | 0 | aucun | sans objet | ✅ |
| guides | 375 | 0 | 0 | aucun | panneau de 80 px | ❌ (B1) |
| guides | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| guides | 1280 | 0 | 0 | aucun | sans objet | ✅ |
| explosivite | 375 | 0 | 0 | aucun (tableau large dans `.table-defile`, défilement interne voulu) | panneau de 80 px | ❌ (B1) |
| explosivite | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| explosivite | 1280 | 0 | 0 | aucun | sans objet | ✅ |
| contact | 375 | 0 | 0 | aucun | panneau de 80 px | ❌ (B1) |
| contact | 768 | 0 | 0 | aucun | idem | ❌ (B1) |
| contact | 1280 | 0 | 0 | aucun | sans objet | ✅ |

Ressources externes chargées par le site : 0 sur les 21 combinaisons (seules les URL `canonical` / `og:` pointent vers `www.projet-hg.example`, ce sont des métadonnées, rien n'est requêté).

## Captures (dans `docs/qa/captures/`, PNG, deviceScaleFactor 1, pleine page après défilement)

- `index-375.png`, `index-768.png`, `index-1280.png`
- `quiz-375.png`, `quiz-768.png`, `quiz-1280.png`
- `sports-375.png`, `sports-768.png`, `sports-1280.png`
- `morpho-375.png`, `morpho-768.png`, `morpho-1280.png`
- `guides-375.png`, `guides-768.png`, `guides-1280.png`
- `explosivite-375.png`, `explosivite-768.png`, `explosivite-1280.png`
- `contact-375.png`, `contact-768.png`, `contact-1280.png`
- `quiz-resultat-375.png`, `quiz-resultat-1280.png`
- `contact-erreurs-375.png`

---

## ❌ Bloquants

**B1.** `css/style.css:242` (et `css/style.css:316-326`) : menu burger cassé à 375 et 768 px. Le `backdrop-filter` posé sur `.entete` en fait le bloc conteneur du `.nav` en `position: fixed`. Le menu « plein écran » (`inset: 64px 0 0`) mesure donc 80 px de haut (mesuré : top 64, hauteur 80) au lieu de la hauteur de l'écran : seul « Le QCM » est visible, la page reste visible dessous, et « Guides », « Explosivité », « Contact » et le bouton principal sont hors du panneau (accessibles uniquement par un défilement interne de 80 px). Contraire à DESIGN.md §5 Navigation (menu plein écran) et §2 (pas de verre dépoli, règle R-10). Capture de preuve non enregistrée dans `captures/` (le menu fermé est correct) : ouvrir le burger sur n'importe quelle page à 375 px. Correction proposée : supprimer le bloc `@supports (backdrop-filter…)` des lignes 240-244 (le fond à 94 % d'opacité suffit), ou sortir `.nav` de `.entete`, ou lui donner `height: calc(100dvh - var(--hauteur-entete))` avec `position: fixed` sur un parent sans filtre.

**B2.** `css/style.css:444` : cible tactile du lien du bandeau « Adapte ton entraînement à ton sport » de 32 px de haut (`min-height: 32px`, mesuré 267 × 32 à 375 px) sur 6 pages (toutes sauf sports). Exigence 44 px (cahier des charges §5, DESIGN.md §8, R-03). C'est le lien de la mise en avant principale. Correction proposée : `min-height: 44px` sur `.bandeau-sport a` (le `.wrap` fait déjà 44 px mini, ajuster le `padding-block` à 0).

---

## ✅ OK

**Pages et console**
- Les 7 pages à 375, 768 et 1280 px : 0 erreur console, 0 avertissement, 0 requête en échec, aucun HTTP ≥ 400, `scrollWidth` égal à la largeur partout.
- Burger : `aria-expanded` passe à true puis false, libellé « Ouvrir / Fermer le menu », fermeture au clic sur le bouton et à Échap, focus rendu au bouton, focus piégé dans le menu ouvert (lecture de `js/main.js`), repli automatique au passage en largeur bureau (hors défaut B1).
- Aucune ressource externe (police auto-hébergée, images locales, aucun CDN, aucun script tiers). Aucun lien vers `outils/` ni vers le dashboard.

**Liens (tous les `href` des 7 pages, 135 liens)**
- Tous les liens internes répondent 200 ; toutes les ancres existent : `#contenu`, `guides.html#guide-seche`, `guides.html#guide-masse`, `contact.html#formulaire-contact`.
- `sports.html#running|football|rugby|natation|basket|combat|tennis|autre` : les ancres sont générées par `js/sports.js` (pas d'`id` dans le HTML statique) ; testées dans le navigateur, chacune affiche la bonne fiche et le bon bouton `aria-pressed`. Une ancre inconnue retombe sur Running.

**QCM**
- 10 questions, parcours complet à la souris : compteur « Question n sur 10 », barre de progression (0 % à 90 %, `role="progressbar"`, `aria-valuenow`), « Question suivante » désactivé tant qu'aucune réponse n'est choisie, bouton Retour (la réponse précédente est conservée), résultat affiché (titre, scores, image qui charge, points forts, axes, programme, guide, liens `guides.html#guide-masse` et `sports.html#natation`), focus sur le titre du résultat.
- Parcours complet au clavier : Entrée sur « Commencer », Tab vers le groupe radio, flèche bas pour choisir, Entrée pour valider, jusqu'au résultat. Focus sur la légende de chaque question.
- `localStorage` écrit (`hg-resultat-qcm` : profil, scores, sport, date) ; après rechargement le bouton « Revoir mon dernier résultat » apparaît ; accès au stockage dans un `try/catch`.
- `window.HG.calculerProfil` testé sur **les 3 276 800 combinaisons** (5×4×4×8×4×5×4×4×4×4) : 0 résultat undefined ou hors des 4 profils. Répartition : mobilité 913 881, endurance 882 629, hybride 751 349, force 728 941 (aucun profil écrasé). Cas limites : `[]` → hybride, toutes les réponses 0 → force, toutes les réponses n-1 → mobilité, toutes les réponses 1 → endurance, tableau partiel, indices hors bornes (99), négatifs, `null` : toujours un profil valide.

**Formulaire contact**
- Envoi vide : une erreur sous chacun des 5 champs (texte, `aria-invalid`, `aria-describedby`), focus sur le premier champ en erreur, pas de confirmation.
- « abc », « a@b », « a b@c.fr » (et « a@b.c ») refusés avec message et exemple. « x@y.fr » accepté : message « Message envoyé, Jean ! », formulaire masqué, focus sur la confirmation (`role="status"`), bouton « Écrire un autre message » fonctionnel. Mention honnête « version de démonstration ».

**Accessibilité**
- Un seul `h1` par page, aucun saut de niveau de titre (hors contenu généré par JS, testé sur sports et résultat du QCM), `lang="fr"`, landmarks `header`, `nav`, `main`, `footer`, titres uniques (48 à 58 caractères) et meta descriptions (127 à 152 caractères), donc conformes à F8.
- Toutes les images ont un `alt` descriptif, `width` et `height` ; hero en `fetchpriority="high"` sans `lazy`, les autres en `loading="lazy"`.
- Tous les champs ont un `<label>` visible lié ; `autocomplete` et `inputmode` présents sur nom et email.
- Tab depuis le haut : le lien d'évitement « Aller au contenu » est le premier élément focalisé sur les 7 pages, il apparaît (top 8 px, left 8 px) avec un anneau orange de 3 px ; parcours complet au clavier de 19 à 42 éléments par page, aucun sans indicateur de focus visible (les trois `outline: none` du CSS, lignes 709, 1065 et 1608, concernent des cibles de focus programmatique avec `tabindex="-1"` ou un pseudo-élément doté de son propre contour).
- Contrastes AA : calcul sur tous les nœuds de texte rendus des 7 pages (premier plan composé sur le fond effectif) : 0 échec. Paires clés vérifiées avec `contrast-check.py` : texte/fond 17,91:1, texte-doux/fond 9,83:1, texte-doux/surface-2 8,10:1, accent/fond 6,28:1, sur-accent/accent 6,28:1, erreur/surface 6,47:1. Bordures de champs `trait-fort` : 4,67:1 sur le fond, 3,85:1 sur `surface-2` (≥ 3:1 exigé pour les composants non textuels).
- `prefers-reduced-motion: reduce` émulé : aucune animation ni transition > 0,01 ms, aucun élément `[data-entree]` laissé invisible, sur les 7 pages.
- Cibles tactiles à 375 px : tous les boutons, champs, liens de menu, de pied de page et puces de sport font ≥ 44 px, sauf B2. Les liens de titre des cartes (`.carte__lien`, 24 px) couvrent toute la carte grâce à `::after { inset: 0 }` : cible effective suffisante.

**Contenu**
- Avertissement santé dans le pied de page des 7 pages, et en plus sur quiz.html (encadré d'introduction) et explosivite.html.
- Aucun « lorem », aucun tiret cadratin « — » ni demi-cadratin « – » (HTML, JS, données, CSS, entités `&mdash;` / `&ndash;` vérifiés), aucun « ... » (le caractère « … » est utilisé).
- Placeholders bien nommés et visibles : `PRIX_GUIDE_SECHE`, `PRIX_GUIDE_MASSE` (`index.html:230,237`, `guides.html:147,178`), `LIEN_ACHAT_GUIDE_SECHE`, `LIEN_ACHAT_GUIDE_MASSE` (`guides.html:149-151,180-182`), `EMAIL_CONTACT` (`contact.html:163`), `[TÉMOIGNAGE À VENIR 1 à 3]` (`index.html:270-283`).
- Mise en avant « Adapte ton entraînement à ton sport » : bandeau orange sous l'en-tête sur les 6 pages hors sports.html (absent de sports.html comme prévu), bloc orange `.bloc-sport` avec les 8 puces de sport sur l'accueil, lien dans le pied de page.
- Données structurées : Organization, WebSite et FAQPage sur l'accueil ; Product ×2 (guides), Service (explosivité), WebApplication (quiz), BreadcrumbList partout ; tous les blocs JSON-LD sont du JSON valide. Open Graph, Twitter Card, `theme-color`, `preload` de la police, favicon présents.

**Audit Web Design Guidelines (code)**
- Aucun `transition: all`, aucun `user-scalable=no`, aucun `onPaste`, aucun `div` cliquable ; les actions sont des `<button>`, la navigation des `<a href>` ; `cursor: pointer` posé une fois dans la couche de base (`style.css:160-174`), `not-allowed` sur les boutons désactivés ; `:focus-visible` systématique ; erreurs de formulaire en ligne avec `aria-live="polite"` ; `font-variant-numeric: tabular-nums` utilisé ; `scroll-padding-top` pour les ancres sous l'en-tête fixe.

**Audit anti-slop (R-xx)**
- R-02 (tiret cadratin) conforme ; R-03 conforme hors B2 ; R-17 / R-18 / R-36 / R-38 : aucun chiffre ni avis inventé, témoignages en placeholders explicites ; R-24 / R-26 : aucun lien de navigation mort ; R-25 conforme ; R-32 conforme ; R-39 conforme ; R-40 conforme ; R-10 / R-12 / R-13 : pas de verre dépoli décoratif (hors B1), aucune ombre, aucune lueur ; R-01 : pas de dégradé violet ou bleu ; R-16 : aucun mot creux interdit ; R-28 : FAQ spécifique au produit (reprise, fréquence, matériel, douleur, double séance, QCM) ; R-29 : orange + neutres uniquement ; R-30 : identité propre (Big Shoulders, trajectoires).

---

## ⚠️ À améliorer

1. **Pilules partout** (`style.css:207, 281, 395, 473, 838, 1034, 1042, 1242, 1286, 1388`, jeton `--rayon-pilule`). DESIGN.md impose la pilule pour les boutons, mais la règle R-11 interdit de tout mettre en pilule (boutons, liens de menu, puces de sport, étiquettes, pistes). Cas de conflit nommé de R-37 : le propriétaire doit trancher (garder en documentant la dérogation, ou limiter la pilule aux boutons).
2. **CTA génériques** : « Découvrir le coaching Explosivité » (`index.html:250`) et « Je découvre le coaching Explosivité / le guide Sèche / le guide Prise de masse » (`js/data/quiz-data.js:91, 135, 179`). R-15 déconseille « Discover » ; DESIGN.md demande « un verbe et un objet ». Proposition : « Voir le coaching Explosivité », « Réserver mon bilan Explosivité ».
3. **Tableaux défilants non atteignables au clavier** (`pages/explosivite.html:144-145, 185-186`, `.table-defile`) : sans `tabindex="0"`, `role="region"` et `aria-label`, un utilisateur du clavier sur navigateur ancien ne peut pas faire défiler le tableau de 404 px à 375 px.
4. **`color-scheme: dark` absent** de `css/style.css` (règle « Dark Mode & Theming ») : barres de défilement et listes déroulantes natives (`select` du formulaire) ne s'alignent pas sur le thème. Ajouter `color-scheme: dark` sur `:root`.
5. **Valeur « 20 pts » à la ligne** dans les scores du résultat du QCM à 1280 px (`quiz-resultat-1280.png`, classe `.score__valeur`) : « 20 » puis « pts » sur deux lignes. Ajouter `white-space: nowrap` ou élargir la colonne.
6. **`touch-action: manipulation` et `text-wrap: balance` absents** (règles Touch & Typography) : ajouter `touch-action: manipulation` sur liens et boutons, `text-wrap: balance` sur les titres d'affiche.
7. **Boutons non pleine largeur sur mobile dans le formulaire** : « Envoyer mon message » reste étroit à 375 px (`contact-erreurs-375.png`), alors que DESIGN.md §4 prévoit des boutons pleine largeur sous 768 px. Idem pour « Refaire le QCM ».
8. **Placeholders d'achat sans retour visuel** : les liens `#LIEN_ACHAT_GUIDE_*` (`guides.html:149-151, 180-182`) ne déclenchent rien au clic (ancre vers rien). Le texte « Paiement pas encore ouvert » les explique, mais un `aria-disabled="true"` ou un état visuel inactif serait plus honnête.
9. **Style en ligne** `style="margin-top: …; font-size: …"` sur la note des guides (`guides.html` ~l.152 et ~l.183) et `recommencer.style.marginTop` dans `js/quiz.js` : à passer en classes CSS pour rester dans le système de design.
10. **Domaine fictif** `https://www.projet-hg.example` dans les `canonical`, `og:url`, `og:image` et JSON-LD de toutes les pages : à remplacer par le vrai domaine avant mise en ligne ; l'image Open Graph ne se chargera pas tant que ce n'est pas fait. Le schéma Organization n'est que sur l'accueil (F8 le demande « sur toutes les pages » seulement pour les balises de base, point à confirmer par `seo-marketing`).
11. **DESIGN.md : ratios annoncés inexacts** : « texte 18,6:1 sur fond » est en réalité 17,91:1, « texte-doux 9,8:1 sur fond, 8,9:1 sur surface » est 9,83:1 / 9,01:1 ; `trait-fort` sur `surface-2` mesure 3,85:1 (le document dit 3,85 à 4,67, correct) mais 4,28:1 sur `surface` n'est pas mentionné. Aucun échec AA, seulement des chiffres à corriger dans le fichier de référence.
12. **Progression du QCM** : la barre indique 0 % à la première question et 90 % à la dernière, sans écran à 100 % avant le résultat ; acceptable mais « Question 10 sur 10 » avec 90 % peut surprendre. Alternative : compter la question en cours.
13. **Typographie fine** : espaces insécables absentes avant « ? », « : » dans les textes HTML (« 10 questions, environ 3 minutes », « 8 semaines »), et `translate="no"` absent sur le nom de marque « Projet HG » (règles Typography et Locale).
14. **Priorité des CTA** : plusieurs boutons principaux orange dans une même zone d'écran (hero index : « Trouve ton profil » + bandeau orange + bouton du header) ; DESIGN.md demande une seule action principale par écran. Acceptable car le bandeau est la signature voulue, à confirmer visuellement avec `designer-ui`.
15. **Section témoignages** composée uniquement de placeholders sur l'accueil : conforme au cahier des charges (F1) mais R-18 recommande de ne pas créer de section sans vrais avis ; à retirer ou garder en connaissance de cause jusqu'aux premiers retours clients.

---

Remarque de contexte : `git status` montre `outils/dashboard/activity.json` modifié (écrit par les hooks du tableau de bord, pas par ce test) et `docs/qa/` non suivi. Aucun fichier du site n'a été modifié, aucun commit n'a été créé.

## Contre-vérification après corrections

Date : 28 novembre 2026. Script Node `require('playwright')` (Chromium), serveur `python3 -m http.server 8000`. Captures régénérées dans `docs/qa/captures/` (21 pleine page, deviceScaleFactor 1, lazy-load forcé, plus `menu-375.png`).

| Point | Résultat |
|---|---|
| **B1** menu burger, 375 et 768 px, 7 pages (14 cas) | ✅ Menu ouvert (`aria-expanded` = true) : hauteur de `#menu-principal` 736 px (fenêtre 800 px, seuil 600 px) ; les 7 liens et le bouton sont dans la fenêtre sur les 14 cas. Échap ferme le menu (`aria-expanded` = false) et rend le focus au `.burger` (14/14). |
| **B2** lien `.bandeau-sport a` à 375 px, 6 pages (sans sports) | ✅ Hauteur 44 px sur index, quiz, morpho, guides, explosivite, contact. |
| Erreurs console (7 pages × 375, 768, 1280) | ✅ 0 erreur, 0 avertissement, 0 requête en échec, 0 HTTP ≥ 400 (21/21). |
| Débordement horizontal | ✅ `scrollWidth` = largeur de fenêtre sur 21/21 cas. |
| `.table-defile` de explosivite.html | ✅ `tabindex="0"` et `role="region"` sur les 2 tableaux, aux 3 largeurs. |

Bloquants restants : 0

Les points ⚠️ de la section « À améliorer » du rapport initial restent ouverts ; ils ne sont pas bloquants.
