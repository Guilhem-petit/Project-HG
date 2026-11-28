/*
 * chat.js : messagerie entre les utilisateurs et l'administrateur « Projet HG » (pages/contact.html).
 * - Utilisateur connecté : une seule conversation, avec le coach.
 * - Administrateur : liste des conversations à gauche, fil choisi à droite, réponse.
 * Les messages sont sur le serveur (/api/messages…) ; nouvelle lecture toutes les 5 s quand
 * l'onglet est visible. Tous les textes sont insérés avec textContent (aucun HTML injecté).
 */
(function () {
  'use strict';

  var INTERVALLE = 5000;
  var el = function (id) { return document.getElementById(id); };
  var SILHOUETTE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';

  var moi = null;            // réponse de /api/moi
  var interlocuteur = null;  // admin : email de l'utilisateur dont le fil est ouvert
  var signature = '';        // empreinte du dernier affichage, pour ne redessiner que si ça change
  var minuterie = null;

  // --- Outils -------------------------------------------------------------------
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
        return { statut: 0, donnees: { erreur: 'Le serveur est injoignable. Vérifie ta connexion.' } };
      });
  }

  /** Avatar rond : photo si elle existe, sinon silhouette. */
  function remplirAvatar(conteneur, identifiant, photo) {
    conteneur.innerHTML = SILHOUETTE;
    if (!photo) return;
    var img = document.createElement('img');
    img.src = '/api/photo?de=' + encodeURIComponent(identifiant) + '&v=' + photo;
    img.alt = '';
    conteneur.innerHTML = '';
    conteneur.appendChild(img);
  }

  function deuxChiffres(n) { return (n < 10 ? '0' : '') + n; }
  function heure(date) { return deuxChiffres(date.getHours()) + ':' + deuxChiffres(date.getMinutes()); }
  function memeJour(a, b) { return a.toDateString() === b.toDateString(); }

  function libelleJour(date) {
    var aujourdhui = new Date();
    var hier = new Date();
    hier.setDate(hier.getDate() - 1);
    if (memeJour(date, aujourdhui)) return 'Aujourd\'hui';
    if (memeJour(date, hier)) return 'Hier';
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  /** Date courte pour la liste des conversations : heure si aujourd'hui, sinon jour et mois. */
  function dateCourte(date) {
    return memeJour(date, new Date()) ? heure(date) : date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  // --- États de la page ---------------------------------------------------------
  function afficherDeconnecte(texte) {
    arreter();
    el('chat-chargement').hidden = true;
    el('chat-zone').hidden = true;
    el('chat-deconnecte').hidden = false;
    if (texte) el('chat-deconnecte-texte').textContent = texte;
  }

  // --- Fil de discussion --------------------------------------------------------
  function dessinerFil(donnees) {
    var messages = donnees.messages;
    var nouvelleSignature = messages.length + ':' + (messages.length ? messages[messages.length - 1].id : '') +
      ':' + donnees.luParAutre + ':' + (interlocuteur || '');
    if (nouvelleSignature === signature) return false;
    signature = nouvelleSignature;

    var zone = el('chat-messages');
    // Reste collé en bas si on y était déjà (sinon, on ne dérange pas la lecture).
    var enBas = zone.scrollHeight - zone.scrollTop - zone.clientHeight < 80;
    var auteurMoi = moi.admin ? 'admin' : 'utilisateur';

    Array.prototype.slice.call(zone.querySelectorAll('.chat__jour, .chat__bulle, .chat__lu'))
      .forEach(function (n) { n.remove(); });
    el('chat-vide').hidden = messages.length > 0;

    var jourPrecedent = null;
    var dernierEnvoye = null;
    messages.forEach(function (m) {
      var date = new Date(m.date * 1000);
      if (!jourPrecedent || !memeJour(date, jourPrecedent)) {
        var separateur = document.createElement('p');
        separateur.className = 'chat__jour';
        separateur.textContent = libelleJour(date);
        zone.appendChild(separateur);
        jourPrecedent = date;
      }
      var bulle = document.createElement('div');
      var deMoi = m.de === auteurMoi;
      bulle.className = 'chat__bulle' + (deMoi ? ' chat__bulle--moi' : '');
      var auteur = document.createElement('span');
      auteur.className = 'visuellement-cache';
      auteur.textContent = (deMoi ? 'Toi' : (m.de === 'admin' ? donnees.admin.nom : donnees.utilisateur.nom)) + ', ' + heure(date) + ' : ';
      var texte = document.createElement('p');
      texte.textContent = m.texte;
      var temps = document.createElement('time');
      temps.dateTime = date.toISOString();
      temps.textContent = heure(date);
      temps.setAttribute('aria-hidden', 'true');
      bulle.appendChild(auteur);
      bulle.appendChild(texte);
      bulle.appendChild(temps);
      zone.appendChild(bulle);
      if (deMoi) dernierEnvoye = m;
    });

    // « Lu » sous mon dernier message si l'autre l'a ouvert, et s'il est le dernier du fil.
    var dernier = messages[messages.length - 1];
    if (dernierEnvoye && dernier === dernierEnvoye && donnees.luParAutre >= dernierEnvoye.date) {
      var lu = document.createElement('p');
      lu.className = 'chat__lu';
      lu.textContent = 'Lu';
      zone.appendChild(lu);
    }
    if (enBas) zone.scrollTop = zone.scrollHeight;
    return true;
  }

  function chargerFil(forcerBas) {
    var chemin = moi.admin ? 'messages?avec=' + encodeURIComponent(interlocuteur) : 'messages';
    return appeler(chemin).then(function (r) {
      if (r.statut === 401) return afficherDeconnecte(r.donnees.erreur);
      if (r.statut !== 200) return;
      var d = r.donnees;
      if (moi.admin) {
        el('chat-interlocuteur').textContent = d.utilisateur.nom;
        el('chat-sous-titre').textContent = d.utilisateur.email;
        remplirAvatar(el('chat-avatar'), d.utilisateur.email, d.utilisateur.photo);
      } else {
        remplirAvatar(el('chat-avatar'), 'admin', d.admin.photo);
      }
      if (forcerBas) signature = '';
      var change = dessinerFil(d);
      if (forcerBas) el('chat-messages').scrollTop = el('chat-messages').scrollHeight;
      // Nouveaux messages lus : l'avatar de l'en-tête met son compteur à jour.
      if (change) document.dispatchEvent(new CustomEvent('hg:session', { detail: { email: moi.email } }));
    });
  }

  // --- Boîte de réception (administrateur) -------------------------------------
  function chargerConversations() {
    return appeler('conversations').then(function (r) {
      if (r.statut !== 200) return;
      var liste = el('chat-conversations');
      var conversations = r.donnees.conversations;
      el('chat-boite-vide').hidden = conversations.length > 0;
      liste.textContent = '';
      conversations.forEach(function (c) {
        var li = document.createElement('li');
        var bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'chat__conversation';
        bouton.dataset.email = c.email;
        if (c.email === interlocuteur) bouton.setAttribute('aria-current', 'true');

        var avatar = document.createElement('span');
        avatar.className = 'chat__avatar chat__avatar--petit';
        avatar.setAttribute('aria-hidden', 'true');
        remplirAvatar(avatar, c.email, c.photo);

        var texte = document.createElement('span');
        texte.className = 'chat__conversation-texte';
        var ligne = document.createElement('span');
        ligne.className = 'chat__conversation-ligne';
        var nom = document.createElement('strong');
        nom.textContent = c.nom;
        var date = document.createElement('span');
        date.className = 'chat__conversation-date';
        date.textContent = dateCourte(new Date(c.dernier.date * 1000));
        ligne.appendChild(nom);
        ligne.appendChild(date);
        var apercu = document.createElement('span');
        apercu.className = 'chat__conversation-apercu';
        apercu.textContent = (c.dernier.de === 'admin' ? 'Toi : ' : '') + c.dernier.texte;
        texte.appendChild(ligne);
        texte.appendChild(apercu);

        bouton.appendChild(avatar);
        bouton.appendChild(texte);
        if (c.nonLus) {
          var badge = document.createElement('span');
          badge.className = 'chat__non-lus';
          badge.textContent = c.nonLus;
          bouton.appendChild(badge);
          bouton.classList.add('a-non-lus');
        }
        bouton.setAttribute('aria-label', c.nom + (c.nonLus ? ', ' + c.nonLus + ' non lu' + (c.nonLus > 1 ? 's' : '') : '') +
          ', dernier message : ' + apercu.textContent);
        li.appendChild(bouton);
        liste.appendChild(li);
      });
    });
  }

  function ouvrirConversation(email, sansFocus) {
    interlocuteur = email;
    el('chat-fil').hidden = false;
    Array.prototype.forEach.call(document.querySelectorAll('.chat__conversation'), function (b) {
      if (b.dataset.email === email) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    chargerFil(true).then(chargerConversations).then(function () {
      if (sansFocus) return;
      if (window.innerWidth < 1024) el('chat-fil').scrollIntoView({ behavior: 'smooth', block: 'start' });
      el('chat-texte').focus();
    });
  }

  el('chat-conversations').addEventListener('click', function (evenement) {
    var bouton = evenement.target.closest('.chat__conversation');
    if (bouton) ouvrirConversation(bouton.dataset.email);
  });

  // --- Envoi --------------------------------------------------------------------
  var formulaire = el('chat-formulaire');
  var zoneTexte = el('chat-texte');

  // La zone de saisie grandit avec le texte (jusqu'à 8 lignes environ).
  function ajusterHauteur() {
    zoneTexte.style.height = 'auto';
    zoneTexte.style.height = Math.min(zoneTexte.scrollHeight, 200) + 'px';
  }
  zoneTexte.addEventListener('input', ajusterHauteur);

  // Entrée envoie ; Maj + Entrée va à la ligne.
  zoneTexte.addEventListener('keydown', function (evenement) {
    if (evenement.key === 'Enter' && !evenement.shiftKey && !evenement.isComposing) {
      evenement.preventDefault();
      formulaire.requestSubmit();
    }
  });

  formulaire.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    var texte = zoneTexte.value.trim();
    el('chat-erreur').textContent = '';
    if (!texte) return zoneTexte.focus();
    var bouton = formulaire.querySelector('[type="submit"]');
    bouton.disabled = true;
    var corps = { texte: texte };
    if (moi.admin) corps.a = interlocuteur;
    appeler('messages/envoyer', corps).then(function (r) {
      bouton.disabled = false;
      if (r.statut === 401) return afficherDeconnecte(r.donnees.erreur);
      if (r.statut !== 200) {
        el('chat-erreur').textContent = r.donnees.erreur;
        return;
      }
      zoneTexte.value = '';
      ajusterHauteur();
      zoneTexte.focus();
      chargerFil(true).then(function () { if (moi.admin) chargerConversations(); });
    });
  });

  // --- Rafraîchissement périodique ----------------------------------------------
  function actualiser() {
    if (document.visibilityState !== 'visible' || !moi) return;
    if (moi.admin) {
      chargerConversations();
      if (interlocuteur) chargerFil(false);
    } else {
      chargerFil(false);
    }
  }

  function demarrer() {
    arreter();
    minuterie = window.setInterval(actualiser, INTERVALLE);
  }

  function arreter() {
    if (minuterie) window.clearInterval(minuterie);
    minuterie = null;
  }

  document.addEventListener('visibilitychange', actualiser);

  // Déconnexion depuis l'avatar de l'en-tête.
  document.addEventListener('hg:session', function (evenement) {
    if (evenement.detail && evenement.detail.email === null) {
      moi = null;
      afficherDeconnecte();
    }
  });

  // --- Démarrage ----------------------------------------------------------------
  appeler('moi').then(function (r) {
    if (r.statut === 0 || r.statut >= 400) {
      return afficherDeconnecte('Le chat est indisponible pour le moment. Réessaie dans quelques minutes.');
    }
    if (!r.donnees.connecte) return afficherDeconnecte();
    moi = r.donnees;
    el('chat-chargement').hidden = true;
    el('chat-deconnecte').hidden = true;
    el('chat-zone').hidden = false;

    if (moi.admin) {
      el('chat-zone').classList.add('chat--admin');
      el('chat-boite').hidden = false;
      el('chat-fil').hidden = true;      // s'affiche quand on choisit une conversation
      chargerConversations().then(function () {
        var premiere = document.querySelector('.chat__conversation');
        // Sur grand écran, on ouvre directement la conversation la plus récente.
        if (premiere && window.innerWidth >= 1024) ouvrirConversation(premiere.dataset.email, true);
      });
    } else {
      chargerFil(true);
    }
    demarrer();
  });
})();
