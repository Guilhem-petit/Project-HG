/*
 * quiz.js : logique du QCM « Quel athlète es-tu ? ».
 * Données : window.HG.quiz (js/data/quiz-data.js), window.HG.sports (js/data/sports-data.js).
 *
 * Fonctionnement :
 *  1. écran d'accueil → une question par écran (barre de progression, bouton retour) ;
 *  2. chaque réponse ajoute ses points aux 4 profils ;
 *  3. le profil gagnant est le score le plus haut ; en cas d'égalité, l'ordre
 *     HG.quiz.ordreEgalite départage. Un profil est donc toujours renvoyé, même si
 *     toutes les réponses valent 0 point ;
 *  4. le résultat est enregistré dans localStorage (dans un try/catch).
 */
(function () {
  'use strict';

  var CLE_STOCKAGE = 'hg-resultat-qcm';
  var PROFILS_ORDRE = ['hybride', 'mobilite', 'force', 'endurance'];

  var donnees = window.HG && window.HG.quiz;
  var racine = document.getElementById('quiz');
  if (!racine) return;

  // État d'erreur : données absentes (fichier non chargé).
  if (!donnees || !donnees.questions || !donnees.profils) {
    racine.innerHTML = '<p class="quiz__erreur" role="alert">Le QCM n\'a pas pu se charger. Recharge la page ; si le problème continue, écris-nous depuis la page contact.</p>';
    return;
  }

  var questions = donnees.questions;
  var ordreEgalite = donnees.ordreEgalite || PROFILS_ORDRE;
  var choix = []; // index de la réponse choisie pour chaque question
  var position = 0;

  /* ---------- Outils ---------- */

  function creer(balise, classe, texte) {
    var element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte != null) element.textContent = texte;
    return element;
  }

  function vider(element) {
    while (element.firstChild) element.removeChild(element.firstChild);
  }

  function lireResultat() {
    try {
      var brut = window.localStorage.getItem(CLE_STOCKAGE);
      var resultat = brut ? JSON.parse(brut) : null;
      return resultat && donnees.profils[resultat.profil] ? resultat : null;
    } catch (erreur) {
      return null; // stockage bloqué (navigation privée, cookies refusés…)
    }
  }

  function enregistrerResultat(resultat) {
    try {
      window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(resultat));
    } catch (erreur) {
      // Pas de stockage possible : le résultat reste affiché, il ne sera juste pas retenu.
    }
  }

  /* ---------- Calcul du profil ---------- */

  /** Additionne les points de chaque réponse choisie. */
  function calculerScores(reponsesChoisies) {
    var scores = { hybride: 0, mobilite: 0, force: 0, endurance: 0 };
    reponsesChoisies.forEach(function (indexReponse, indexQuestion) {
      var question = questions[indexQuestion];
      var reponse = question && question.reponses[indexReponse];
      if (!reponse || !reponse.points) return;
      Object.keys(reponse.points).forEach(function (profil) {
        if (Object.prototype.hasOwnProperty.call(scores, profil)) {
          scores[profil] += Number(reponse.points[profil]) || 0;
        }
      });
    });
    return scores;
  }

  /** Renvoie toujours un profil : le score maximal, départagé par ordreEgalite. */
  function profilGagnant(scores) {
    var meilleur = null;
    ordreEgalite.concat(PROFILS_ORDRE).forEach(function (profil) {
      if (!donnees.profils[profil]) return;
      if (meilleur === null || scores[profil] > scores[meilleur]) meilleur = profil;
    });
    return meilleur || PROFILS_ORDRE[0];
  }

  /** Sport déclaré dans le QCM (réponse qui porte une propriété « sport »). */
  function sportChoisi(reponsesChoisies) {
    for (var i = 0; i < reponsesChoisies.length; i++) {
      var reponse = questions[i] && questions[i].reponses[reponsesChoisies[i]];
      if (reponse && reponse.sport) return reponse.sport;
    }
    return null;
  }

  // Exposé pour les tests automatiques (qa-testeur) : calcul sans interface.
  window.HG.calculerProfil = function (reponsesChoisies) {
    return profilGagnant(calculerScores(reponsesChoisies));
  };

  /* ---------- Écrans ---------- */

  function afficherAccueil() {
    vider(racine);
    var bloc = creer('div', 'quiz');
    bloc.appendChild(creer('h2', null, 'Prêt ? ' + questions.length + ' questions, environ 3 minutes'));
    bloc.appendChild(creer('p', 'chapeau', 'Réponds comme tu t\'entraînes aujourd\'hui, pas comme tu aimerais t\'entraîner. Tu peux revenir en arrière à tout moment.'));
    var actions = creer('div', 'boutons');
    var commencer = creer('button', 'bouton bouton--principal', 'Commencer le QCM');
    commencer.type = 'button';
    commencer.addEventListener('click', function () {
      choix = [];
      position = 0;
      afficherQuestion(true);
    });
    actions.appendChild(commencer);

    var precedent = lireResultat();
    if (precedent) {
      var revoir = creer('button', 'bouton bouton--secondaire', 'Revoir mon dernier résultat (' + donnees.profils[precedent.profil].nom + ')');
      revoir.type = 'button';
      revoir.addEventListener('click', function () {
        afficherResultat(precedent, true);
      });
      actions.appendChild(revoir);
    }
    bloc.appendChild(actions);
    racine.appendChild(bloc);
  }

  function afficherQuestion(donnerFocus) {
    var question = questions[position];
    vider(racine);
    var bloc = creer('form', 'quiz');
    bloc.noValidate = true;

    // Progression : texte + barre (progressbar accessible).
    var progression = creer('div', 'quiz__progression');
    var compteur = creer('p', 'quiz__compteur');
    compteur.appendChild(creer('span', null, 'Question ' + (position + 1) + ' sur ' + questions.length));
    compteur.appendChild(creer('span', null, Math.round((position / questions.length) * 100) + ' %'));
    var piste = creer('div', 'piste');
    piste.setAttribute('role', 'progressbar');
    piste.setAttribute('aria-label', 'Progression du QCM');
    piste.setAttribute('aria-valuemin', '0');
    piste.setAttribute('aria-valuemax', String(questions.length));
    piste.setAttribute('aria-valuenow', String(position));
    var barre = creer('div', 'piste__barre');
    barre.style.width = (position / questions.length) * 100 + '%';
    piste.appendChild(barre);
    progression.appendChild(compteur);
    progression.appendChild(piste);
    bloc.appendChild(progression);

    var fieldset = creer('fieldset', 'quiz__question');
    var legende = creer('legend', null, question.texte);
    legende.tabIndex = -1;
    fieldset.appendChild(legende);
    if (question.aide) {
      var aide = creer('p', 'quiz__aide', question.aide);
      aide.id = 'aide-' + question.id;
      fieldset.setAttribute('aria-describedby', aide.id);
      fieldset.appendChild(aide);
    }

    var liste = creer('div', 'reponses');
    question.reponses.forEach(function (reponse, index) {
      var label = creer('label', 'reponse');
      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'question-' + question.id;
      radio.value = String(index);
      radio.checked = choix[position] === index;
      radio.addEventListener('change', function () {
        choix[position] = index;
        suivant.disabled = false;
        erreur.textContent = '';
      });
      label.appendChild(radio);
      label.appendChild(creer('span', null, reponse.texte));
      liste.appendChild(label);
    });
    fieldset.appendChild(liste);
    bloc.appendChild(fieldset);

    var erreur = creer('p', 'quiz__erreur');
    erreur.setAttribute('role', 'alert');
    bloc.appendChild(erreur);

    var actions = creer('div', 'quiz__actions');
    var retour = creer('button', 'bouton bouton--secondaire', position === 0 ? 'Retour à l\'accueil du QCM' : 'Retour');
    retour.type = 'button';
    retour.addEventListener('click', function () {
      if (position === 0) {
        afficherAccueil();
        var premier = racine.querySelector('button');
        if (premier) premier.focus();
        return;
      }
      position -= 1;
      afficherQuestion(true);
    });
    var derniere = position === questions.length - 1;
    var suivant = creer('button', 'bouton bouton--principal', derniere ? 'Voir mon profil' : 'Question suivante');
    suivant.type = 'submit';
    suivant.disabled = choix[position] == null;
    actions.appendChild(retour);
    actions.appendChild(suivant);
    bloc.appendChild(actions);

    bloc.addEventListener('submit', function (evenement) {
      evenement.preventDefault();
      if (choix[position] == null) {
        erreur.textContent = 'Choisis une réponse pour continuer.';
        return;
      }
      if (derniere) {
        terminer();
      } else {
        position += 1;
        afficherQuestion(true);
      }
    });

    racine.appendChild(bloc);
    if (donnerFocus) legende.focus();
  }

  function terminer() {
    var scores = calculerScores(choix);
    var resultat = {
      profil: profilGagnant(scores),
      scores: scores,
      sport: sportChoisi(choix),
      date: new Date().toISOString()
    };
    enregistrerResultat(resultat);
    afficherResultat(resultat, true);
  }

  function listePoints(titre, elements) {
    var carte = creer('div', 'carte');
    carte.appendChild(creer('h3', null, titre));
    var ul = creer('ul', 'liste-points');
    elements.forEach(function (texte) {
      ul.appendChild(creer('li', null, texte));
    });
    carte.appendChild(ul);
    return carte;
  }

  function afficherResultat(resultat, donnerFocus) {
    var profil = donnees.profils[resultat.profil];
    vider(racine);
    var bloc = creer('div', 'resultat');

    // En-tête : nom du profil et visuel.
    var entete = creer('div', 'resultat__entete');
    var texte = creer('div');
    texte.appendChild(creer('p', 'surtitre', 'Ton profil d\'athlète'));
    var titre = creer('h2', 'resultat__nom', profil.nom);
    titre.tabIndex = -1;
    texte.appendChild(titre);
    if (profil.sousTitre) texte.appendChild(creer('p', 'etiquette', profil.sousTitre));
    texte.appendChild(creer('p', 'chapeau', profil.accroche));
    texte.appendChild(creer('p', null, profil.description));

    // Scores des 4 profils, du plus haut au plus bas.
    var max = Math.max(1, resultat.scores.hybride, resultat.scores.mobilite, resultat.scores.force, resultat.scores.endurance);
    var scores = creer('ul', 'resultat__scores');
    scores.setAttribute('aria-label', 'Tes scores par profil');
    PROFILS_ORDRE.slice().sort(function (a, b) {
      return resultat.scores[b] - resultat.scores[a];
    }).forEach(function (id) {
      var ligne = creer('li', 'score');
      ligne.appendChild(creer('span', null, donnees.profils[id].nom));
      var piste = creer('div', 'piste');
      piste.setAttribute('aria-hidden', 'true');
      var barre = creer('div', 'piste__barre');
      barre.style.width = (resultat.scores[id] / max) * 100 + '%';
      if (id !== resultat.profil) barre.style.background = 'var(--trait-fort)';
      piste.appendChild(barre);
      ligne.appendChild(piste);
      ligne.appendChild(creer('span', 'score__valeur', resultat.scores[id] + ' pts'));
      scores.appendChild(ligne);
    });
    texte.appendChild(scores);
    entete.appendChild(texte);

    var image = document.createElement('img');
    image.src = '../assets/img/profil-' + profil.id + '.png';
    image.alt = 'Visuel du profil ' + profil.nom + ' : tracés de mouvement orange et blancs sur fond noir';
    image.width = 1200;
    image.height = 900;
    entete.appendChild(image);
    bloc.appendChild(entete);

    // Points forts et axes de progression.
    var grille = creer('div', 'grille grille--2');
    grille.appendChild(listePoints('Tes points forts', profil.pointsForts));
    grille.appendChild(listePoints('Tes axes de progression', profil.axesProgression));
    bloc.appendChild(grille);

    // Programme recommandé.
    var programme = creer('section', 'section');
    programme.setAttribute('aria-labelledby', 'titre-programme');
    programme.appendChild(creer('p', 'surtitre', 'Ton programme conseillé · ' + profil.programme.frequence));
    var titreProgramme = creer('h2', null, profil.programme.titre);
    titreProgramme.id = 'titre-programme';
    programme.appendChild(titreProgramme);
    programme.appendChild(creer('p', 'chapeau', profil.programme.description));
    var semaine = creer('ol', 'semaine');
    profil.programme.semaine.forEach(function (jour) {
      var li = creer('li', 'semaine__jour');
      li.appendChild(creer('strong', null, jour.jour));
      li.appendChild(creer('span', null, jour.seance));
      semaine.appendChild(li);
    });
    programme.appendChild(semaine);
    bloc.appendChild(programme);

    // Guide recommandé et appel à l'action.
    var guide = creer('div', 'carte');
    guide.appendChild(creer('p', 'surtitre', 'Recommandé pour toi'));
    guide.appendChild(creer('h3', null, profil.guide.titre));
    guide.appendChild(creer('p', null, profil.guide.raison));
    var actions = creer('div', 'boutons');
    var cta = creer('a', 'bouton bouton--principal', profil.cta.texte);
    cta.href = profil.cta.lien;
    actions.appendChild(cta);

    var sport = resultat.sport && resultat.sport !== 'autre' && window.HG.sports
      ? window.HG.sports.filter(function (s) { return s.id === resultat.sport; })[0]
      : null;
    var lienSport = creer('a', 'bouton bouton--secondaire', sport ? 'Voir la semaine type ' + sport.nom.toLowerCase() : 'Adapter mon entraînement à mon sport');
    lienSport.href = 'sports.html' + (resultat.sport ? '#' + resultat.sport : '');
    actions.appendChild(lienSport);
    guide.appendChild(actions);
    bloc.appendChild(guide);

    var recommencer = creer('button', 'bouton bouton--secondaire', 'Refaire le QCM');
    recommencer.type = 'button';
    recommencer.style.marginTop = 'var(--espace-xl)';
    recommencer.addEventListener('click', function () {
      choix = [];
      position = 0;
      afficherQuestion(true);
    });
    bloc.appendChild(recommencer);

    racine.appendChild(bloc);
    if (donnerFocus) {
      titre.focus();
      titre.scrollIntoView({ block: 'start' });
    }
  }

  afficherAccueil();
})();
