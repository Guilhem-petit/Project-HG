/*
 * calendrier.js : calendrier d'entraînement de l'utilisateur connecté.
 * Les séances sont enregistrées sur le serveur (/api/seances…), un fichier par compte :
 * l'utilisateur retrouve son calendrier à chaque connexion.
 * Les types de séance (libellés, couleurs) viennent de js/data/seances-data.js.
 */
(function () {
  'use strict';

  var TYPES = (window.HG && window.HG.typesSeance) || [];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
    'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  var seances = [];          // toutes les séances de l'utilisateur
  var moisAffiche;           // Date au 1er du mois affiché
  var jourChoisi;            // 'AAAA-MM-JJ'
  var seanceEnModification = null;

  var el = function (id) { return document.getElementById(id); };
  var grille = el('cal-grille');
  var formulaire = el('formulaire-seance');

  // --- Dates (toujours en heure locale, format AAAA-MM-JJ) -----------------------
  function deuxChiffres(n) { return (n < 10 ? '0' : '') + n; }
  function versCle(date) {
    return date.getFullYear() + '-' + deuxChiffres(date.getMonth() + 1) + '-' + deuxChiffres(date.getDate());
  }
  function depuisCle(cle) {
    var p = cle.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function libelleJour(cle) {
    var d = depuisCle(cle);
    return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  }
  function majuscule(texte) { return texte.charAt(0).toUpperCase() + texte.slice(1); }

  // --- Nombres (virgule française acceptée) -------------------------------------
  function formaterKm(km) {
    return (Math.round(km * 10) / 10).toString().replace('.', ',');
  }
  function formaterDuree(minutes) {
    if (minutes < 60) return minutes + ' min';
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return h + ' h' + (m ? ' ' + deuxChiffres(m) : '');
  }
  function lireNombre(champ) {
    var texte = champ.value.trim().replace(',', '.');
    if (!texte) return null;
    return /^\d+(\.\d+)?$/.test(texte) ? parseFloat(texte) : NaN;
  }

  function typeDe(id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
    return { id: id, libelle: id, couleur: '#55595f', distance: false };
  }

  function seancesDu(cle) {
    return seances.filter(function (s) { return s.date === cle; });
  }

  /** Résumé lisible d'une séance : « Course à pied, 8,5 km, 45 min ». */
  function resumeSeance(s) {
    var morceaux = [typeDe(s.type).libelle];
    if (s.distance) morceaux.push(formaterKm(s.distance) + ' km');
    if (s.duree) morceaux.push(formaterDuree(s.duree));
    return morceaux.join(', ');
  }

  // --- Appels au serveur ---------------------------------------------------------
  function appeler(chemin, corps) {
    var options = { method: corps ? 'POST' : 'GET', credentials: 'same-origin', headers: {} };
    if (corps) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(corps);
    }
    return fetch('/api/' + chemin, options)
      .then(function (r) {
        return r.json().then(function (d) { return { statut: r.status, donnees: d }; });
      })
      .catch(function () {
        return { statut: 0, donnees: { erreur: 'Le serveur est injoignable. Vérifie ta connexion et réessaie.' } };
      });
  }

  // --- Affichage des états -------------------------------------------------------
  function afficherDeconnecte(texte) {
    el('cal-chargement').hidden = true;
    el('cal-contenu').hidden = true;
    el('cal-deconnecte').hidden = false;
    if (texte) el('cal-deconnecte-texte').textContent = texte;
  }

  function afficherCalendrier() {
    el('cal-chargement').hidden = true;
    el('cal-deconnecte').hidden = true;
    el('cal-contenu').hidden = false;
  }

  // --- Grille du mois ------------------------------------------------------------
  function dessinerMois(focaliser) {
    var annee = moisAffiche.getFullYear();
    var mois = moisAffiche.getMonth();
    el('mois-titre').textContent = majuscule(MOIS[mois]) + ' ' + annee;

    var aujourdhui = versCle(new Date());
    var nbJours = new Date(annee, mois + 1, 0).getDate();
    var decalage = (new Date(annee, mois, 1).getDay() + 6) % 7;   // lundi = 0

    grille.textContent = '';
    for (var v = 0; v < decalage; v++) {
      var vide = document.createElement('span');
      vide.className = 'cal__vide';
      vide.setAttribute('aria-hidden', 'true');
      grille.appendChild(vide);
    }

    var total = { seances: 0, km: 0, duree: 0 };
    for (var jour = 1; jour <= nbJours; jour++) {
      var cle = versCle(new Date(annee, mois, jour));
      var duJour = seancesDu(cle);
      var bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'cal__jour';
      bouton.dataset.date = cle;
      bouton.tabIndex = cle === jourChoisi ? 0 : -1;
      if (cle === aujourdhui) bouton.classList.add('est-aujourdhui');
      if (cle === jourChoisi) bouton.setAttribute('aria-pressed', 'true');
      else bouton.setAttribute('aria-pressed', 'false');

      var numero = document.createElement('span');
      numero.className = 'cal__numero';
      numero.textContent = jour;
      bouton.appendChild(numero);

      var etiquette = majuscule(libelleJour(cle)) + (cle === aujourdhui ? ', aujourd\'hui' : '');
      if (duJour.length) {
        // Couleur du jour : celle de la première séance ; les autres types en pastilles.
        bouton.classList.add('a-seance');
        bouton.style.setProperty('--couleur-jour', typeDe(duJour[0].type).couleur);
        var kmJour = 0;
        duJour.forEach(function (s) { kmJour += s.distance || 0; });
        if (kmJour) {
          var km = document.createElement('span');
          km.className = 'cal__km';
          km.textContent = formaterKm(kmJour) + ' km';
          bouton.appendChild(km);
        }
        var autres = duJour.slice(1).map(function (s) { return s.type; })
          .filter(function (t, i, liste) { return t !== duJour[0].type && liste.indexOf(t) === i; });
        if (autres.length) {
          var pastilles = document.createElement('span');
          pastilles.className = 'cal__pastilles';
          autres.forEach(function (t) {
            var p = document.createElement('span');
            p.style.background = typeDe(t).couleur;
            pastilles.appendChild(p);
          });
          bouton.appendChild(pastilles);
        }
        etiquette += ', ' + duJour.map(resumeSeance).join(' ; ');
        duJour.forEach(function (s) {
          total.seances++;
          total.km += s.distance || 0;
          total.duree += s.duree || 0;
        });
      } else {
        etiquette += ', aucune séance';
      }
      bouton.setAttribute('aria-label', etiquette);
      grille.appendChild(bouton);
    }

    el('resume-seances').textContent = total.seances;
    el('resume-km').textContent = formaterKm(total.km);
    el('resume-duree').textContent = formaterDuree(total.duree);

    if (focaliser) {
      var cible = grille.querySelector('[data-date="' + jourChoisi + '"]');
      if (cible) cible.focus();
    }
  }

  /** Sélectionne un jour (change de mois si besoin) et met à jour le détail. */
  function choisirJour(cle, focaliser) {
    jourChoisi = cle;
    var d = depuisCle(cle);
    moisAffiche = new Date(d.getFullYear(), d.getMonth(), 1);
    quitterModification();
    dessinerMois(focaliser);
    dessinerJour();
  }

  // --- Détail du jour ------------------------------------------------------------
  function dessinerJour() {
    el('jour-titre').textContent = majuscule(libelleJour(jourChoisi));
    var liste = el('jour-liste');
    liste.textContent = '';
    var duJour = seancesDu(jourChoisi);
    el('jour-vide').hidden = duJour.length > 0;

    duJour.forEach(function (s) {
      var type = typeDe(s.type);
      var li = document.createElement('li');
      li.className = 'cal-jour__seance';
      li.style.setProperty('--couleur-jour', type.couleur);

      var texte = document.createElement('div');
      var titre = document.createElement('p');
      titre.className = 'cal-jour__type';
      titre.textContent = type.libelle;
      texte.appendChild(titre);
      var details = [];
      if (s.distance) details.push(formaterKm(s.distance) + ' km');
      if (s.duree) details.push(formaterDuree(s.duree));
      if (details.length) {
        var p = document.createElement('p');
        p.textContent = details.join(' · ');
        texte.appendChild(p);
      }
      if (s.note) {
        var note = document.createElement('p');
        note.className = 'texte-doux';
        note.textContent = s.note;
        texte.appendChild(note);
      }
      li.appendChild(texte);

      var actions = document.createElement('div');
      actions.className = 'cal-jour__actions';
      var modifier = document.createElement('button');
      modifier.type = 'button';
      modifier.className = 'bouton-lien';
      modifier.textContent = 'Modifier';
      modifier.setAttribute('aria-label', 'Modifier : ' + resumeSeance(s));
      modifier.addEventListener('click', function () { commencerModification(s); });
      var supprimer = document.createElement('button');
      supprimer.type = 'button';
      supprimer.className = 'bouton-lien';
      supprimer.textContent = 'Supprimer';
      supprimer.setAttribute('aria-label', 'Supprimer : ' + resumeSeance(s));
      supprimer.addEventListener('click', function () { demanderSuppression(s, actions); });
      actions.appendChild(modifier);
      actions.appendChild(supprimer);
      li.appendChild(actions);
      liste.appendChild(li);
    });
  }

  /** Confirmation intégrée (pas de boîte confirm()) : « Supprimer ? Oui / Non ». */
  function demanderSuppression(s, actions) {
    actions.textContent = '';
    var question = document.createElement('span');
    question.textContent = 'Supprimer ?';
    var oui = document.createElement('button');
    oui.type = 'button';
    oui.className = 'bouton-lien';
    oui.textContent = 'Oui, supprimer';
    var non = document.createElement('button');
    non.type = 'button';
    non.className = 'bouton-lien';
    non.textContent = 'Non';
    actions.appendChild(question);
    actions.appendChild(oui);
    actions.appendChild(non);
    non.focus();
    non.addEventListener('click', dessinerJour);
    oui.addEventListener('click', function () {
      oui.disabled = true;
      appeler('seances/supprimer', { id: s.id }).then(function (r) {
        if (r.statut === 401) return afficherDeconnecte(r.donnees.erreur);
        if (r.statut !== 200) {
          el('erreur-seance').textContent = r.donnees.erreur;
          return dessinerJour();
        }
        seances = seances.filter(function (x) { return x.id !== s.id; });
        if (seanceEnModification && seanceEnModification.id === s.id) quitterModification();
        dessinerMois();
        dessinerJour();
        el('cal-jour').focus();
      });
    });
  }

  // --- Formulaire d'ajout / de modification --------------------------------------
  function majChampDistance() {
    var avecDistance = typeDe(formulaire.elements.type.value).distance;
    el('champ-distance').hidden = !avecDistance;
    if (!avecDistance) formulaire.elements.distance.value = '';
  }

  function commencerModification(s) {
    seanceEnModification = s;
    formulaire.elements.type.value = s.type;
    majChampDistance();
    formulaire.elements.distance.value = s.distance ? formaterKm(s.distance) : '';
    formulaire.elements.duree.value = s.duree || '';
    formulaire.elements.note.value = s.note || '';
    el('form-titre').textContent = 'Modifier la séance';
    el('bouton-enregistrer').textContent = 'Enregistrer';
    el('annuler-modification').hidden = false;
    formulaire.elements.type.focus();
  }

  function quitterModification() {
    seanceEnModification = null;
    formulaire.reset();
    effacerErreurs();
    majChampDistance();
    el('form-titre').textContent = 'Ajouter une séance';
    el('bouton-enregistrer').textContent = 'Ajouter la séance';
    el('annuler-modification').hidden = true;
  }

  function erreurChamp(champ, message) {
    el('erreur-' + champ.id).textContent = message || '';
    if (message) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    return !message;
  }

  function effacerErreurs() {
    ['seance-type', 'seance-distance', 'seance-duree', 'seance-note'].forEach(function (id) {
      erreurChamp(el(id), '');
    });
    el('erreur-seance').textContent = '';
  }

  formulaire.elements.type.addEventListener('change', majChampDistance);
  el('annuler-modification').addEventListener('click', function () {
    quitterModification();
    formulaire.elements.type.focus();
  });

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    effacerErreurs();
    var champs = formulaire.elements;
    var distance = lireNombre(champs.distance);
    var duree = lireNombre(champs.duree);
    var ok = true;
    if (!champs.type.value) ok = erreurChamp(champs.type, 'Choisis un type de séance.') && ok;
    if (distance !== null && (isNaN(distance) || distance > 1000)) {
      ok = erreurChamp(champs.distance, 'Indique un nombre de kilomètres (exemple : 8,5).') && ok;
    }
    if (duree !== null && (isNaN(duree) || duree > 1440 || duree % 1 !== 0)) {
      ok = erreurChamp(champs.duree, 'Indique un nombre entier de minutes (exemple : 45).') && ok;
    }
    if (!ok) return formulaire.querySelector('[aria-invalid="true"]').focus();

    var seance = {
      date: jourChoisi, type: champs.type.value,
      distance: typeDe(champs.type.value).distance ? distance : null,
      duree: duree, note: champs.note.value.trim()
    };
    var route = 'seances/ajouter';
    if (seanceEnModification) {
      seance.id = seanceEnModification.id;
      seance.date = seanceEnModification.date;
      route = 'seances/modifier';
    }

    var bouton = el('bouton-enregistrer');
    bouton.disabled = true;
    appeler(route, seance).then(function (r) {
      bouton.disabled = false;
      if (r.statut === 401) return afficherDeconnecte(r.donnees.erreur);
      if (r.statut !== 200) {
        el('erreur-seance').textContent = r.donnees.erreur;
        return;
      }
      var enregistree = r.donnees.seance;
      var index = -1;
      seances.forEach(function (s, i) { if (s.id === enregistree.id) index = i; });
      if (index >= 0) seances[index] = enregistree;
      else seances.push(enregistree);
      quitterModification();
      dessinerMois();
      dessinerJour();
      formulaire.elements.type.focus();
    });
  });

  // --- Navigation ----------------------------------------------------------------
  function decalerMois(sens) {
    var d = depuisCle(jourChoisi);
    // Même numéro de jour dans le mois visé, borné à sa longueur (31 janvier → 28 février).
    var cible = new Date(d.getFullYear(), d.getMonth() + sens, 1);
    var dernier = new Date(cible.getFullYear(), cible.getMonth() + 1, 0).getDate();
    cible.setDate(Math.min(d.getDate(), dernier));
    choisirJour(versCle(cible));
  }

  el('mois-precedent').addEventListener('click', function () { decalerMois(-1); });
  el('mois-suivant').addEventListener('click', function () { decalerMois(1); });
  el('aller-aujourdhui').addEventListener('click', function () { choisirJour(versCle(new Date()), true); });

  grille.addEventListener('click', function (evenement) {
    var bouton = evenement.target.closest('.cal__jour');
    if (!bouton) return;
    choisirJour(bouton.dataset.date, true);
    // Sur mobile, le détail est sous la grille : on le fait apparaître.
    if (window.innerWidth < 1024) el('cal-jour').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Flèches : jour par jour ou semaine par semaine ; Début / Fin : début ou fin de semaine.
  grille.addEventListener('keydown', function (evenement) {
    var pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[evenement.key];
    var d = depuisCle(jourChoisi);
    if (evenement.key === 'Home') pas = -((d.getDay() + 6) % 7);
    if (evenement.key === 'End') pas = 6 - ((d.getDay() + 6) % 7);
    if (pas === undefined) return;
    evenement.preventDefault();
    d.setDate(d.getDate() + pas);
    choisirJour(versCle(d), true);
  });

  // --- Légende et liste des types ------------------------------------------------
  TYPES.forEach(function (type) {
    var option = document.createElement('option');
    option.value = type.id;
    option.textContent = type.libelle;
    formulaire.elements.type.appendChild(option);

    var li = document.createElement('li');
    var pastille = document.createElement('span');
    pastille.className = 'cal__pastille';
    pastille.style.background = type.couleur;
    pastille.setAttribute('aria-hidden', 'true');
    li.appendChild(pastille);
    li.appendChild(document.createTextNode(type.libelle));
    el('cal-legende').appendChild(li);
  });

  // Déconnexion depuis l'avatar de l'en-tête : on masque le calendrier.
  document.addEventListener('hg:session', function (evenement) {
    if (!evenement.detail.email) {
      seances = [];
      afficherDeconnecte();
    }
  });

  // --- Démarrage -----------------------------------------------------------------
  jourChoisi = versCle(new Date());
  moisAffiche = new Date();
  moisAffiche.setDate(1);
  majChampDistance();

  appeler('seances').then(function (r) {
    if (r.statut === 200) {
      seances = r.donnees.seances || [];
      afficherCalendrier();
      choisirJour(jourChoisi);
    } else if (r.statut === 401) {
      afficherDeconnecte();
    } else {
      afficherDeconnecte('Le calendrier est indisponible pour le moment. Réessaie dans quelques minutes.');
    }
  });
})();
