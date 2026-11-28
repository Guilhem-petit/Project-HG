/*
 * morpho.js : outil interactif de la page Morpho-anatomie.
 * Données : window.HG.morpho (js/data/morpho-data.js).
 * L'utilisateur choisit sa morphologie (6 critères) ; pour chaque exercice, on affiche
 * toutes les variantes dont toutes les conditions sont remplies, sinon la version de base.
 */
(function () {
  'use strict';

  var donnees = window.HG && window.HG.morpho;
  var formulaire = document.getElementById('morpho-criteres');
  var resultats = document.getElementById('morpho-resultats');
  if (!formulaire || !resultats) return;

  if (!donnees || !donnees.criteres || !donnees.exercices) {
    resultats.innerHTML = '<p class="quiz__erreur" role="alert">L\'outil n\'a pas pu se charger. Recharge la page.</p>';
    return;
  }

  function creer(balise, classe, texte) {
    var element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte != null) element.textContent = texte;
    return element;
  }

  /** Libellé lisible d'une condition, ex. « Fémurs : longs ». */
  function libelleCondition(idCritere, valeur) {
    var critere = donnees.criteres.filter(function (c) { return c.id === idCritere; })[0];
    if (!critere) return valeur;
    var option = critere.options.filter(function (o) { return o.valeur === valeur; })[0];
    return critere.label + ' : ' + (option ? option.label.toLowerCase() : valeur);
  }

  /** Blocs « Pourquoi ta morphologie compte », lus dans les données. */
  var intro = document.getElementById('morpho-intro');
  if (intro && donnees.introduction) {
    donnees.introduction.forEach(function (bloc) {
      var carte = creer('div', 'carte');
      carte.appendChild(creer('h3', null, bloc.titre));
      carte.appendChild(creer('p', 'texte-doux', bloc.texte));
      intro.appendChild(carte);
    });
  }

  /** Construit les 6 groupes de boutons radio (2e option cochée par défaut). */
  donnees.criteres.forEach(function (critere) {
    var fieldset = creer('fieldset', 'critere');
    fieldset.appendChild(creer('legend', null, critere.label));
    if (critere.aide) fieldset.appendChild(creer('p', 'critere__aide', critere.aide));
    var options = creer('div', 'options');
    critere.options.forEach(function (option, index) {
      var label = creer('label', 'option');
      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = critere.id;
      radio.value = option.valeur;
      radio.checked = index === Math.min(1, critere.options.length - 1);
      label.appendChild(radio);
      label.appendChild(creer('span', null, option.label));
      options.appendChild(label);
    });
    fieldset.appendChild(options);
    formulaire.appendChild(fieldset);
  });

  function profilChoisi() {
    var profil = {};
    donnees.criteres.forEach(function (critere) {
      var coche = formulaire.querySelector('input[name="' + critere.id + '"]:checked');
      profil[critere.id] = coche ? coche.value : null;
    });
    return profil;
  }

  function correspond(conditions, profil) {
    return Object.keys(conditions).every(function (cle) {
      return profil[cle] === conditions[cle];
    });
  }

  /** Met à jour les 4 cartes d'exercices. */
  function mettreAJour() {
    var profil = profilChoisi();
    resultats.innerHTML = '';
    donnees.exercices.forEach(function (exercice) {
      var carte = creer('article', 'carte');
      carte.appendChild(creer('h3', null, exercice.nom));
      carte.appendChild(creer('p', 'texte-doux', exercice.principe));
      var variantes = exercice.variantes.filter(function (v) { return correspond(v.conditions, profil); });
      if (!variantes.length) {
        variantes = [{ titre: exercice.defaut.titre, explication: exercice.defaut.explication, consignes: exercice.defaut.consignes, base: true }];
      }
      variantes.forEach(function (variante) {
        var bloc = creer('div', 'variante');
        var pour = variante.base
          ? 'Version de base, adaptée à ta morphologie'
          : 'Pour toi : ' + Object.keys(variante.conditions).map(function (cle) {
            return libelleCondition(cle, variante.conditions[cle]);
          }).join(', ');
        bloc.appendChild(creer('span', 'variante__pour', pour));
        bloc.appendChild(creer('h4', null, variante.titre));
        bloc.appendChild(creer('p', null, variante.explication));
        var ul = creer('ul', 'liste-points');
        variante.consignes.forEach(function (c) { ul.appendChild(creer('li', null, c)); });
        bloc.appendChild(ul);
        carte.appendChild(bloc);
      });
      resultats.appendChild(carte);
    });
  }

  formulaire.addEventListener('change', mettreAJour);
  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
  });
  mettreAJour();
})();
