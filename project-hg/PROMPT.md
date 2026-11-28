# Prompt de génération du site — Projet HG

À donner tel quel à une IA de code (Claude Code, Codex, Cursor…) ouverte dans ce dépôt.

---

Tu es un développeur web front-end senior et un expert en préparation physique.
Génère le code complet d'un site vitrine pour une marque de coaching sportif
(musculation + running) qui aide les gens à se remettre en forme.

## Organisation du travail (agents)
Ce dépôt contient un fichier `AGENTS.md` et des agents spécialisés dans `.claude/agents/`.
Lis-les avant de commencer et respecte leurs règles. Travaille dans cet ordre :
1. `chef-de-projet` : découpe le travail en tâches et crée `TODO.md`
2. `coach-expert` : rédige le contenu sportif dans `js/data/` (QCM, profils, sports, morpho)
3. `designer-ui` : définit la charte et la structure des pages, écrit `css/style.css`
4. `dev-frontend` : écrit le HTML et le JavaScript
5. `seo-marketing` : finalise accroches, appels à l'action et balises meta
6. `qa-testeur` : vérifie tout et liste les corrections ; `dev-frontend` les applique
Si ton outil ne gère pas les sous-agents, endosse ces rôles toi-même, l'un après l'autre.

## Objectif du site
Aider chaque visiteur à trouver le programme adapté à son profil et à son objectif,
puis le pousser à acheter un guide ou réserver un coaching.
Langue du site : français. Ton : motivant, direct, bienveillant, sans jargon inutile.
Public : débutants qui veulent se remettre en forme ET sportifs confirmés qui
veulent performer.

## Contenu et pages à créer

1. Accueil
   - Hero avec accroche forte + bouton "Trouve ton profil" (mène au QCM)
   - Présentation rapide des 4 profils d'athlète (voir QCM)
   - Bloc mis en avant (le plus visible de la page) : "Adapte ton entraînement à
     ton sport", c'est le point fort de la marque
   - Aperçu des guides et du coaching, témoignages (placeholders), FAQ, footer

2. QCM "Quel athlète es-tu ?" (fonctionnalité centrale)
   - 8 à 12 questions à choix multiples (objectif, niveau, fréquence
     d'entraînement, sport pratiqué, matériel disponible, douleurs/raideurs,
     préférence effort court/long…)
   - Calcul d'un score qui classe l'utilisateur dans 1 des 4 profils :
     • Hybride (force + endurance)
     • Mobilité
     • Force
     • Endurance
   - Page de résultat : description du profil, points forts / axes de
     progression, programme et guide recommandés, bouton d'appel à l'action
   - Barre de progression pendant le QCM, possibilité de revenir en arrière

3. Morpho-anatomie
   - Page expliquant que les exercices doivent être adaptés à la morphologie
     (longueur des bras, des fémurs, du buste, mobilité des hanches/épaules…)
   - Petit outil interactif : l'utilisateur indique sa morphologie → le site
     propose des variantes d'exercices adaptées (ex : squat, soulevé de terre,
     développé couché) avec une explication courte pour chacune

4. Guides
   - Guide Sèche
   - Guide Prise de masse
   - Pour chacun : à qui il s'adresse, ce qu'il contient, durée, prix
     (placeholder), bouton d'achat (lien fictif)

5. Coaching Explosivité
   - Thème : la production de force au bon moment (savoir être explosif à
     l'instant X : départ de sprint, saut, changement de direction, plongeon…)
   - Deux volets d'entraînement :
     • En salle (pliométrie, travail de vitesse sous charge, exercices
       balistiques)
     • Hors salle (piscine, sprint, terrain)
   - Exemple de séance type pour chaque volet + bouton "Réserver un coaching"

6. Adaptation à ton sport (À METTRE EN AVANT)
   - Page dédiée + rappel visible sur toutes les pages (bandeau ou bouton)
   - L'utilisateur choisit son sport (running, football, rugby, natation,
     basket, sports de combat, tennis, autre)
   - Pour chaque sport : qualités physiques prioritaires, erreurs fréquentes,
     exemple de semaine combinant musculation + pratique du sport

7. Contact / Réservation
   - Formulaire (nom, email, sport, objectif, message) avec validation côté
     client. Pas de backend : affiche simplement un message de confirmation.

## Contraintes techniques
- HTML5 + CSS3 + JavaScript vanilla, sans framework ni dépendance externe
- Respecte l'arborescence décrite dans `AGENTS.md`
- Responsive mobile-first (la majorité du trafic viendra du téléphone)
- Navigation fixe avec menu burger sur mobile
- Données du QCM, des sports et des variantes morpho dans `js/data/`, sous forme
  d'objets JavaScript faciles à modifier sans toucher à la logique
- Accessibilité : contrastes suffisants, attributs alt, navigation au clavier
- Code commenté en français

## Design
- Style sportif, moderne et énergique : fond sombre, une couleur d'accent vive
  (ex. orange ou vert électrique), typographie grasse pour les titres
- Cartes avec effets au survol, animations légères au défilement
- Images : emplacements vides clairement nommés
  (ex. <!-- IMAGE : athlète en sprint -->), pas d'images externes

## Points importants
- Le contenu doit être original : ne copie aucun site existant
- Ajoute un court avertissement de santé (consulter un médecin avant de
  reprendre le sport, surtout en cas de douleur ou d'antécédents)
- Les prix, témoignages et liens d'achat sont des placeholders à remplacer

## Livraison
1. Crée tous les fichiers directement dans le dépôt, complets
   (pas de "..." ni de "à compléter")
2. Fais un commit par grande étape, message en français
3. Termine par le rapport de `qa-testeur` et une courte explication pour
   ouvrir le site en local et modifier le contenu
