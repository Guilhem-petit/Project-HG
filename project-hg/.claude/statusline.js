#!/usr/bin/env node
/*
 * Status line Claude Code du Projet HG.
 *
 * Affiche deux barres de consommation de tokens (jour et semaine), le modèle
 * et l'agent actif. Données d'entrée : le JSON envoyé par Claude Code sur stdin
 * (voir https://code.claude.com/docs/en/statusline).
 *
 * Priorité des sources :
 *   1. rate_limits.seven_day.used_percentage (limite réelle du forfait, fournie
 *      par Claude Code aux abonnés Pro / Max) pour la barre "Semaine".
 *      Claude Code ne fournit pas de limite "jour" : seule la fenêtre de 5 h
 *      existe (rate_limits.five_hour), affichée en complément si présente.
 *   2. Sinon : somme des tokens (entrée + sortie + création et lecture de cache)
 *      lue dans les journaux locaux ~/.claude/projects/**\/*.jsonl, comparée au
 *      budget de .claude/token-budget.json.
 *
 * Rapidité : les journaux sont lus de façon incrémentale (on reprend à l'octet
 * où on s'était arrêté) et les totaux sont mis en cache dans
 * ~/.cache/projet-hg-statusline.json. Un appel courant prend quelques ms.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const FUSEAU = 'Europe/Paris';
const DOSSIER_PROJET = path.resolve(__dirname, '..');
const FICHIER_BUDGET = path.join(__dirname, 'token-budget.json');
const DOSSIER_JOURNAUX = path.join(os.homedir(), '.claude', 'projects');
const FICHIER_CACHE = path.join(os.homedir(), '.cache', 'projet-hg-statusline.json');
const BUDGET_DEFAUT = { jour: 200000, semaine: 1400000 };
const LARGEUR_BARRE = 12;

// Couleurs ANSI : vert < 60 %, orange 60-85 %, rouge au-delà.
const ANSI = {
  vert: '\x1b[32m',
  orange: '\x1b[38;5;208m',
  rouge: '\x1b[31m',
  gris: '\x1b[90m',
  gras: '\x1b[1m',
  fin: '\x1b[0m',
};

/** Lit stdin en entier (Claude Code y écrit un objet JSON). */
function lireEntree() {
  try {
    const brut = fs.readFileSync(0, 'utf8');
    return brut.trim() ? JSON.parse(brut) : {};
  } catch (erreur) {
    return {};
  }
}

/** Lit le budget modifiable par l'utilisateur, avec repli sur les valeurs par défaut. */
function lireBudget() {
  try {
    const budget = JSON.parse(fs.readFileSync(FICHIER_BUDGET, 'utf8'));
    return {
      jour: Number(budget.jour) || BUDGET_DEFAUT.jour,
      semaine: Number(budget.semaine) || BUDGET_DEFAUT.semaine,
    };
  } catch (erreur) {
    return { ...BUDGET_DEFAUT };
  }
}

const formateurDate = new Intl.DateTimeFormat('fr-CA', {
  timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit',
});

/** Renvoie la date AAAA-MM-JJ d'un instant, dans le fuseau Europe/Paris. */
function jourParis(date) {
  return formateurDate.format(date);
}

/** Renvoie la date AAAA-MM-JJ du lundi de la semaine (Europe/Paris) d'un jour donné. */
function lundiDe(jourIso) {
  const [a, m, j] = jourIso.split('-').map(Number);
  const date = new Date(Date.UTC(a, m - 1, j));
  const decalage = (date.getUTCDay() + 6) % 7; // lundi = 0
  date.setUTCDate(date.getUTCDate() - decalage);
  return date.toISOString().slice(0, 10);
}

/** Liste récursivement les fichiers .jsonl des journaux Claude Code. */
function listerJournaux(dossier, resultat = []) {
  let entrees;
  try {
    entrees = fs.readdirSync(dossier, { withFileTypes: true });
  } catch (erreur) {
    return resultat;
  }
  for (const entree of entrees) {
    const chemin = path.join(dossier, entree.name);
    if (entree.isDirectory()) listerJournaux(chemin, resultat);
    else if (entree.name.endsWith('.jsonl')) resultat.push(chemin);
  }
  return resultat;
}

/** Charge le cache des totaux ; structure : { fichiers: {chemin: {offset}}, jours: {AAAA-MM-JJ: n}, vus: {id: 1} }. */
function lireCache() {
  try {
    const cache = JSON.parse(fs.readFileSync(FICHIER_CACHE, 'utf8'));
    if (cache.version === 1) return cache;
  } catch (erreur) {
    // Pas de cache ou cache illisible : on repart de zéro.
  }
  return { version: 1, fichiers: {}, jours: {}, vus: {} };
}

function ecrireCache(cache) {
  try {
    fs.mkdirSync(path.dirname(FICHIER_CACHE), { recursive: true });
    fs.writeFileSync(FICHIER_CACHE, JSON.stringify(cache));
  } catch (erreur) {
    // Le cache est une optimisation : son échec ne doit pas casser l'affichage.
  }
}

/** Ajoute au cache les tokens des lignes nouvelles d'un journal. */
function integrerJournal(chemin, cache) {
  let taille;
  try {
    taille = fs.statSync(chemin).size;
  } catch (erreur) {
    return;
  }
  const etat = cache.fichiers[chemin] || { offset: 0 };
  if (taille < etat.offset) etat.offset = 0; // fichier réécrit
  if (taille === etat.offset) {
    cache.fichiers[chemin] = etat;
    return;
  }
  const descripteur = fs.openSync(chemin, 'r');
  const tampon = Buffer.alloc(taille - etat.offset);
  fs.readSync(descripteur, tampon, 0, tampon.length, etat.offset);
  fs.closeSync(descripteur);

  const texte = tampon.toString('utf8');
  const derniereFin = texte.lastIndexOf('\n');
  if (derniereFin === -1) return; // ligne en cours d'écriture : on attend
  const lignes = texte.slice(0, derniereFin).split('\n');

  for (const ligne of lignes) {
    if (!ligne.includes('"usage"')) continue;
    let objet;
    try {
      objet = JSON.parse(ligne);
    } catch (erreur) {
      continue;
    }
    const message = objet.message;
    if (!message || !message.usage || !objet.timestamp) continue;
    // Un même message peut apparaître sur plusieurs lignes : on dédoublonne.
    const cle = (message.id || '') + ':' + (objet.requestId || '');
    if (cache.vus[cle]) continue;
    cache.vus[cle] = 1;
    const u = message.usage;
    const total = (u.input_tokens || 0) + (u.output_tokens || 0)
      + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
    const jour = jourParis(new Date(objet.timestamp));
    cache.jours[jour] = (cache.jours[jour] || 0) + total;
  }
  etat.offset += Buffer.byteLength(texte.slice(0, derniereFin + 1), 'utf8');
  cache.fichiers[chemin] = etat;
}

/** Supprime du cache les jours de plus de 14 jours et les identifiants associés. */
function nettoyerCache(cache, aujourdHui) {
  const limite = new Date(aujourdHui + 'T00:00:00Z');
  limite.setUTCDate(limite.getUTCDate() - 14);
  const limiteIso = limite.toISOString().slice(0, 10);
  for (const jour of Object.keys(cache.jours)) {
    if (jour < limiteIso) delete cache.jours[jour];
  }
  // La table de dédoublonnage grossit vite : on la vide au-delà de 200 000 entrées.
  if (Object.keys(cache.vus).length > 200000) cache.vus = {};
}

/** Formate un nombre de tokens à la française : 80k, 1,06M. */
function formaterTokens(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + 'M';
  if (n >= 1e3) return Math.round(n / 1e3) + 'k';
  return String(Math.round(n));
}

function couleurPour(pourcentage) {
  if (pourcentage < 60) return ANSI.vert;
  if (pourcentage <= 85) return ANSI.orange;
  return ANSI.rouge;
}

function barre(pourcentage) {
  const borne = Math.max(0, Math.min(100, pourcentage));
  const pleins = Math.round((borne / 100) * LARGEUR_BARRE);
  return '█'.repeat(pleins) + '░'.repeat(LARGEUR_BARRE - pleins);
}

/** Construit une ligne "Libellé [████░░] 58 %  120k / 200k tokens — reste 80k". */
function ligne(libelle, utilise, budget, pourcentageReel) {
  const pourcentage = pourcentageReel != null ? pourcentageReel : (utilise / budget) * 100;
  const couleur = couleurPour(pourcentage);
  const texteBarre = `${couleur}[${barre(pourcentage)}] ${Math.round(pourcentage)} %${ANSI.fin}`;
  if (pourcentageReel != null) {
    return `${libelle.padEnd(8)}${texteBarre}  limite du forfait${ANSI.gris} (local : ${formaterTokens(utilise)} tokens)${ANSI.fin}`;
  }
  const reste = Math.max(0, budget - utilise);
  return `${libelle.padEnd(8)}${texteBarre}  ${formaterTokens(utilise)} / ${formaterTokens(budget)} tokens — reste ${formaterTokens(reste)}`;
}

function principal() {
  const entree = lireEntree();
  const budget = lireBudget();
  const maintenant = new Date();
  const aujourdHui = jourParis(maintenant);
  const lundi = lundiDe(aujourdHui);

  const cache = lireCache();
  for (const journal of listerJournaux(DOSSIER_JOURNAUX)) integrerJournal(journal, cache);
  nettoyerCache(cache, aujourdHui);
  ecrireCache(cache);

  const totalJour = cache.jours[aujourdHui] || 0;
  let totalSemaine = 0;
  for (const [jour, n] of Object.entries(cache.jours)) {
    if (jour >= lundi && jour <= aujourdHui) totalSemaine += n;
  }

  const limites = entree.rate_limits || {};
  const semaineReelle = limites.seven_day && typeof limites.seven_day.used_percentage === 'number'
    ? limites.seven_day.used_percentage : null;
  const cinqHeures = limites.five_hour && typeof limites.five_hour.used_percentage === 'number'
    ? limites.five_hour.used_percentage : null;

  // Résumé lu par le tableau de bord (outils/dashboard/), qui ne peut pas lire ~/.claude.
  try {
    fs.writeFileSync(path.join(DOSSIER_PROJET, 'outils', 'dashboard', 'tokens.json'), JSON.stringify({
      maj: maintenant.toISOString(),
      jour: { utilise: totalJour, budget: budget.jour },
      semaine: { utilise: totalSemaine, budget: budget.semaine, pourcentage_forfait: semaineReelle },
      cinq_heures_pourcentage: cinqHeures,
    }, null, 2));
  } catch (erreur) {
    // Dossier absent : on n'écrit rien.
  }

  const modele = (entree.model && (entree.model.display_name || entree.model.id)) || 'modèle inconnu';
  const agent = (entree.agent && entree.agent.name) || lireAgentActif();
  let entete = `${ANSI.gras}${modele}${ANSI.fin}`;
  if (agent) entete += `  ·  agent : ${agent}`;
  if (cinqHeures != null) entete += `  ·  ${couleurPour(cinqHeures)}fenêtre 5 h : ${Math.round(cinqHeures)} %${ANSI.fin}`;

  process.stdout.write([
    entete,
    ligne('Jour', totalJour, budget.jour, null),
    ligne('Semaine', totalSemaine, budget.semaine, semaineReelle),
  ].join('\n') + '\n');
}

/** Agent actif d'après le tableau de bord (dernier sous-agent démarré et pas encore terminé). */
function lireAgentActif() {
  try {
    const activite = JSON.parse(fs.readFileSync(
      path.join(DOSSIER_PROJET, 'outils', 'dashboard', 'activity.json'), 'utf8'));
    const enCours = (activite.taches || []).filter((t) => !t.fin);
    return enCours.length ? enCours[enCours.length - 1].agent : '';
  } catch (erreur) {
    return '';
  }
}

principal();
