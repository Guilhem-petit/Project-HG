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

  initialiserMenu();
  afficherAnnee();
})();
