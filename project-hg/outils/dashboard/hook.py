#!/usr/bin/env python3
"""Hook Claude Code qui alimente le tableau de bord des agents.

Déclaré dans .claude/settings.json sur les événements :
  - PreToolUse (matcher "Agent")  : début d'une délégation à un sous-agent
  - PostToolUse (matcher "Agent") : fin d'une délégation au premier plan
  - SubagentStop                  : fin d'un sous-agent (premier plan ou arrière-plan)
  - Stop                          : fin d'un tour de la session principale

Chaque début et chaque fin de tâche est écrit dans outils/dashboard/activity.json :
  { "taches": [ { id, agent, tache, niveau, modele, effort, debut, fin, duree_ms,
                  tokens, statut, agent_id } ], "derniere_activite": ... }

Le niveau S/M/L est lu dans la description de la délégation, écrite par
chef-de-projet sous la forme "[M] Écrire la page guides".
Le hook ne bloque jamais Claude Code : toute erreur est ignorée (code 0).
"""
import fcntl
import json
import os
import re
import sys
from datetime import datetime, timezone

DOSSIER = os.path.dirname(os.path.abspath(__file__))
FICHIER = os.path.join(DOSSIER, "activity.json")
VERROU = os.path.join(DOSSIER, ".activity.lock")
DOSSIER_AGENTS = os.path.join(DOSSIER, "..", "..", ".claude", "agents")
MAX_TACHES = 500

# Grille S/M/L : modèle et effort par défaut si l'appel n'en précise pas.
GRILLE = {
    "S": {"modele": "haiku", "effort": "low"},
    "M": {"modele": "sonnet", "effort": "medium"},
    "L": {"modele": "opus", "effort": "high"},
}


def maintenant():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def lire_activite():
    try:
        with open(FICHIER, encoding="utf-8") as f:
            donnees = json.load(f)
        donnees.setdefault("taches", [])
        return donnees
    except (OSError, ValueError):
        return {"taches": []}


def ecrire_activite(donnees):
    donnees["taches"] = donnees["taches"][-MAX_TACHES:]
    donnees["derniere_activite"] = maintenant()
    temporaire = FICHIER + ".tmp"
    with open(temporaire, "w", encoding="utf-8") as f:
        json.dump(donnees, f, ensure_ascii=False, indent=2)
    os.replace(temporaire, FICHIER)


def modele_par_defaut(agent):
    """Lit le champ model: du frontmatter de l'agent, s'il existe."""
    chemin = os.path.join(DOSSIER_AGENTS, f"{agent}.md")
    try:
        with open(chemin, encoding="utf-8") as f:
            entete = f.read(2000)
        trouve = re.search(r"^model:\s*(\S+)", entete, re.MULTILINE)
        return trouve.group(1) if trouve else ""
    except OSError:
        return ""


def niveau_depuis(texte):
    trouve = re.match(r"\s*\[([SML])\]", texte or "")
    return trouve.group(1) if trouve else ""


def tokens_transcript(chemin):
    """Additionne les tokens (entrée, sortie, cache) d'un transcript de sous-agent."""
    total = 0
    vus = set()
    try:
        with open(chemin, encoding="utf-8") as f:
            for ligne in f:
                if '"usage"' not in ligne:
                    continue
                try:
                    objet = json.loads(ligne)
                except ValueError:
                    continue
                message = objet.get("message") or {}
                usage = message.get("usage")
                if not usage:
                    continue
                cle = (message.get("id"), objet.get("requestId"))
                if cle in vus:
                    continue
                vus.add(cle)
                total += sum(usage.get(k) or 0 for k in (
                    "input_tokens", "output_tokens",
                    "cache_creation_input_tokens", "cache_read_input_tokens"))
    except OSError:
        pass
    return total


def duree_ms(debut, fin):
    try:
        return int((datetime.fromisoformat(fin) - datetime.fromisoformat(debut)).total_seconds() * 1000)
    except (TypeError, ValueError):
        return None


def terminer(tache, tokens=None):
    tache["fin"] = maintenant()
    tache["duree_ms"] = duree_ms(tache.get("debut"), tache["fin"])
    tache["statut"] = "termine"
    if tokens:
        tache["tokens"] = tokens


def sur_pre_agent(entree, donnees):
    outil = entree.get("tool_input") or {}
    agent = outil.get("subagent_type") or "general-purpose"
    description = outil.get("description") or ""
    niveau = niveau_depuis(description)
    modele = outil.get("model") or modele_par_defaut(agent) or GRILLE.get(niveau, {}).get("modele", "")
    donnees["taches"].append({
        "id": entree.get("tool_use_id") or maintenant(),
        "agent": agent,
        "tache": re.sub(r"^\s*\[[SML]\]\s*", "", description),
        "niveau": niveau,
        "modele": modele,
        "effort": outil.get("effort") or GRILLE.get(niveau, {}).get("effort", ""),
        "debut": maintenant(),
        "fin": None,
        "duree_ms": None,
        "tokens": 0,
        "statut": "actif",
        "agent_id": None,
    })


def sur_post_agent(entree, donnees):
    reponse = entree.get("tool_response") or {}
    identifiant = entree.get("tool_use_id")
    for tache in reversed(donnees["taches"]):
        if tache.get("id") != identifiant:
            continue
        tache["agent_id"] = reponse.get("agentId") or tache.get("agent_id")
        if reponse.get("resolvedModel"):
            tache["modele"] = reponse["resolvedModel"]
        if reponse.get("status") == "completed" and not tache.get("fin"):
            usage = reponse.get("usage") or {}
            tokens = sum(usage.get(k) or 0 for k in (
                "input_tokens", "output_tokens",
                "cache_creation_input_tokens", "cache_read_input_tokens"))
            terminer(tache, tokens or reponse.get("totalTokens"))
        elif reponse.get("status") == "async_launched":
            tache["statut"] = "arriere-plan"
        break


def sur_subagent_stop(entree, donnees):
    agent_id = entree.get("agent_id")
    agent_type = entree.get("agent_type")
    tokens = tokens_transcript(entree.get("agent_transcript_path") or "")
    # On cherche d'abord par identifiant, puis la plus ancienne tâche ouverte du même agent.
    candidats = [t for t in donnees["taches"] if agent_id and t.get("agent_id") == agent_id]
    if not candidats:
        candidats = [t for t in donnees["taches"] if not t.get("fin") and t.get("agent") == agent_type]
    if candidats:
        tache = candidats[0]
        if tache.get("fin"):
            # Un sous-agent relancé (SendMessage) : on cumule.
            tache["tokens"] = max(tache.get("tokens") or 0, tokens)
        else:
            terminer(tache, tokens)


def principal():
    try:
        entree = json.load(sys.stdin)
    except ValueError:
        return
    evenement = entree.get("hook_event_name")
    with open(VERROU, "w") as verrou:
        fcntl.flock(verrou, fcntl.LOCK_EX)
        donnees = lire_activite()
        if evenement == "PreToolUse" and entree.get("tool_name") in ("Agent", "Task"):
            sur_pre_agent(entree, donnees)
        elif evenement == "PostToolUse" and entree.get("tool_name") in ("Agent", "Task"):
            sur_post_agent(entree, donnees)
        elif evenement == "SubagentStop":
            sur_subagent_stop(entree, donnees)
        elif evenement == "Stop":
            pass  # met seulement à jour derniere_activite
        else:
            return
        ecrire_activite(donnees)


if __name__ == "__main__":
    try:
        principal()
    except Exception:  # le tableau de bord ne doit jamais bloquer Claude Code
        pass
    sys.exit(0)
