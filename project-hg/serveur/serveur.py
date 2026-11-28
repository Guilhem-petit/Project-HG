#!/usr/bin/env python3
"""
serveur.py : serveur du site Projet HG avec comptes utilisateurs.

- Sert les pages du site (comme `python3 -m http.server`).
- Gère les comptes : inscription (mail + mot de passe), code de vérification envoyé
  par mail, connexion, déconnexion.
- Chaque compte est un fichier JSON dans `serveur/donnees/utilisateurs/<email>.json`.
  Le mot de passe y est haché (scrypt + sel), jamais stocké en clair.

Aucune dépendance : bibliothèque standard de Python uniquement.

Lancement (depuis `project-hg/`) :
    python3 serveur/serveur.py
puis ouvrir http://localhost:8000/

Compte administrateur « Projet HG » : à créer une fois avec
    python3 serveur/serveur.py --creer-admin
(le mot de passe est demandé au clavier et enregistré haché, jamais dans le code).

Envoi des mails : configurer les variables d'environnement (voir serveur/README.md).
Sans configuration SMTP, le serveur est en mode test : le code s'affiche dans le terminal.
"""

import base64
import getpass
import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sys
import tempfile
import threading
import time
from email.message import EmailMessage
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

# --- Configuration ----------------------------------------------------------------

RACINE_SITE = Path(__file__).resolve().parent.parent          # project-hg/
DOSSIER_UTILISATEURS = Path(__file__).resolve().parent / "donnees" / "utilisateurs"

PORT = int(os.environ.get("HG_PORT", "8000"))
HOTE = os.environ.get("HG_HOTE", "127.0.0.1")
# À mettre à 1 en production derrière HTTPS : le cookie de session ne voyage alors qu'en HTTPS.
COOKIE_SECURISE = os.environ.get("HG_COOKIE_SECURISE", "0") == "1"

SMTP_HOTE = os.environ.get("HG_SMTP_HOTE", "")
SMTP_PORT = int(os.environ.get("HG_SMTP_PORT", "587"))
SMTP_UTILISATEUR = os.environ.get("HG_SMTP_UTILISATEUR", "")
SMTP_MOT_DE_PASSE = os.environ.get("HG_SMTP_MOT_DE_PASSE", "")
EXPEDITEUR = os.environ.get("HG_EXPEDITEUR", SMTP_UTILISATEUR)
MODE_TEST = not SMTP_HOTE

DUREE_CODE = 10 * 60             # un code est valable 10 minutes
ESSAIS_CODE_MAX = 5              # au-delà, il faut demander un nouveau code
DELAI_RENVOI = 60                # 1 minute minimum entre deux envois de code
DUREE_SESSION = 7 * 24 * 3600    # reste connecté 7 jours
ECHECS_CONNEXION_MAX = 10        # tentatives de mot de passe ratées tolérées…
FENETRE_ECHECS = 15 * 60         # …sur 15 minutes, par adresse
TAILLE_CORPS_MAX = 10_000        # octets, largement assez pour un mail et un mot de passe
LONGUEUR_MDP_MIN = 8

# Paramètres scrypt (recommandations OWASP : N=2^17, r=8, p=1).
SCRYPT_N, SCRYPT_R, SCRYPT_P = 2 ** 17, 8, 1

# Adresse simple et sûre comme nom de fichier : pas de « / », pas d'espace.
MOTIF_EMAIL = re.compile(r"^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$")

# Dossiers jamais servis au navigateur (données, code serveur, outils internes, git…).
DOSSIERS_INTERDITS = {"serveur", "outils", "docs"}

NOM_COOKIE = "hg_session"

# --- Calendrier d'entraînement -----------------------------------------------------
# Un fichier par utilisateur : serveur/donnees/calendriers/<email>.json
DOSSIER_CALENDRIERS = Path(__file__).resolve().parent / "donnees" / "calendriers"
# Identifiants des types de séance (libellés et couleurs : js/data/seances-data.js).
TYPES_SEANCE = {"course", "musculation", "velo", "natation", "mobilite", "autre"}
SEANCES_MAX = 5000               # garde-fou par utilisateur
MOTIF_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

# --- Profil, administrateur et messagerie --------------------------------------------
DOSSIER_PHOTOS = Path(__file__).resolve().parent / "donnees" / "photos"
DOSSIER_MESSAGES = Path(__file__).resolve().parent / "donnees" / "messages"
# L'administrateur a l'identifiant interne « admin » (impossible pour un email, qui contient « @ »)
# et se connecte en tapant « Projet HG » à la place de son email.
ID_ADMIN = "admin"
NOM_ADMIN = "Projet HG"
PHOTO_TAILLE_MAX = 400_000       # octets, après redimensionnement par le navigateur (256 × 256)
TAILLE_CORPS_PHOTO = 600_000     # une photo arrive en base64 (+33 %)
NOM_MIN, NOM_MAX = 2, 30
MESSAGE_MAX = 2000               # caractères par message
MESSAGES_MAX = 5000              # par conversation

# --- État en mémoire (sessions et anti-force-brute) -------------------------------
# Les sessions sont aussi enregistrées dans serveur/donnees/sessions.json (jetons hachés),
# pour qu'un redémarrage du serveur ne déconnecte personne.

verrou = threading.Lock()
sessions = {}           # empreinte du jeton -> {"email": ..., "expire": horodatage}
FICHIER_SESSIONS = Path(__file__).resolve().parent / "donnees" / "sessions.json"
echecs_connexion = {}   # email -> [horodatages des échecs récents]


# --- Outils ------------------------------------------------------------------------

def hacher_mot_de_passe(mot_de_passe, sel=None):
    """Hache un mot de passe avec scrypt. Renvoie un dict prêt à enregistrer."""
    sel = sel or secrets.token_bytes(16)
    empreinte = hashlib.scrypt(
        mot_de_passe.encode("utf-8"), salt=sel,
        n=SCRYPT_N, r=SCRYPT_R, p=SCRYPT_P, maxmem=256 * 1024 * 1024, dklen=32,
    )
    return {"algo": "scrypt", "n": SCRYPT_N, "r": SCRYPT_R, "p": SCRYPT_P,
            "sel": sel.hex(), "empreinte": empreinte.hex()}


def verifier_mot_de_passe(mot_de_passe, stocke):
    """Compare un mot de passe saisi à l'empreinte enregistrée (en temps constant)."""
    empreinte = hashlib.scrypt(
        mot_de_passe.encode("utf-8"), salt=bytes.fromhex(stocke["sel"]),
        n=stocke["n"], r=stocke["r"], p=stocke["p"], maxmem=256 * 1024 * 1024, dklen=32,
    )
    return hmac.compare_digest(empreinte.hex(), stocke["empreinte"])


def hacher_code(code):
    return hashlib.sha256(code.encode("utf-8")).hexdigest()


def chemin_utilisateur(email):
    """Fichier du compte. L'email a déjà été validé par MOTIF_EMAIL (aucun « / » possible)."""
    return DOSSIER_UTILISATEURS / f"{email}.json"


def lire_utilisateur(email):
    chemin = chemin_utilisateur(email)
    if not chemin.exists():
        return None
    return json.loads(chemin.read_text(encoding="utf-8"))


def ecrire_utilisateur(utilisateur):
    """Écriture atomique : fichier temporaire puis renommage, pour ne jamais corrompre un compte."""
    DOSSIER_UTILISATEURS.mkdir(parents=True, exist_ok=True)
    chemin = chemin_utilisateur(utilisateur["email"])
    descripteur, temporaire = tempfile.mkstemp(dir=DOSSIER_UTILISATEURS, suffix=".tmp")
    with os.fdopen(descripteur, "w", encoding="utf-8") as fichier:
        json.dump(utilisateur, fichier, ensure_ascii=False, indent=2)
    os.chmod(temporaire, 0o600)
    os.replace(temporaire, chemin)


def normaliser_email(valeur):
    email = str(valeur or "").strip().lower()
    if len(email) > 254 or not MOTIF_EMAIL.match(email):
        return None
    return email


def envoyer_code(email, code):
    """Envoie le code par mail, ou l'affiche dans le terminal en mode test."""
    if MODE_TEST:
        print(f"\n  [MODE TEST] Code de vérification pour {email} : {code}\n", flush=True)
        return
    message = EmailMessage()
    message["Subject"] = f"Projet HG : ton code de vérification {code}"
    message["From"] = EXPEDITEUR
    message["To"] = email
    message.set_content(
        "Bonjour,\n\n"
        f"Voici ton code pour activer ton compte Projet HG : {code}\n\n"
        "Il est valable 10 minutes. Si tu n'as pas créé de compte, ignore ce message.\n\n"
        "L'équipe Projet HG\n"
    )
    if SMTP_PORT == 465:
        with smtplib.SMTP_SSL(SMTP_HOTE, SMTP_PORT, timeout=15) as smtp:
            smtp.login(SMTP_UTILISATEUR, SMTP_MOT_DE_PASSE)
            smtp.send_message(message)
    else:
        with smtplib.SMTP(SMTP_HOTE, SMTP_PORT, timeout=15) as smtp:
            smtp.starttls()
            smtp.login(SMTP_UTILISATEUR, SMTP_MOT_DE_PASSE)
            smtp.send_message(message)


def nouveau_code(utilisateur):
    """Génère un code à 6 chiffres, l'enregistre (haché) dans le compte et le renvoie."""
    code = f"{secrets.randbelow(1_000_000):06d}"
    maintenant = time.time()
    utilisateur["code"] = {"empreinte": hacher_code(code), "expire": maintenant + DUREE_CODE,
                           "essais": 0, "envoye_le": maintenant}
    return code


def trop_d_echecs(email):
    limite = time.time() - FENETRE_ECHECS
    recents = [t for t in echecs_connexion.get(email, []) if t > limite]
    echecs_connexion[email] = recents
    return len(recents) >= ECHECS_CONNEXION_MAX


def chemin_calendrier(email):
    return DOSSIER_CALENDRIERS / f"{email}.json"


def lire_seances(email):
    chemin = chemin_calendrier(email)
    if not chemin.exists():
        return []
    return json.loads(chemin.read_text(encoding="utf-8")).get("seances", [])


def ecrire_seances(email, seances):
    """Écriture atomique du calendrier, comme pour les comptes."""
    DOSSIER_CALENDRIERS.mkdir(parents=True, exist_ok=True)
    descripteur, temporaire = tempfile.mkstemp(dir=DOSSIER_CALENDRIERS, suffix=".tmp")
    with os.fdopen(descripteur, "w", encoding="utf-8") as fichier:
        json.dump({"email": email, "seances": seances}, fichier, ensure_ascii=False, indent=2)
    os.chmod(temporaire, 0o600)
    os.replace(temporaire, chemin_calendrier(email))


def nettoyer_seance(donnees):
    """Valide une séance envoyée par le navigateur. Renvoie (seance, None) ou (None, message d'erreur)."""
    date = str(donnees.get("date") or "")
    if not MOTIF_DATE.match(date):
        return None, "Date invalide."
    try:
        time.strptime(date, "%Y-%m-%d")
    except ValueError:
        return None, "Date invalide."
    type_seance = str(donnees.get("type") or "")
    if type_seance not in TYPES_SEANCE:
        return None, "Choisis un type de séance."

    def nombre(cle, maximum, entier=False):
        valeur = donnees.get(cle)
        if valeur in (None, ""):
            return None
        valeur = float(valeur)
        if not 0 <= valeur <= maximum or valeur != valeur:   # refuse aussi NaN
            raise ValueError
        return int(round(valeur)) if entier else round(valeur, 2)

    try:
        distance = nombre("distance", 1000)
    except (TypeError, ValueError):
        return None, "La distance doit être un nombre de kilomètres entre 0 et 1000."
    try:
        duree = nombre("duree", 1440, entier=True)
    except (TypeError, ValueError):
        return None, "La durée doit être un nombre de minutes entre 0 et 1440."
    note = str(donnees.get("note") or "").strip()[:300]
    return {"date": date, "type": type_seance, "distance": distance, "duree": duree, "note": note}, None


def normaliser_identifiant(valeur):
    """Email d'un utilisateur, ou ID_ADMIN si l'on tape « Projet HG »."""
    if str(valeur or "").strip().lower() == NOM_ADMIN.lower():
        return ID_ADMIN
    return normaliser_email(valeur)


def nom_affiche(utilisateur):
    if not utilisateur:
        return ""
    return utilisateur.get("nom") or utilisateur["email"]


def nettoyer_nom(valeur):
    """Nom d'utilisateur : 2 à 30 caractères, sans caractère de contrôle. Renvoie None si invalide."""
    nom = re.sub(r"\s+", " ", str(valeur or "")).strip()
    if not NOM_MIN <= len(nom) <= NOM_MAX or any(ord(c) < 32 for c in nom):
        return None
    if nom.lower() == NOM_ADMIN.lower():
        return None      # personne ne peut se faire passer pour l'administrateur
    return nom


def chemin_photo(identifiant):
    return DOSSIER_PHOTOS / f"{identifiant}.jpg"


def chemin_messages(identifiant):
    return DOSSIER_MESSAGES / f"{identifiant}.json"


def lire_conversation(identifiant):
    chemin = chemin_messages(identifiant)
    if not chemin.exists():
        return {"email": identifiant, "messages": [], "lu_admin": 0, "lu_utilisateur": 0}
    return json.loads(chemin.read_text(encoding="utf-8"))


def ecrire_json(dossier, chemin, contenu):
    """Écriture atomique d'un fichier JSON lisible par le seul propriétaire."""
    dossier.mkdir(parents=True, exist_ok=True)
    descripteur, temporaire = tempfile.mkstemp(dir=dossier, suffix=".tmp")
    with os.fdopen(descripteur, "w", encoding="utf-8") as fichier:
        json.dump(contenu, fichier, ensure_ascii=False, indent=2)
    os.chmod(temporaire, 0o600)
    os.replace(temporaire, chemin)


def ecrire_conversation(conversation):
    ecrire_json(DOSSIER_MESSAGES, chemin_messages(conversation["email"]), conversation)


def non_lus(conversation, pour_admin):
    """Messages de l'autre personne arrivés après la dernière lecture."""
    auteur = "utilisateur" if pour_admin else "admin"
    depuis = conversation.get("lu_admin" if pour_admin else "lu_utilisateur", 0)
    return sum(1 for m in conversation["messages"] if m["de"] == auteur and m["date"] > depuis)


def toutes_les_conversations():
    if not DOSSIER_MESSAGES.exists():
        return []
    return [json.loads(f.read_text(encoding="utf-8")) for f in DOSSIER_MESSAGES.glob("*.json")]


def creer_admin():
    """Crée (ou réinitialise) le compte administrateur. Mot de passe demandé au clavier."""
    mot_de_passe = os.environ.get("HG_ADMIN_MOT_DE_PASSE") or getpass.getpass("Mot de passe de « Projet HG » : ")
    if not os.environ.get("HG_ADMIN_MOT_DE_PASSE") and getpass.getpass("Confirme le mot de passe : ") != mot_de_passe:
        sys.exit("Les deux mots de passe sont différents. Rien n'a été modifié.")
    if len(mot_de_passe) < LONGUEUR_MDP_MIN:
        sys.exit(f"Le mot de passe doit faire au moins {LONGUEUR_MDP_MIN} caractères.")
    admin = lire_utilisateur(ID_ADMIN) or {"email": ID_ADMIN, "cree_le": time.strftime("%Y-%m-%d %H:%M:%S")}
    admin.update({"nom": NOM_ADMIN, "admin": True, "verifie": True,
                  "mot_de_passe": hacher_mot_de_passe(mot_de_passe)})
    ecrire_utilisateur(admin)
    print(f"Compte administrateur « {NOM_ADMIN} » enregistré (mot de passe haché).")


def cle_session(jeton):
    """On ne garde que l'empreinte du jeton : le fichier seul ne permet pas d'usurper une session."""
    return hashlib.sha256(jeton.encode("utf-8")).hexdigest()


def charger_sessions():
    if FICHIER_SESSIONS.exists():
        maintenant = time.time()
        donnees = json.loads(FICHIER_SESSIONS.read_text(encoding="utf-8"))
        sessions.update({cle: s for cle, s in donnees.items() if s["expire"] > maintenant})


def enregistrer_sessions():
    FICHIER_SESSIONS.parent.mkdir(parents=True, exist_ok=True)
    maintenant = time.time()
    for cle in [c for c, s in sessions.items() if s["expire"] <= maintenant]:
        del sessions[cle]
    descripteur, temporaire = tempfile.mkstemp(dir=FICHIER_SESSIONS.parent, suffix=".tmp")
    with os.fdopen(descripteur, "w", encoding="utf-8") as fichier:
        json.dump(sessions, fichier)
    os.chmod(temporaire, 0o600)
    os.replace(temporaire, FICHIER_SESSIONS)


def ouvrir_session(email):
    jeton = secrets.token_urlsafe(32)
    sessions[cle_session(jeton)] = {"email": email, "expire": time.time() + DUREE_SESSION}
    enregistrer_sessions()
    return jeton


# --- Requêtes ----------------------------------------------------------------------

class Gestionnaire(SimpleHTTPRequestHandler):
    """Sert les fichiers du site et répond aux appels /api/…"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(RACINE_SITE), **kwargs)

    # Fichiers statiques : on refuse les dossiers internes et les fichiers cachés.
    def send_head(self):
        chemin = self.path.split("?", 1)[0].split("#", 1)[0]
        morceaux = [m for m in chemin.split("/") if m]
        if morceaux and (morceaux[0] in DOSSIERS_INTERDITS or any(m.startswith(".") for m in morceaux)):
            self.send_error(HTTPStatus.NOT_FOUND)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        # Fichiers du site : le navigateur revérifie à chaque visite, pour voir tout de suite
        # les modifications (les réponses /api/ ont déjà « no-store »).
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        adresse = urlsplit(self.path)
        parametres = {cle: valeurs[0] for cle, valeurs in parse_qs(adresse.query).items()}
        routes_get = {
            "/api/moi": self.moi,
            "/api/photo": self.photo,
            "/api/messages": self.messages,
            "/api/conversations": self.conversations,
        }
        if adresse.path in routes_get:
            return routes_get[adresse.path](parametres)
        if self.path.split("?", 1)[0] == "/api/seances":
            email = self.email_connecte()
            if not email:
                return self.repondre(HTTPStatus.UNAUTHORIZED, {"erreur": "Connecte-toi pour voir ton calendrier."})
            with verrou:
                seances = lire_seances(email)
            return self.repondre(HTTPStatus.OK, {"seances": seances})
        if self.path.startswith("/api/"):
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Adresse inconnue."})
        return super().do_GET()

    def do_POST(self):
        routes = {
            "/api/inscription": self.inscription,
            "/api/verification": self.verification,
            "/api/renvoyer-code": self.renvoyer_code,
            "/api/connexion": self.connexion,
            "/api/deconnexion": self.deconnexion,
            "/api/seances/ajouter": self.ajouter_seance,
            "/api/seances/modifier": self.modifier_seance,
            "/api/seances/supprimer": self.supprimer_seance,
            "/api/profil": self.modifier_profil,
            "/api/profil/photo": self.envoyer_photo,
            "/api/profil/photo/supprimer": self.supprimer_photo,
            "/api/messages/envoyer": self.envoyer_message,
        }
        # Routes réservées aux personnes connectées : l'identifiant est lu avant le verrou.
        protegees = ("/api/seances/", "/api/profil", "/api/messages/")
        action = routes.get(self.path.split("?", 1)[0])
        if not action:
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Adresse inconnue."})
        # Le JSON obligatoire empêche un autre site d'envoyer un simple formulaire à notre place.
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            return self.repondre(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"erreur": "Format attendu : JSON."})
        try:
            taille = int(self.headers.get("Content-Length", "0"))
            limite = TAILLE_CORPS_PHOTO if self.path.startswith("/api/profil/photo") else TAILLE_CORPS_MAX
            if taille > limite:
                return self.repondre(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"erreur": "Requête trop longue."})
            donnees = json.loads(self.rfile.read(taille) or b"{}")
            if not isinstance(donnees, dict):
                raise ValueError
        except ValueError:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Requête illisible."})
        donnees.pop("_email", None)
        if self.path.startswith(protegees):
            email = self.email_connecte()
            if not email:
                return self.repondre(HTTPStatus.UNAUTHORIZED, {"erreur": "Ta session a expiré. Reconnecte-toi."})
            donnees["_email"] = email
        with verrou:
            return action(donnees)

    # --- Actions -------------------------------------------------------------------

    def inscription(self, donnees):
        email = normaliser_email(donnees.get("email"))
        mot_de_passe = str(donnees.get("motDePasse") or "")
        if not email:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Adresse email invalide.", "champ": "email"})
        if len(mot_de_passe) < LONGUEUR_MDP_MIN or len(mot_de_passe) > 200:
            return self.repondre(HTTPStatus.BAD_REQUEST, {
                "erreur": f"Ton mot de passe doit faire au moins {LONGUEUR_MDP_MIN} caractères.",
                "champ": "motDePasse"})
        utilisateur = lire_utilisateur(email)
        if utilisateur and utilisateur.get("verifie"):
            return self.repondre(HTTPStatus.CONFLICT, {
                "erreur": "Un compte existe déjà avec cette adresse. Connecte-toi.", "champ": "email"})
        if utilisateur and time.time() - utilisateur.get("code", {}).get("envoye_le", 0) < DELAI_RENVOI:
            return self.repondre(HTTPStatus.TOO_MANY_REQUESTS, {
                "erreur": "Un code vient d'être envoyé. Patiente une minute avant d'en demander un autre."})
        # Compte nouveau, ou inscription non terminée qu'on recommence.
        utilisateur = {"email": email, "mot_de_passe": hacher_mot_de_passe(mot_de_passe),
                       "verifie": False, "cree_le": time.strftime("%Y-%m-%d %H:%M:%S")}
        code = nouveau_code(utilisateur)
        if not self.envoyer(email, code):
            return None
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True, "email": email})

    def verification(self, donnees):
        email = normaliser_email(donnees.get("email"))
        code = re.sub(r"\s", "", str(donnees.get("code") or ""))
        utilisateur = lire_utilisateur(email) if email else None
        if not utilisateur:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Aucune inscription en cours pour cette adresse."})
        if utilisateur.get("verifie"):
            return self.repondre(HTTPStatus.CONFLICT, {"erreur": "Ce compte est déjà activé. Connecte-toi."})
        attendu = utilisateur.get("code") or {}
        if time.time() > attendu.get("expire", 0):
            return self.repondre(HTTPStatus.GONE, {"erreur": "Ce code a expiré. Demande un nouveau code."})
        if attendu.get("essais", 0) >= ESSAIS_CODE_MAX:
            return self.repondre(HTTPStatus.TOO_MANY_REQUESTS, {"erreur": "Trop d'essais. Demande un nouveau code."})
        if not hmac.compare_digest(hacher_code(code), attendu.get("empreinte", "")):
            attendu["essais"] = attendu.get("essais", 0) + 1
            ecrire_utilisateur(utilisateur)
            restants = ESSAIS_CODE_MAX - attendu["essais"]
            return self.repondre(HTTPStatus.BAD_REQUEST, {
                "erreur": f"Code incorrect. Il te reste {restants} essai{'s' if restants > 1 else ''}.",
                "champ": "code"})
        utilisateur["verifie"] = True
        utilisateur["verifie_le"] = time.strftime("%Y-%m-%d %H:%M:%S")
        utilisateur.pop("code", None)
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True, "email": email}, ouvrir_session(email))

    def renvoyer_code(self, donnees):
        email = normaliser_email(donnees.get("email"))
        utilisateur = lire_utilisateur(email) if email else None
        if not utilisateur or utilisateur.get("verifie"):
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Aucune inscription en attente pour cette adresse."})
        if time.time() - utilisateur.get("code", {}).get("envoye_le", 0) < DELAI_RENVOI:
            return self.repondre(HTTPStatus.TOO_MANY_REQUESTS, {
                "erreur": "Patiente une minute avant de demander un nouveau code."})
        code = nouveau_code(utilisateur)
        if not self.envoyer(email, code):
            return None
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True})

    def connexion(self, donnees):
        email = normaliser_identifiant(donnees.get("email"))
        mot_de_passe = str(donnees.get("motDePasse") or "")
        if not email:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Adresse email invalide.", "champ": "email"})
        if email == ID_ADMIN and not lire_utilisateur(ID_ADMIN):
            print("[INFO] Compte administrateur absent : lance « python3 serveur/serveur.py --creer-admin ».",
                  file=sys.stderr, flush=True)
        if trop_d_echecs(email):
            return self.repondre(HTTPStatus.TOO_MANY_REQUESTS, {
                "erreur": "Trop de tentatives. Réessaie dans 15 minutes."})
        utilisateur = lire_utilisateur(email)
        # Message identique que l'adresse existe ou non : on ne révèle pas qui est inscrit.
        if not utilisateur or not verifier_mot_de_passe(mot_de_passe, utilisateur["mot_de_passe"]):
            echecs_connexion.setdefault(email, []).append(time.time())
            return self.repondre(HTTPStatus.UNAUTHORIZED, {"erreur": "Email ou mot de passe incorrect."})
        if not utilisateur.get("verifie"):
            return self.repondre(HTTPStatus.FORBIDDEN, {
                "erreur": "Ton adresse n'est pas encore vérifiée. Entre le code reçu par mail.",
                "nonVerifie": True, "email": email})
        echecs_connexion.pop(email, None)
        return self.repondre(HTTPStatus.OK, {"ok": True, "email": email}, ouvrir_session(email))

    def deconnexion(self, _donnees):
        jeton = self.jeton_session()
        if sessions.pop(cle_session(jeton), None):
            enregistrer_sessions()
        return self.repondre(HTTPStatus.OK, {"ok": True}, jeton_session="")

    # --- Calendrier -----------------------------------------------------------------

    def ajouter_seance(self, donnees):
        email = donnees["_email"]
        seance, erreur = nettoyer_seance(donnees)
        if erreur:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": erreur})
        seances = lire_seances(email)
        if len(seances) >= SEANCES_MAX:
            return self.repondre(HTTPStatus.INSUFFICIENT_STORAGE, {"erreur": "Calendrier plein."})
        seance["id"] = secrets.token_hex(8)
        seances.append(seance)
        ecrire_seances(email, seances)
        return self.repondre(HTTPStatus.OK, {"seance": seance})

    def modifier_seance(self, donnees):
        email = donnees["_email"]
        seance, erreur = nettoyer_seance(donnees)
        if erreur:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": erreur})
        seances = lire_seances(email)
        for index, existante in enumerate(seances):
            if existante["id"] == donnees.get("id"):
                seance["id"] = existante["id"]
                seances[index] = seance
                ecrire_seances(email, seances)
                return self.repondre(HTTPStatus.OK, {"seance": seance})
        return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Séance introuvable."})

    def supprimer_seance(self, donnees):
        email = donnees["_email"]
        seances = lire_seances(email)
        restantes = [s for s in seances if s["id"] != donnees.get("id")]
        if len(restantes) == len(seances):
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Séance introuvable."})
        ecrire_seances(email, restantes)
        return self.repondre(HTTPStatus.OK, {"ok": True})

    # --- Profil ---------------------------------------------------------------------

    def moi(self, _parametres):
        identifiant = self.email_connecte()
        if not identifiant:
            return self.repondre(HTTPStatus.OK, {"connecte": False, "email": None})
        with verrou:
            utilisateur = lire_utilisateur(identifiant) or {"email": identifiant}
            est_admin = identifiant == ID_ADMIN
            if est_admin:
                total = sum(non_lus(c, True) for c in toutes_les_conversations())
            else:
                total = non_lus(lire_conversation(identifiant), False)
        return self.repondre(HTTPStatus.OK, {
            "connecte": True, "email": identifiant, "nom": nom_affiche(utilisateur),
            "nomPersonnalise": bool(utilisateur.get("nom")) and not est_admin,
            "photo": utilisateur.get("photo"), "admin": est_admin, "nonLus": total})

    def modifier_profil(self, donnees):
        identifiant = donnees["_email"]
        if identifiant == ID_ADMIN:
            return self.repondre(HTTPStatus.FORBIDDEN, {"erreur": "Le nom de l'administrateur reste « Projet HG »."})
        nom = nettoyer_nom(donnees.get("nom"))
        if not nom:
            return self.repondre(HTTPStatus.BAD_REQUEST, {
                "erreur": f"Ton nom doit faire entre {NOM_MIN} et {NOM_MAX} caractères (et ne peut pas être « {NOM_ADMIN} »).",
                "champ": "nom"})
        utilisateur = lire_utilisateur(identifiant)
        utilisateur["nom"] = nom
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True, "nom": nom})

    def envoyer_photo(self, donnees):
        identifiant = donnees["_email"]
        image = str(donnees.get("image") or "")
        prefixe = "data:image/jpeg;base64,"
        try:
            if not image.startswith(prefixe):
                raise ValueError
            octets = base64.b64decode(image[len(prefixe):], validate=True)
        except ValueError:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Image illisible. Choisis une photo JPEG, PNG ou WebP."})
        # Le navigateur convertit toujours en JPEG : on vérifie la signature du fichier.
        if not octets.startswith(b"\xff\xd8\xff") or len(octets) > PHOTO_TAILLE_MAX:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Image refusée (format ou taille)."})
        DOSSIER_PHOTOS.mkdir(parents=True, exist_ok=True)
        descripteur, temporaire = tempfile.mkstemp(dir=DOSSIER_PHOTOS, suffix=".tmp")
        with os.fdopen(descripteur, "wb") as fichier:
            fichier.write(octets)
        os.chmod(temporaire, 0o600)
        os.replace(temporaire, chemin_photo(identifiant))
        utilisateur = lire_utilisateur(identifiant)
        utilisateur["photo"] = int(time.time())     # version : force le rafraîchissement de l'image
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True, "photo": utilisateur["photo"]})

    def supprimer_photo(self, donnees):
        identifiant = donnees["_email"]
        chemin_photo(identifiant).unlink(missing_ok=True)
        utilisateur = lire_utilisateur(identifiant)
        utilisateur.pop("photo", None)
        ecrire_utilisateur(utilisateur)
        return self.repondre(HTTPStatus.OK, {"ok": True})

    def photo(self, parametres):
        """Photo de profil. Chacun voit la sienne et celle de l'admin ; l'admin voit toutes les photos."""
        demandeur = self.email_connecte()
        cible = parametres.get("de", "")
        cible = ID_ADMIN if cible == ID_ADMIN else normaliser_email(cible)
        if not demandeur or not cible or (demandeur not in (cible, ID_ADMIN) and cible != ID_ADMIN):
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Photo introuvable."})
        chemin = chemin_photo(cible)
        if not chemin.exists():
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Photo introuvable."})
        octets = chemin.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "image/jpeg")
        self.send_header("Content-Length", str(len(octets)))
        # L'adresse contient la version (?v=…) : le navigateur peut garder l'image en cache.
        self.send_header("Cache-Control", "private, max-age=86400")
        self.end_headers()
        self.wfile.write(octets)
        return None

    # --- Messagerie -----------------------------------------------------------------

    def messages(self, parametres):
        """Conversation avec l'admin. L'admin précise ?avec=<email> pour lire celle d'un utilisateur."""
        identifiant = self.email_connecte()
        if not identifiant:
            return self.repondre(HTTPStatus.UNAUTHORIZED, {"erreur": "Connecte-toi pour discuter avec le coach."})
        est_admin = identifiant == ID_ADMIN
        cible = normaliser_email(parametres.get("avec")) if est_admin else identifiant
        with verrou:
            if not cible or not lire_utilisateur(cible):
                return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Utilisateur introuvable."})
            conversation = lire_conversation(cible)
            # Ouvrir la conversation vaut lecture des messages reçus.
            if non_lus(conversation, est_admin):
                conversation["lu_admin" if est_admin else "lu_utilisateur"] = time.time()
                ecrire_conversation(conversation)
            utilisateur = lire_utilisateur(cible)
            admin = lire_utilisateur(ID_ADMIN) or {}
        return self.repondre(HTTPStatus.OK, {
            "messages": conversation["messages"],
            "utilisateur": {"email": cible, "nom": nom_affiche(utilisateur), "photo": utilisateur.get("photo")},
            "admin": {"nom": NOM_ADMIN, "photo": admin.get("photo")},
            # Pour afficher « Lu » sous le dernier message envoyé.
            "luParAutre": conversation.get("lu_utilisateur" if est_admin else "lu_admin", 0)})

    def conversations(self, _parametres):
        """Boîte de réception de l'admin : une ligne par utilisateur ayant écrit."""
        if self.email_connecte() != ID_ADMIN:
            return self.repondre(HTTPStatus.FORBIDDEN, {"erreur": "Réservé à l'administrateur."})
        liste = []
        with verrou:
            for conversation in toutes_les_conversations():
                if not conversation["messages"]:
                    continue
                utilisateur = lire_utilisateur(conversation["email"]) or {"email": conversation["email"]}
                dernier = conversation["messages"][-1]
                liste.append({"email": conversation["email"], "nom": nom_affiche(utilisateur),
                              "photo": utilisateur.get("photo"), "nonLus": non_lus(conversation, True),
                              "dernier": {"texte": dernier["texte"][:120], "date": dernier["date"], "de": dernier["de"]}})
        liste.sort(key=lambda c: c["dernier"]["date"], reverse=True)
        return self.repondre(HTTPStatus.OK, {"conversations": liste})

    def envoyer_message(self, donnees):
        identifiant = donnees["_email"]
        texte = str(donnees.get("texte") or "").strip()
        if not texte:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": "Écris ton message avant de l'envoyer."})
        if len(texte) > MESSAGE_MAX:
            return self.repondre(HTTPStatus.BAD_REQUEST, {"erreur": f"Message trop long ({MESSAGE_MAX} caractères maximum)."})
        est_admin = identifiant == ID_ADMIN
        cible = normaliser_email(donnees.get("a")) if est_admin else identifiant
        if not cible or not lire_utilisateur(cible):
            return self.repondre(HTTPStatus.NOT_FOUND, {"erreur": "Destinataire introuvable."})
        conversation = lire_conversation(cible)
        if len(conversation["messages"]) >= MESSAGES_MAX:
            return self.repondre(HTTPStatus.INSUFFICIENT_STORAGE, {"erreur": "Conversation pleine."})
        message = {"id": secrets.token_hex(8), "de": "admin" if est_admin else "utilisateur",
                   "texte": texte, "date": time.time()}
        conversation["messages"].append(message)
        # Écrire un message vaut lecture de ce qui précède.
        conversation["lu_admin" if est_admin else "lu_utilisateur"] = message["date"]
        ecrire_conversation(conversation)
        return self.repondre(HTTPStatus.OK, {"message": message})

    # --- Aides ---------------------------------------------------------------------

    def envoyer(self, email, code):
        """Envoie le code ; en cas d'échec SMTP, répond une erreur et renvoie False."""
        try:
            envoyer_code(email, code)
            return True
        except (smtplib.SMTPException, OSError) as erreur:
            print(f"[ERREUR] Envoi du mail à {email} impossible : {erreur}", file=sys.stderr, flush=True)
            self.repondre(HTTPStatus.BAD_GATEWAY, {
                "erreur": "Le mail n'a pas pu être envoyé. Réessaie dans quelques minutes."})
            return False

    def jeton_session(self):
        cookie = SimpleCookie(self.headers.get("Cookie", ""))
        return cookie[NOM_COOKIE].value if NOM_COOKIE in cookie else ""

    def email_connecte(self):
        with verrou:
            cle = cle_session(self.jeton_session())
            session = sessions.get(cle)
            if not session:
                return None
            if time.time() > session["expire"]:
                sessions.pop(cle, None)
                return None
            return session["email"]

    def repondre(self, statut, contenu, jeton_session=None):
        """Répond en JSON. jeton_session : None = cookie inchangé, "" = cookie effacé."""
        corps = json.dumps(contenu, ensure_ascii=False).encode("utf-8")
        self.send_response(statut)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corps)))
        self.send_header("Cache-Control", "no-store")
        if jeton_session is not None:
            duree = DUREE_SESSION if jeton_session else 0
            cookie = f"{NOM_COOKIE}={jeton_session}; Path=/; Max-Age={duree}; HttpOnly; SameSite=Strict"
            if COOKIE_SECURISE:
                cookie += "; Secure"
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(corps)


def main():
    DOSSIER_UTILISATEURS.mkdir(parents=True, exist_ok=True)
    charger_sessions()
    serveur = ThreadingHTTPServer((HOTE, PORT), Gestionnaire)
    print(f"Projet HG : http://{'localhost' if HOTE == '127.0.0.1' else HOTE}:{PORT}/")
    print(f"Comptes enregistrés dans : {DOSSIER_UTILISATEURS}")
    if MODE_TEST:
        print("MODE TEST : aucun mail n'est envoyé, les codes s'affichent ici.")
    if not lire_utilisateur(ID_ADMIN):
        print("Pas encore de compte administrateur : python3 serveur/serveur.py --creer-admin")
    else:
        print(f"Envoi des mails via {SMTP_HOTE}:{SMTP_PORT} ({EXPEDITEUR}).")
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur.")


if __name__ == "__main__":
    if "--creer-admin" in sys.argv:
        creer_admin()
    else:
        main()
