/*
 * contact.js : validation côté client du formulaire de contact / réservation.
 * Pas de backend : après une saisie valide, on affiche un message de confirmation.
 * Chaque erreur s'affiche sous son champ (aria-invalid + aria-describedby).
 */
(function () {
  'use strict';

  var formulaire = document.getElementById('formulaire-contact');
  var confirmation = document.getElementById('confirmation');
  if (!formulaire || !confirmation) return;

  // Format d'email volontairement simple : texte@domaine.extension, sans espace.
  var MOTIF_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var regles = {
    nom: function (valeur) {
      if (!valeur) return 'Indique ton prénom ou ton nom.';
      if (valeur.length < 2) return 'Ton nom doit faire au moins 2 caractères.';
      return '';
    },
    email: function (valeur) {
      if (!valeur) return 'Indique ton adresse email pour qu\'on puisse te répondre.';
      if (!MOTIF_EMAIL.test(valeur)) return 'Cette adresse email ne semble pas valide (exemple : prenom@domaine.fr).';
      return '';
    },
    sport: function (valeur) {
      return valeur ? '' : 'Choisis ton sport (ou « Autre sport »).';
    },
    objectif: function (valeur) {
      return valeur ? '' : 'Choisis ton objectif principal.';
    },
    message: function (valeur) {
      if (!valeur) return 'Écris-nous quelques mots sur ta situation.';
      if (valeur.length < 20) return 'Ajoute un peu de détail (20 caractères minimum).';
      return '';
    }
  };

  /** Vérifie un champ et affiche ou efface son erreur. Renvoie true s'il est valide. */
  function verifier(nom) {
    var champ = formulaire.elements[nom];
    var zoneErreur = document.getElementById('erreur-' + nom);
    var message = regles[nom](champ.value.trim());
    zoneErreur.textContent = message;
    if (message) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    return !message;
  }

  // Revalidation à la sortie d'un champ déjà en erreur, pour ne pas gêner la saisie.
  Object.keys(regles).forEach(function (nom) {
    var champ = formulaire.elements[nom];
    champ.addEventListener('blur', function () {
      if (champ.getAttribute('aria-invalid') === 'true' || champ.value.trim()) verifier(nom);
    });
  });

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    var premierInvalide = null;
    Object.keys(regles).forEach(function (nom) {
      if (!verifier(nom) && !premierInvalide) premierInvalide = formulaire.elements[nom];
    });
    if (premierInvalide) {
      premierInvalide.focus();
      return;
    }
    // Pas de serveur : on simule l'envoi et on confirme.
    var prenom = formulaire.elements.nom.value.trim().split(' ')[0];
    document.getElementById('confirmation-nom').textContent = prenom;
    formulaire.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
    formulaire.reset();
  });

  document.getElementById('nouveau-message').addEventListener('click', function () {
    confirmation.hidden = true;
    formulaire.hidden = false;
    formulaire.elements.nom.focus();
  });

  // Préremplit le sport et l'objectif depuis le dernier résultat du QCM, s'il existe.
  try {
    var resultat = JSON.parse(window.localStorage.getItem('hg-resultat-qcm') || 'null');
    if (resultat && resultat.sport && formulaire.elements.sport.querySelector('option[value="' + resultat.sport + '"]')) {
      formulaire.elements.sport.value = resultat.sport;
    }
  } catch (erreur) {
    // Stockage indisponible : le formulaire reste vide.
  }
})();
