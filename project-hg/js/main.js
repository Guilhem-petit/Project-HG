/*
 * main.js : comportements communs à toutes les pages.
 *  - menu burger accessible (aria-expanded, Échap, focus gardé dans le menu ouvert)
 *  - année courante dans le pied de page
 * Les animations d'entrée sont en CSS ([data-entree]) et coupées par prefers-reduced-motion.
 */
(function () {
  'use strict';

  var LARGEUR_BUREAU = 1024;

  /** Menu de navigation mobile. */
  function initialiserMenu() {
    var bouton = document.querySelector('.burger');
    var menu = document.getElementById('menu-principal');
    if (!bouton || !menu) return;
    var libelle = bouton.querySelector('.burger__texte');

    function elementsFocusables() {
      return Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])'));
    }

    function ouvrir() {
      bouton.setAttribute('aria-expanded', 'true');
      bouton.setAttribute('aria-label', 'Fermer le menu');
      if (libelle) libelle.textContent = 'Fermer';
      menu.classList.add('est-ouvert');
      document.body.classList.add('menu-ouvert');
      var premiers = elementsFocusables();
      if (premiers.length) premiers[0].focus();
    }

    function fermer(rendreFocus) {
      bouton.setAttribute('aria-expanded', 'false');
      bouton.setAttribute('aria-label', 'Ouvrir le menu');
      if (libelle) libelle.textContent = 'Menu';
      menu.classList.remove('est-ouvert');
      document.body.classList.remove('menu-ouvert');
      if (rendreFocus) bouton.focus();
    }

    function estOuvert() {
      return bouton.getAttribute('aria-expanded') === 'true';
    }

    bouton.addEventListener('click', function () {
      if (estOuvert()) fermer(true);
      else ouvrir();
    });

    // Échap ferme ; Tab reste dans le menu tant qu'il est ouvert (bouton compris).
    document.addEventListener('keydown', function (evenement) {
      if (!estOuvert()) return;
      if (evenement.key === 'Escape') {
        fermer(true);
        return;
      }
      if (evenement.key !== 'Tab') return;
      var cibles = [bouton].concat(elementsFocusables());
      var premier = cibles[0];
      var dernier = cibles[cibles.length - 1];
      if (evenement.shiftKey && document.activeElement === premier) {
        evenement.preventDefault();
        dernier.focus();
      } else if (!evenement.shiftKey && document.activeElement === dernier) {
        evenement.preventDefault();
        premier.focus();
      }
    });

    // Un clic sur un lien ferme le menu (utile pour les ancres de la même page).
    menu.addEventListener('click', function (evenement) {
      if (evenement.target.closest('a') && estOuvert()) fermer(false);
    });

    // En passant en largeur bureau, le menu mobile se referme.
    window.addEventListener('resize', function () {
      if (window.innerWidth >= LARGEUR_BUREAU && estOuvert()) fermer(false);
    });
  }

  /** Année du pied de page. */
  function afficherAnnee() {
    var cibles = document.querySelectorAll('[data-annee]');
    var annee = String(new Date().getFullYear());
    for (var i = 0; i < cibles.length; i++) cibles[i].textContent = annee;
  }

  /**
   * Avatar de profil en haut à droite (ajouté à l'en-tête de chaque page).
   * Un clic ouvre un panneau : invitation à se connecter, ou nom et mail du compte connecté.
   * Affiche la photo de profil si elle existe, et une pastille quand des messages sont non lus.
   * L'état vient de /api/moi ; sans serveur, on considère l'utilisateur non connecté.
   * Les autres scripts envoient l'évènement « hg:session » quand la session ou le profil change.
   */
  function initialiserProfil() {
    var barre = document.querySelector('.entete__barre');
    if (!barre) return;

    // Chemin de la racine du site, déduit de l'adresse de ce script (…/js/main.js).
    var script = document.querySelector('script[src$="js/main.js"]');
    var racine = script ? script.src.replace(/js\/main\.js.*$/, '') : '/';
    var pageCompte = racine + 'pages/compte.html';

    var silhouette = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="9" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';

    var conteneur = document.createElement('div');
    conteneur.className = 'profil';
    conteneur.innerHTML =
      '<button class="profil__bouton" type="button" aria-expanded="false" aria-controls="profil-panneau" aria-label="Mon profil">' +
        '<span class="profil__image">' + silhouette + '</span>' +
        '<span class="profil__badge" hidden></span></button>' +
      '<div class="profil__panneau" id="profil-panneau" hidden>' +
        '<div data-etat="deconnecte">' +
          '<p class="profil__titre">Tu n\'es pas connecté</p>' +
          '<p class="texte-doux">Connecte-toi à ton compte pour retrouver ton profil.</p>' +
          '<a class="bouton bouton--principal" href="' + pageCompte + '">Se connecter</a>' +
          '<a class="bouton-lien" href="' + pageCompte + '#inscription">Créer un compte</a>' +
        '</div>' +
        '<div data-etat="connecte" hidden>' +
          '<div class="profil__identite">' +
            '<span class="profil__avatar-grand profil__image" aria-hidden="true">' + silhouette + '</span>' +
            '<div><p class="profil__titre"></p><p class="profil__email"></p></div>' +
          '</div>' +
          '<a class="profil__messages" href="' + racine + 'pages/contact.html#chat" hidden></a>' +
          '<a class="bouton bouton--secondaire" href="' + pageCompte + '">Mon compte</a>' +
          '<button class="bouton-lien" type="button" data-action="deconnexion">Me déconnecter</button>' +
        '</div>' +
      '</div>';
    barre.appendChild(conteneur);

    var bouton = conteneur.querySelector('.profil__bouton');
    var panneau = conteneur.querySelector('.profil__panneau');
    var blocDeconnecte = conteneur.querySelector('[data-etat="deconnecte"]');
    var blocConnecte = conteneur.querySelector('[data-etat="connecte"]');

    /** Met l'avatar et le panneau à jour. moi : réponse de /api/moi, ou null si déconnecté. */
    function appliquerSession(moi) {
      var connecte = !!(moi && moi.connecte);
      bouton.classList.toggle('est-connecte', connecte);
      blocDeconnecte.hidden = connecte;
      blocConnecte.hidden = !connecte;

      // Photo de profil (ou silhouette vide) dans l'avatar et dans le panneau.
      var images = conteneur.querySelectorAll('.profil__image');
      for (var i = 0; i < images.length; i++) {
        images[i].innerHTML = silhouette;
        if (connecte && moi.photo) {
          var img = document.createElement('img');
          img.src = '/api/photo?de=' + encodeURIComponent(moi.email) + '&v=' + moi.photo;
          img.alt = '';
          images[i].innerHTML = '';
          images[i].appendChild(img);
        }
      }

      var nonLus = connecte ? moi.nonLus || 0 : 0;
      var badge = conteneur.querySelector('.profil__badge');
      badge.hidden = !nonLus;
      badge.textContent = nonLus > 9 ? '9+' : String(nonLus);
      var lienMessages = conteneur.querySelector('.profil__messages');
      lienMessages.hidden = !nonLus;
      lienMessages.textContent = nonLus + (nonLus > 1 ? ' nouveaux messages' : ' nouveau message');

      if (!connecte) {
        bouton.setAttribute('aria-label', 'Mon profil, non connecté');
        return;
      }
      blocConnecte.querySelector('.profil__titre').textContent = moi.nom;
      conteneur.querySelector('.profil__email').textContent = moi.admin ? 'Administrateur' : moi.email;
      bouton.setAttribute('aria-label', 'Mon profil, connecté : ' + moi.nom +
        (nonLus ? ', ' + lienMessages.textContent : ''));
    }

    /** Recharge l'état depuis le serveur. */
    function actualiser() {
      return fetch('/api/moi', { credentials: 'same-origin' })
        .then(function (reponse) { return reponse.ok ? reponse.json() : null; })
        .then(appliquerSession)
        .catch(function () { appliquerSession(null); /* Pas de serveur : « non connecté ». */ });
    }

    function ouvrir() {
      bouton.setAttribute('aria-expanded', 'true');
      panneau.hidden = false;
      var premier = panneau.querySelector('div:not([hidden]) a, div:not([hidden]) button');
      if (premier) premier.focus();
    }

    function fermer(rendreFocus) {
      bouton.setAttribute('aria-expanded', 'false');
      panneau.hidden = true;
      if (rendreFocus) bouton.focus();
    }

    bouton.addEventListener('click', function () {
      if (panneau.hidden) ouvrir();
      else fermer(false);
    });

    // Échap ou clic en dehors referment le panneau.
    document.addEventListener('keydown', function (evenement) {
      if (evenement.key === 'Escape' && !panneau.hidden) fermer(true);
    });
    document.addEventListener('click', function (evenement) {
      if (!panneau.hidden && !conteneur.contains(evenement.target)) fermer(false);
    });
    // Le focus qui sort du panneau (Tab) le referme aussi.
    conteneur.addEventListener('focusout', function (evenement) {
      if (!panneau.hidden && evenement.relatedTarget && !conteneur.contains(evenement.relatedTarget)) fermer(false);
    });
    // Un lien vers une ancre de la page courante (compte.html#inscription) referme le panneau.
    panneau.addEventListener('click', function (evenement) {
      if (evenement.target.closest('a')) fermer(false);
    });

    conteneur.querySelector('[data-action="deconnexion"]').addEventListener('click', function () {
      fetch('/api/deconnexion', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: '{}'
      }).catch(function () {}).then(function () {
        fermer(true);
        document.dispatchEvent(new CustomEvent('hg:session', { detail: { email: null } }));
      });
    });

    // Connexion, déconnexion, changement de nom ou de photo, messages lus : on recharge l'état.
    document.addEventListener('hg:session', function (evenement) {
      if (evenement.detail && evenement.detail.email === null) appliquerSession(null);
      else actualiser();
    });

    appliquerSession(null);
    actualiser();
    // Nouveaux messages : vérification toutes les 60 s quand l'onglet est visible.
    window.setInterval(function () {
      if (document.visibilityState === 'visible' && bouton.classList.contains('est-connecte')) actualiser();
    }, 60000);
  }

  initialiserMenu();
  initialiserProfil();
  afficherAnnee();
})();
