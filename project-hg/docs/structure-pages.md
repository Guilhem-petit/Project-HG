# Structure des pages (designer-ui)

Toutes les pages partagent : lien d'évitement, en-tête fixe (logo, navigation, bouton
« Trouve ton profil »), bandeau sport orange (sauf `sports.html`), `<main id="contenu">`,
pied de page (navigation, contact, avertissement santé). Une action principale par écran.

| Page | Sections, dans l'ordre |
|---|---|
| `index.html` | 1. Hero : h1 d'affiche, phrase sur le QCM, « Trouve ton profil » (principal) + « Adapte ton entraînement » (secondaire), visuel Trajectoire. 2. Les 4 profils (grille 4, cartes avec visuel, lien vers le QCM). 3. **Bloc sport** (aplat orange, le plus visible) : titre géant, 8 puces de sport qui ouvrent `sports.html#<sport>`. 4. Guides (paire de cartes avec couvertures). 5. Coaching explosivité (texte + bouton). 6. Témoignages (3 placeholders honnêtes). 7. FAQ (6 questions, `<details>`). |
| `pages/quiz.html` | Hero court + avertissement santé. Écran d'accueil du QCM (durée, nombre de questions, « Commencer le QCM »). Une question par écran : compteur, barre de progression, `fieldset` de réponses, « Retour » / « Question suivante ». Résultat : nom du profil géant + visuel, scores des 4 profils, points forts / axes de progression, programme (semaine type), guide recommandé + CTA, « Refaire le QCM ». |
| `pages/sports.html` | Hero : « Ton sport décide de ton entraînement ». Sélecteur de 8 sports (boutons `aria-pressed`, ancre `#sport`). Fiche : nom, exigences, 4 qualités prioritaires, 4 erreurs fréquentes + corrections, semaine type (7 jours, type de séance), conseil, CTA vers le QCM et le coaching. |
| `pages/morpho.html` | Hero. 4 blocs « Pourquoi ta morphologie compte ». Outil : 6 critères (colonne gauche, collante sur bureau) et 4 cartes d'exercices mises à jour en direct (variantes qui correspondent, sinon version de base). CTA coaching. |
| `pages/guides.html` | Hero. Guide Sèche (`#guide-seche`) : couverture, accroche, pour qui, contenu, infos (durée, niveau, format, prix placeholder), bouton d'achat fictif. Guide Prise de masse (`#guide-masse`), même structure. Lien vers le QCM pour choisir. |
| `pages/explosivite.html` | Hero + « Réserver un coaching ». Le moment X (4 situations). Volet salle + séance type. Volet hors salle + séance type. Règles de sécurité. Déroulé du coaching (bilan, plan, suivi). CTA final. |
| `pages/contact.html` | Hero. Formulaire (nom, email, sport, objectif, message), erreurs sous chaque champ, confirmation après envoi. Encadré « Ce qui se passe ensuite ». |
