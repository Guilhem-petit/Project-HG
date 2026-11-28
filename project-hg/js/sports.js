/*
 * sports.js : page « Adaptation à ton sport ».
 * Données : window.HG.sports (js/data/sports-data.js).
 * Un bouton par sport (aria-pressed) ; la fiche affichée suit l'ancre de l'URL
 * (sports.html#football), ce qui permet d'y arriver depuis l'accueil ou le QCM.
 */
(function () {
  'use strict';

  var sports = window.HG && window.HG.sports;
  var selecteur = document.getElementById('selecteur-sports');
  var fiche = document.getElementById('fiche-sport');
  if (!selecteur || !fiche) return;

  if (!sports || !sports.length) {
    fiche.innerHTML = '<p class="quiz__erreur" role="alert">Les fiches sport n\'ont pas pu se charger. Recharge la page.</p>';
    return;
  }

  var LIBELLES_TYPE = { muscu: 'Muscu', pratique: 'Pratique', mixte: 'Mixte', repos: 'Repos' };

  function creer(balise, classe, texte) {
    var element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte != null) element.textContent = texte;
    return element;
  }

  function trouver(id) {
    for (var i = 0; i < sports.length; i++) if (sports[i].id === id) return sports[i];
    return null;
  }

  /** Construit les boutons de choix. */
  sports.forEach(function (sport) {
    var li = creer('li');
    var bouton = creer('button', null, sport.nom);
    bouton.type = 'button';
    bouton.dataset.sport = sport.id;
    bouton.setAttribute('aria-pressed', 'false');
    bouton.setAttribute('aria-controls', 'fiche-sport');
    bouton.addEventListener('click', function () {
      afficher(sport.id, true);
      if (window.history && window.history.replaceState) window.history.replaceState(null, '', '#' + sport.id);
    });
    li.appendChild(bouton);
    selecteur.appendChild(li);
  });

  /** Affiche la fiche d'un sport. */
  function afficher(id, donnerFocus) {
    var sport = trouver(id) || sports[0];
    Array.prototype.forEach.call(selecteur.querySelectorAll('button'), function (bouton) {
      bouton.setAttribute('aria-pressed', bouton.dataset.sport === sport.id ? 'true' : 'false');
    });

    fiche.innerHTML = '';
    var titre = creer('h2', 'fiche__titre', sport.nom);
    titre.tabIndex = -1;
    fiche.appendChild(titre);
    fiche.appendChild(creer('p', 'chapeau', sport.accroche));
    fiche.appendChild(creer('p', 'texte-court', sport.exigences));

    var colonnes = creer('div', 'fiche__colonnes');

    var qualites = creer('div', 'carte');
    qualites.appendChild(creer('h3', null, 'Les 4 qualités physiques prioritaires'));
    var dlQualites = creer('dl', 'erreur-liste');
    sport.qualites.forEach(function (q) {
      dlQualites.appendChild(creer('dt', null, q.nom));
      dlQualites.appendChild(creer('dd', null, q.pourquoi));
    });
    qualites.appendChild(dlQualites);
    colonnes.appendChild(qualites);

    var erreurs = creer('div', 'carte');
    erreurs.appendChild(creer('h3', null, 'Les erreurs fréquentes'));
    var dlErreurs = creer('dl', 'erreur-liste');
    sport.erreurs.forEach(function (e) {
      dlErreurs.appendChild(creer('dt', null, e.erreur));
      dlErreurs.appendChild(creer('dd', null, e.correction));
    });
    erreurs.appendChild(dlErreurs);
    colonnes.appendChild(erreurs);
    fiche.appendChild(colonnes);

    var semaine = creer('div');
    semaine.appendChild(creer('h3', null, 'Ta semaine type'));
    semaine.appendChild(creer('p', 'texte-doux', sport.semaine.niveau));
    var liste = creer('ol', 'semaine');
    sport.semaine.jours.forEach(function (jour) {
      var li = creer('li', 'semaine__jour');
      li.appendChild(creer('strong', null, jour.jour));
      li.appendChild(creer('span', 'semaine__type semaine__type--' + jour.type, LIBELLES_TYPE[jour.type] || jour.type));
      var contenu = creer('span');
      contenu.appendChild(creer('strong', null, jour.titre + ' : '));
      contenu.appendChild(document.createTextNode(jour.contenu));
      li.appendChild(contenu);
      liste.appendChild(li);
    });
    semaine.appendChild(liste);
    fiche.appendChild(semaine);

    var conseil = creer('p', 'avertissement-sante');
    conseil.appendChild(creer('strong', null, 'Le conseil du coach : '));
    conseil.appendChild(document.createTextNode(sport.conseil));
    fiche.appendChild(conseil);

    if (donnerFocus) titre.focus();
  }

  // Sport demandé dans l'URL, sinon le premier.
  function depuisAncre(donnerFocus) {
    var id = window.location.hash.replace('#', '');
    afficher(trouver(id) ? id : sports[0].id, donnerFocus && !!trouver(id));
  }

  window.addEventListener('hashchange', function () {
    depuisAncre(true);
  });
  depuisAncre(false);
})();
