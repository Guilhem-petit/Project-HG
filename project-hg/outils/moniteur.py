#!/usr/bin/env python3
"""Moniteur temps réel des agents et des tokens, dans le terminal.

À lancer dans un second terminal pendant que Claude Code travaille dans le premier :
    python3 outils/moniteur.py            (depuis project-hg/, Ctrl+C pour quitter)

Affiche, rafraîchi toutes les 2 secondes :
  - les jauges de tokens du jour et de la semaine (même calcul que la status line :
    .claude/statusline.js, budget dans .claude/token-budget.json) ;
  - chaque agent : statut (actif / en attente / inactif), tâche, niveau S/M/L, modèle,
    durée de la tâche en cours, tâches terminées, tokens ;
  - les 8 dernières délégations.
Source des agents : outils/dashboard/activity.json, écrit par les hooks Claude Code.
Aucune dépendance (Python 3 standard + Node.js pour le calcul des tokens).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import time
from datetime import datetime, timezone

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ACTIVITE = os.path.join(RACINE, "outils", "dashboard", "activity.json")
STATUSLINE = os.path.join(RACINE, ".claude", "statusline.js")
AGENTS = ["chef-de-projet", "coach-expert", "designer-ui", "dev-frontend", "seo-marketing", "qa-testeur"]
ATTENTE_S = 30 * 60
INTERVALLE_S = 2

GRAS, GRIS, VERT, ORANGE, ROUGE, FIN = "\033[1m", "\033[90m", "\033[32m", "\033[38;5;208m", "\033[31m", "\033[0m"
SPINNER = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"


def lire_activite():
    try:
        with open(ACTIVITE, encoding="utf-8") as f:
            return json.load(f).get("taches", [])
    except (OSError, ValueError):
        return []


def jauges_tokens():
    """Réutilise la status line (cache incrémental, ~50 ms) pour les barres jour et semaine."""
    try:
        sortie = subprocess.run(["node", STATUSLINE], input="{}", capture_output=True,
                                text=True, timeout=5, cwd=RACINE).stdout
        lignes = [l for l in sortie.splitlines() if l.startswith(("Jour", "Semaine"))]
        return lignes or [GRIS + "Jauges indisponibles (aucun journal Claude Code trouvé)." + FIN]
    except (OSError, subprocess.SubprocessError):
        return [ROUGE + "Node.js introuvable : installe-le pour afficher les jauges de tokens." + FIN]


def date(iso):
    try:
        return datetime.fromisoformat(iso)
    except (TypeError, ValueError):
        return None


def duree(secondes):
    secondes = int(max(0, secondes))
    return f"{secondes // 60} min {secondes % 60:02d} s" if secondes >= 60 else f"{secondes} s"


def tokens(n):
    n = n or 0
    if n >= 1e6:
        return f"{n / 1e6:.2f}".rstrip("0").rstrip(".").replace(".", ",") + "M"
    return f"{round(n / 1e3)}k" if n >= 1e3 else str(n)


def couper(texte, largeur):
    return texte if len(texte) <= largeur else texte[: max(0, largeur - 1)] + "…"


def ecran(tour):
    largeur = shutil.get_terminal_size((100, 40)).columns
    maintenant = datetime.now(timezone.utc)
    taches = lire_activite()
    lignes = [f"{GRAS}PROJET HG · agents et tokens{FIN}   {GRIS}{datetime.now().strftime('%H:%M:%S')} · Ctrl+C pour quitter{FIN}", ""]
    lignes += jauges_tokens()
    lignes += ["", f"{GRAS}{'Agent':<16} {'Statut':<12} {'Niv.':<5} {'Modèle':<8} {'En cours':<11} {'Fini':>4} {'Tokens':>7}  Tâche{FIN}"]

    noms = AGENTS + sorted({t.get("agent") for t in taches} - set(AGENTS) - {None})
    for nom in noms:
        siennes = [t for t in taches if t.get("agent") == nom]
        ouverte = next((t for t in reversed(siennes) if not t.get("fin")), None)
        derniere = siennes[-1] if siennes else {}
        recente = date(derniere.get("fin") or derniere.get("debut"))
        if ouverte:
            statut = f"{VERT}{SPINNER[tour % len(SPINNER)]} actif    {FIN}"
            ecoule = duree((maintenant - date(ouverte["debut"])).total_seconds()) if date(ouverte.get("debut")) else ""
        elif recente and (maintenant - recente).total_seconds() < ATTENTE_S:
            statut, ecoule = f"{ORANGE}en attente {FIN}", ""
        else:
            statut, ecoule = f"{GRIS}inactif    {FIN}", ""
        ref = ouverte or derniere
        tache = (ouverte or {}).get("tache") or (("dernière : " + derniere["tache"]) if derniere.get("tache") else "")
        total = sum(t.get("tokens") or 0 for t in siennes)
        finies = sum(1 for t in siennes if t.get("fin"))
        debut = f"{nom:<16} {statut} {ref.get('niveau') or '-':<5} {(ref.get('modele') or '-')[:8]:<8} {ecoule:<11} {finies:>4} {tokens(total):>7}  "
        lignes.append(debut + couper(tache, max(10, largeur - 72)))

    lignes += ["", f"{GRAS}Dernières délégations{FIN}"]
    if not taches:
        lignes.append(GRIS + "Aucune pour l'instant. Elles apparaissent dès que Claude Code délègue à un agent." + FIN)
    for t in taches[-8:][::-1]:
        heure = date(t.get("debut"))
        heure = heure.astimezone().strftime("%H:%M") if heure else "--:--"
        etat = duree((t.get("duree_ms") or 0) / 1000) if t.get("fin") else VERT + "en cours" + FIN
        lignes.append(couper(f"{heure}  [{t.get('niveau') or '-'}] {t.get('agent')} · {t.get('tache')} · {etat}", largeur + 10))
    return lignes


def principal():
    if not sys.stdout.isatty():
        print("\n".join(re.sub(r"\033\[[0-9;]*m", "", l) for l in ecran(0)))
        return
    sys.stdout.write("\033[?25l")  # masque le curseur
    tour = 0
    try:
        while True:
            sys.stdout.write("\033[H\033[2J" + "\n".join(ecran(tour)) + "\n")
            sys.stdout.flush()
            tour += 1
            time.sleep(INTERVALLE_S)
    except KeyboardInterrupt:
        pass
    finally:
        sys.stdout.write("\033[?25h\n")


if __name__ == "__main__":
    principal()
