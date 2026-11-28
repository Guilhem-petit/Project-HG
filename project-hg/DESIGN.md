---
version: 2.0
name: Projet HG
description: |
  Site de coaching sportif sobre et épuré : fond blanc, texte noir, un seul accent orange brûlé
  réservé aux boutons, aux repères et au bloc « Adapte ton entraînement à ton sport ». Titres
  d'affiche en capitales condensées, boutons en pilule, cartes plates sans ombre.
sources:
  - "UI UX Pro Max : pattern Hero + preuve sociale + CTA, style Dark Mode (OLED), orange énergique"
  - "Awesome DESIGN.md : design-md/nike (contraste typographique extrême, CTA pilule, cartes plates, une action principale par écran), repris en version claire"
  - "Charte du projet v2 (demande du propriétaire, 28/11/2026) : fond blanc, texte noir, sobre et épuré ; un seul accent, titres gras"
priorite: "DESIGN.md > anti-slop > Taste Skill et autres skills"

colors:
  fond: "#f4f3ef"          # page : blanc cassé, moins éblouissant qu'un blanc pur
  surface: "#ebeae5"       # sections alternées, fond des visuels
  surface-2: "#e2e1dc"     # pistes de progression, survols
  trait: "#d8d7d1"         # bordures fines (décoratives)
  trait-fort: "#767b84"    # bordures de champs et contrôles (3,8:1 sur fond, 3,25:1 sur surface-2)
  texte: "#111111"         # texte principal (17,0:1 sur fond)
  texte-doux: "#55595f"    # texte secondaire (6,4:1 sur fond, 5,9:1 sur surface)
  accent: "#b13a0a"        # orange brûlé : CTA, focus, surtitres, éléments focaux (5,4:1 sur fond, 5,0:1 sur surface)
  accent-fort: "#8c2e08"   # survol du CTA
  sur-accent: "#ffffff"    # texte sur fond orange (6,0:1)
  accent-teinte: "rgba(177,58,10,0.08)"
  succes: "#15803d"        # validation de formulaire uniquement
  erreur: "#b91c1c"        # erreurs de formulaire uniquement (5,8:1 sur fond)

typography:
  affiche:   { fontFamily: "Big Shoulders (auto-hébergée, OFL)", weight: 700, size: "clamp(3rem, 11vw, 8.5rem)", lineHeight: 0.88, transform: uppercase, letterSpacing: "-0.01em" }
  titre-1:   { fontFamily: "Big Shoulders", weight: 700, size: "clamp(2.5rem, 7vw, 5rem)", lineHeight: 0.92, transform: uppercase }
  titre-2:   { fontFamily: "Big Shoulders", weight: 700, size: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 0.95, transform: uppercase }
  titre-3:   { fontFamily: "système sans", weight: 800, size: "1.25rem", lineHeight: 1.25 }
  corps:     { fontFamily: "système sans", weight: 400, size: "1.0625rem (17px)", lineHeight: 1.6 }
  petit:     { fontFamily: "système sans", weight: 500, size: "0.9375rem", lineHeight: 1.5 }
  surtitre:  { fontFamily: "système sans", weight: 700, size: "0.8125rem", transform: uppercase, letterSpacing: "0.12em", couleur: accent }
  bouton:    { fontFamily: "système sans", weight: 700, size: "1rem" }
  pile-systeme: '"Helvetica Neue", "Segoe UI", Roboto, Arial, system-ui, sans-serif'

rounded: { aucun: 0, carte: 16px, champ: 12px, pilule: 9999px }
spacing: { xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 40px, xxl: 64px, section: "clamp(64px, 10vw, 128px)" }
layout: { conteneur: 1200px, gouttiere: "16px mobile, 24px tablette, 32px bureau", ruptures: [768px, 1024px] }
motion: { rapide: 150ms, normal: 250ms, entree: 600ms, courbe: "cubic-bezier(.2,.7,.2,1)" }
---

# DESIGN.md : Projet HG

Référence visuelle unique de tous les agents. En cas de conflit : **DESIGN.md > anti-slop > les
autres skills** (Taste Skill, UI UX Pro Max…).

## 1. Intention

Le site parle à quelqu'un qui reprend le sport comme à un athlète confirmé. Il doit donner envie
de bouger sans crier. La page est **sobre et épurée** : fond blanc cassé, texte noir, beaucoup d'espace,
cartes plates. L'énergie vient de **deux choses seulement** : des titres d'affiche en capitales
condensées, et un orange brûlé utilisé avec parcimonie.

Version 2 (28/11/2026) : le propriétaire a remplacé le fond sombre par un fond blanc avec texte
noir, puis demandé un blanc légèrement grisé (`#f4f3ef`), moins éblouissant. Le site n'a qu'un
thème (clair), vérifié en entier.

## 2. Couleurs

- **Un seul accent : l'orange brûlé `#b13a0a`.** Il sert au bouton principal, à l'anneau de focus,
  aux surtitres, à la barre de progression du QCM et à un seul élément focal par écran.
  En aplat, seulement pour le bloc « Adapte ton entraînement à ton sport » (le plus visible de
  l'accueil) et le bandeau sport, signature de la marque.
- Texte sur orange : toujours blanc (`sur-accent`, 6,0:1). L'orange vif `#ff5a1f` de la v1 n'est
  plus utilisé : sur fond blanc il n'atteint pas le contraste AA pour du texte.
- Le vert et le rouge ne servent qu'aux états de formulaire (validé / erreur), avec un texte en plus
  de la couleur.
- Pas de dégradé, pas de verre dépoli, pas de lueur, pas d'ombre portée.

## 3. Typographie

- **Affiche et titres h1/h2 : Big Shoulders Bold**, police OFL auto-hébergée
  (`assets/fonts/big-shoulders-bold.woff2`, 20 Ko, `font-display: swap`). Aucune police chargée
  depuis un autre site. Repli : `Impact, "Arial Narrow", sans-serif`.
- **Texte courant, h3, boutons : pile système** (`"Helvetica Neue", "Segoe UI", Roboto, Arial`).
- L'affiche (taille `affiche`) est réservée au hero de chaque page. Une seule par page.
- Corps à 17 px, interligne 1,6, lignes de 65 caractères maximum (`max-width: 65ch`).
- Un titre nomme une chose (« Les 4 profils d'athlète »), jamais une formule creuse.

## 4. Mise en page

- Mobile-first. Conteneur `.wrap` de 1200 px, gouttière de 16 px sur mobile : bords gauche et
  droit identiques partout.
- Ruptures à **768 px** et **1024 px**. Une colonne sous 768 px, boutons pleine largeur.
- Une section = une idée, avec un surtitre orange, un h2, un texte court, puis son contenu.
- Rythme vertical `section` (64 à 128 px). Les sections alternent `fond` et `surface` pour
  marquer les chapitres, sans trait décoratif.
- Pas de grille « bento », pas de trois cartes identiques par réflexe : les 4 profils sont une grille
  de 4 (2×2 sur tablette), les guides une paire, les sports une liste de choix.

## 5. Composants

### Boutons (deux styles, pas un de plus)
- **Principal** : pilule orange, texte `sur-accent`, 700, hauteur min. 48 px, padding 14×28 px.
  Survol : `accent-fort` et monte de 1 px ; appui : redescend. **Une action principale par écran.**
- **Secondaire** : pilule à contour 2 px `texte`, texte `texte`, fond transparent. Survol : fond `surface-2`.
- Libellés : un verbe et un objet (« Trouve ton profil », « Je réserve mon coaching »). Pas de
  petite flèche décorative.

### Cartes
- Fond `surface` (blanc sur une section `surface`), bordure 1 px `trait`, rayon 16 px, **aucune ombre**. Padding 24 px.
- Carte cliquable : toute la carte est un lien ; au survol elle monte de 2 px et sa bordure passe
  en `trait-fort`.

### Navigation
- En-tête fixe de 64 px, fond `fond` opaque, trait bas `trait`. Jamais de `backdrop-filter` sur
  l'en-tête : il rognerait le menu mobile fixe qu'il contient.
- Logo texte « PROJET HG » en Big Shoulders (pas de logo dessiné : `[LOGO]` à fournir).
- Sous 1024 px : bouton burger (`aria-expanded`, `aria-controls`), menu plein écran, fermeture par
  Échap, clic sur un lien ou le bouton. Focus piégé dans le menu ouvert.
- Lien de la page courante : `aria-current="page"` et soulignement orange de 2 px.
- **Bandeau sport** sous l'en-tête, sur toutes les pages sauf `sports.html` : bande orange, texte
  blanc, une phrase et un lien « Adapte ton entraînement à ton sport ».

### QCM
- Une question par écran. Barre de progression orange sur piste `surface-2`, texte « Question 3 sur 10 ».
- Réponses : grands boutons radio stylés (cartes de 56 px min.), sélection = bordure orange 2 px +
  pastille pleine. Clavier : flèches entre réponses, Entrée pour valider.
- Bouton « Retour » secondaire, bouton « Question suivante » principal (désactivé tant que rien
  n'est choisi, avec `cursor: not-allowed`).

### Formulaire
- Label visible au-dessus de chaque champ, champ fond `fond`, bordure `trait-fort`, rayon 12 px,
  hauteur 48 px. Focus : anneau orange 3 px.
- Erreur : texte `erreur` sous le champ concerné, lié par `aria-describedby`, champ `aria-invalid`.

### Placeholders
- Visibles et honnêtes : cadre en pointillés `trait-fort`, texte `texte-doux`, libellé en
  capitales (`[TÉMOIGNAGE À VENIR]`, `PRIX_GUIDE_SECHE`). Jamais déguisés en contenu final.

## 6. Visuels

- Uniquement des visuels créés avec Canvas Design (`assets/img/`) ou des photos libres de droits
  stockées localement ; sinon un emplacement nommé (`<!-- IMAGE : athlète en sprint -->`).
- Philosophie des visuels Canvas Design : « **Trajectoire** ». Des tracés de mouvement (courbes de
  course, arcs de saut, lignes de vitesse) en noir et orange,
  composés comme des chronophotographies abstraites, avec une typographie d'affiche.
  Version 2 : tracés noirs et orange brûlé sur le gris clair `surface` (`#ebeae5`).
- Aucune légende sous les visuels. `alt` descriptif, `width` et `height` renseignés.

## 7. Mouvement

- Entrée du hero une fois au chargement (fondu + translation de 16 px, 600 ms).
- Survols : boutons (150 ms), cartes (250 ms). Pas d'apparition au défilement section par section,
  pas de parallaxe, pas de carrousel.
- `prefers-reduced-motion: reduce` : toutes les transitions et animations sont coupées, rien ne
  reste caché.

## 8. Accessibilité (non négociable)

- Contrastes AA vérifiés (valeurs dans l'en-tête de ce fichier).
- Focus visible partout : `outline: 3px solid var(--accent); outline-offset: 3px`.
- Lien d'évitement « Aller au contenu » en premier élément focusable.
- Cibles tactiles de 44 px minimum. `cursor: pointer` sur tout ce qui est cliquable.
- Un seul h1 par page, titres sans saut de niveau, `lang="fr"`.

## 9. À ne jamais faire

- Tiret cadratin dans les textes. Emoji en guise d'icône. Badge « Nouveau » au-dessus du titre.
- Chiffres ou statistiques sans source, faux témoignages, faux logos de clients.
- Ombres portées, verre dépoli, dégradés violets, lueurs.
- Un lien de navigation vers une page qui n'existe pas.
