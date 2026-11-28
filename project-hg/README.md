# Projet HG — Site de coaching musculation & running

Site pour aider les gens à se remettre en forme : QCM de profil d'athlète, guides
(sèche, prise de masse), coaching explosivité, morpho-anatomie et adaptation de
l'entraînement à son sport.

## Contenu du dépôt

| Fichier | Rôle |
|---|---|
| `AGENTS.md` | Présentation du projet, règles communes et équipe d'agents IA |
| `.claude/agents/` | Définition de chaque agent (chef de projet, coach, designer, dev, SEO, QA) |
| `PROMPT.md` | Cahier des charges / prompt à donner à l'IA pour générer le site |

## Générer le site

Avec Claude Code, ouvert à la racine du dépôt :

```bash
claude "Lis PROMPT.md et exécute-le en utilisant les agents de .claude/agents/"
```

Avec une autre IA : copie le contenu de `PROMPT.md` (elle lira `AGENTS.md` si elle le gère).

## Lancer le site en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```
