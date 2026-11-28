# Serveur Projet HG (comptes utilisateurs)

`serveur.py` sert le site et gère les comptes. Python 3 seul, aucune dépendance.

## Lancer

Depuis `project-hg/` :

```bash
python3 serveur/serveur.py
```

Puis ouvrir http://localhost:8000/ (page compte : http://localhost:8000/pages/compte.html).

Sans configuration mail, le serveur est en **mode test** : le code de vérification
s'affiche dans le terminal au lieu d'être envoyé.

## Parcours

1. **Inscription** : email + mot de passe (8 caractères minimum).
2. Un **code à 6 chiffres** part par mail (valable 10 minutes, 5 essais, renvoi possible après 1 minute).
3. Code correct : le compte est activé et l'utilisateur est connecté.
4. Ensuite : **connexion** avec email + mot de passe (10 erreurs max par 15 minutes et par adresse).

## Compte administrateur « Projet HG »

L'administrateur se connecte sur la page compte avec l'identifiant **Projet HG** (à la place de
l'email) et son mot de passe. Il voit toutes les conversations du chat (page Contact) et répond.

Créer le compte, ou changer son mot de passe :

```bash
python3 serveur/serveur.py --creer-admin
```

Le mot de passe est demandé au clavier et enregistré haché dans `serveur/donnees/utilisateurs/admin.json`.
Il n'apparaît nulle part dans le code.

## Où sont les comptes

Un fichier par utilisateur : `serveur/donnees/utilisateurs/<email>.json`.

- Le mot de passe est **haché** (scrypt + sel aléatoire) : il ne peut pas être relu, même par toi.
- Le dossier `serveur/donnees/` est exclu de git (`.gitignore`) : ce sont des données personnelles (RGPD).
- Le serveur refuse de servir `serveur/`, `outils/`, `docs/` et les fichiers cachés au navigateur.
- Les sessions (cookie `HttpOnly`, 7 jours) sont gardées dans `serveur/donnees/sessions.json`
  (jetons hachés) : redémarrer le serveur ne déconnecte personne.
- Le calendrier de chaque utilisateur est dans `serveur/donnees/calendriers/<email>.json`.
- Le nom d'utilisateur est dans le fichier du compte ; la photo (recadrée en 256 × 256 par le
  navigateur, JPEG) dans `serveur/donnees/photos/<email>.jpg`. Chacun voit sa photo et celle de
  l'admin ; l'admin voit toutes les photos.
- Les conversations du chat : `serveur/donnees/messages/<email>.json` (une par utilisateur).

## Envoyer de vrais mails (Gmail)

1. Active la validation en deux étapes sur ton compte Google.
2. Crée un **mot de passe d'application** : https://myaccount.google.com/apppasswords
3. Lance le serveur avec :

```bash
export HG_SMTP_HOTE=smtp.gmail.com
export HG_SMTP_PORT=587
export HG_SMTP_UTILISATEUR=ton.adresse@gmail.com
export HG_SMTP_MOT_DE_PASSE="xxxx xxxx xxxx xxxx"   # le mot de passe d'application
export HG_EXPEDITEUR="Projet HG <ton.adresse@gmail.com>"
python3 serveur/serveur.py
```

Ne mets jamais ces valeurs dans un fichier suivi par git.

## Autres réglages

| Variable | Défaut | Rôle |
|---|---|---|
| `HG_PORT` | `8000` | Port d'écoute |
| `HG_HOTE` | `127.0.0.1` | `0.0.0.0` pour être joignable depuis le réseau |
| `HG_COOKIE_SECURISE` | `0` | `1` en production derrière HTTPS |

## En ligne

Pour la mise en ligne, il faut un hébergeur qui fait tourner Python (VPS, Render, Railway…)
avec HTTPS, `HG_HOTE=0.0.0.0` et `HG_COOKIE_SECURISE=1`. Un hébergement purement statique
(GitHub Pages, Netlify sans fonctions) ne suffit pas.
