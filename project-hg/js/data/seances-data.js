window.HG = window.HG || {};

/*
 * Types de séance du calendrier d'entraînement (pages/calendrier.html).
 * L'id est enregistré côté serveur : la liste des id doit rester identique à
 * TYPES_SEANCE dans serveur/serveur.py.
 * Chaque couleur est lisible avec un texte blanc (contraste 4,5:1 minimum).
 * `distance` : true si on note des kilomètres pour ce type de séance.
 */
window.HG.typesSeance = [
  { id: 'course', libelle: 'Course à pied', couleur: '#b13a0a', distance: true },
  { id: 'musculation', libelle: 'Musculation', couleur: '#334155', distance: false },
  { id: 'velo', libelle: 'Vélo', couleur: '#0f766e', distance: true },
  { id: 'natation', libelle: 'Natation', couleur: '#1d4ed8', distance: true },
  { id: 'mobilite', libelle: 'Mobilité, étirements', couleur: '#7e22ce', distance: false },
  { id: 'autre', libelle: 'Autre sport', couleur: '#4d7c0f', distance: false }
];
