#!/bin/sh
# Enregistre à la main une délégation dans activity.json, avec le même script que les hooks.
# Sert quand les hooks de .claude/settings.json ne sont pas actifs (session ouverte hors de project-hg/).
# Usage : journal-manuel.sh debut <id> <agent> "<[S|M|L] tâche>" <modele> <effort>
#         journal-manuel.sh fin <id> <tokens>
DOSSIER=$(dirname "$0")
case "$1" in
  debut) printf '{"hook_event_name":"PreToolUse","tool_name":"Agent","tool_use_id":"%s","tool_input":{"subagent_type":"%s","description":"%s","model":"%s","effort":"%s"}}' "$2" "$3" "$4" "$5" "$6" | python3 "$DOSSIER/hook.py" ;;
  fin) printf '{"hook_event_name":"PostToolUse","tool_name":"Agent","tool_use_id":"%s","tool_response":{"status":"completed","usage":{"input_tokens":%s}}}' "$2" "${3:-0}" | python3 "$DOSSIER/hook.py" ;;
esac
