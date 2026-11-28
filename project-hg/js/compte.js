/*
 * compte.js : connexion, inscription, vérification du code reçu par mail,
 * et profil (nom d'utilisateur, photo importée puis recadrée en carré dans le navigateur).
 * Parle au serveur (serveur/serveur.py) via /api/… ; la session est un cookie HttpOnly
 * que ce script ne lit jamais. Quatre vues : connexion, inscription, vérification, connecté.
 */
(function () {
  'use strict';

  var MOTIF_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var vues = ['connexion', 'inscription', 'verification', 'connecte'];
  var emailEnAttente = '';

  /** Affiche une seule vue et place le focus sur son premier champ (ou sur la vue). */
  function afficher(nom, sansFocus) {
    vues.forEach(function (v) {
      document.getElementById('vue-' + v).hidden = v !== nom;
    });
    if (sansFocus) return;
    var vue = document.getElementById('vue-' + nom);
    var cible = vue.querySelector('input') || vue;
    cible.focus();
  }

  /** Appel JSON au serveur. Renvoie { statut, donnees } ; statut 0 si le serveur est injoignable. */
  function appeler(chemin, corps) {
    var options = { method: corps ? 'POST' : 'GET', credentials: 'same-origin', headers: {} };
    if (corps) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(corps);
    }
    return fetch('/api/' + chemin, options)
      .then(function (reponse) {
        return reponse.json().then(function (donnees) {
          return { statut: reponse.status, donnees: donnees };
        });
      })
      .catch(function () {
        return { statut: 0, donnees: { erreur: 'Le service de compte est injoignable. Vérifie ta connexion et réessaie.' } };
      });
  }

  /** Affiche (ou efface) le message d'erreur d'un champ. */
  function erreurChamp(champ, message) {
    var zone = document.getElementById(champ.getAttribute('aria-describedby').split(' ').pop());
    zone.textContent = message || '';
    if (message) champ.setAttribute('aria-invalid', 'true');
    else champ.removeAttribute('aria-invalid');
    return !message;
  }

  function effacerErreurs(formulaire) {
    Array.prototype.forEach.call(formulaire.querySelectorAll('input'), function (champ) {
      erreurChamp(champ, '');
    });
    var generale = document.getElementById('erreur-' + formulaire.id.replace('formulaire-', ''));
    if (generale) generale.textContent = '';
  }

  /** Bloque le bouton pendant l'appel, pour éviter les doubles envois. */
  function occupe(formulaire, actif) {
    var bouton = formulaire.querySelector('[type="submit"]');
    bouton.disabled = actif;
    bouton.setAttribute('aria-busy', actif ? 'true' : 'false');
  }

  function verifierEmail(champ) {
    var valeur = champ.value.trim();
    if (!valeur) return erreurChamp(champ, 'Indique ton adresse email.');
    if (!MOTIF_EMAIL.test(valeur)) return erreurChamp(champ, 'Cette adresse email ne semble pas valide (exemple : prenom@domaine.fr).');
    return erreurChamp(champ, '');
  }

  function allerVerification(email) {
    emailEnAttente = email;
    document.getElementById('verification-email').textContent = email;
    document.getElementById('info-renvoi').textContent = '';
    document.getElementById('formulaire-verification').reset();
    afficher('verification');
  }

  /** Prévient l'avatar de l'en-tête (main.js) que la session a changé. */
  function signalerSession(email) {
    document.dispatchEvent(new CustomEvent('hg:session', { detail: { email: email } }));
  }

  function allerConnecte(email) {
    signalerSession(email);
    appeler('moi').then(function (r) {
      if (r.statut !== 200 || !r.donnees.connecte) return afficher('connexion');
      remplirProfil(r.donnees);
      afficher('connecte', true);
      document.getElementById('vue-connecte').focus();
    });
  }

  // --- Profil : nom et photo ----------------------------------------------------
  var SILHOUETTE = document.getElementById('apercu-photo').innerHTML;
  var moiActuel = null;

  function remplirProfil(moi) {
    moiActuel = moi;
    document.getElementById('connecte-nom').textContent = moi.nom;
    document.getElementById('connecte-email').textContent = moi.admin ? 'administrateur' : moi.email;
    // Le nom de l'administrateur est fixe (« Projet HG »).
    document.getElementById('formulaire-nom').hidden = moi.admin;
    document.getElementById('champ-nom').value = moi.nomPersonnalise ? moi.nom : '';
    document.getElementById('info-nom').textContent = '';
    afficherPhoto(moi.photo);
  }

  function afficherPhoto(version) {
    var apercu = document.getElementById('apercu-photo');
    apercu.innerHTML = SILHOUETTE;
    if (version) {
      var img = document.createElement('img');
      img.src = '/api/photo?de=' + encodeURIComponent(moiActuel.email) + '&v=' + version;
      img.alt = '';
      apercu.innerHTML = '';
      apercu.appendChild(img);
    }
    document.getElementById('retirer-photo').hidden = !version;
    document.getElementById('libelle-photo').textContent = version ? 'Changer de photo' : 'Importer une photo';
  }

  var fNom = document.getElementById('formulaire-nom');
  fNom.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    var champ = fNom.elements.nom;
    var info = document.getElementById('info-nom');
    info.textContent = '';
    var nom = champ.value.trim().replace(/\s+/g, ' ');
    if (nom.length < 2 || nom.length > 30) {
      erreurChamp(champ, 'Ton nom doit faire entre 2 et 30 caractères.');
      return champ.focus();
    }
    erreurChamp(champ, '');
    occupe(fNom, true);
    appeler('profil', { nom: nom }).then(function (r) {
      occupe(fNom, false);
      if (r.statut !== 200) {
        erreurChamp(champ, r.donnees.erreur);
        return champ.focus();
      }
      champ.value = r.donnees.nom;
      document.getElementById('connecte-nom').textContent = r.donnees.nom;
      info.textContent = 'Nom enregistré.';
      signalerSession(moiActuel.email);
    });
  });

  /** Recadre l'image au centre en carré 256 × 256 et la convertit en JPEG (data URL). */
  function preparerPhoto(fichier) {
    return new Promise(function (resoudre, rejeter) {
      var adresse = URL.createObjectURL(fichier);
      var image = new Image();
      image.onload = function () {
        var cote = Math.min(image.naturalWidth, image.naturalHeight);
        var toile = document.createElement('canvas');
        toile.width = 256;
        toile.height = 256;
        var ctx = toile.getContext('2d');
        ctx.fillStyle = '#ffffff';     // fond blanc pour les PNG transparents
        ctx.fillRect(0, 0, 256, 256);
        ctx.drawImage(image, (image.naturalWidth - cote) / 2, (image.naturalHeight - cote) / 2, cote, cote, 0, 0, 256, 256);
        URL.revokeObjectURL(adresse);
        resoudre(toile.toDataURL('image/jpeg', 0.85));
      };
      image.onerror = function () {
        URL.revokeObjectURL(adresse);
        rejeter();
      };
      image.src = adresse;
    });
  }

  var champPhoto = document.getElementById('champ-photo');
  champPhoto.addEventListener('change', function () {
    var fichier = champPhoto.files[0];
    var erreur = document.getElementById('erreur-photo');
    erreur.textContent = '';
    if (!fichier) return;
    if (!/^image\/(jpeg|png|webp)$/.test(fichier.type)) {
      erreur.textContent = 'Choisis une image JPEG, PNG ou WebP.';
      return;
    }
    if (fichier.size > 15 * 1024 * 1024) {
      erreur.textContent = 'Image trop lourde (15 Mo maximum).';
      return;
    }
    preparerPhoto(fichier)
      .then(function (image) { return appeler('profil/photo', { image: image }); })
      .then(function (r) {
        champPhoto.value = '';
        if (r.statut !== 200) {
          erreur.textContent = r.donnees.erreur;
          return;
        }
        moiActuel.photo = r.donnees.photo;
        afficherPhoto(r.donnees.photo);
        signalerSession(moiActuel.email);
      })
      .catch(function () {
        champPhoto.value = '';
        erreur.textContent = 'Cette image ne peut pas être lue. Essaie une autre photo.';
      });
  });

  document.getElementById('retirer-photo').addEventListener('click', function () {
    appeler('profil/photo/supprimer', {}).then(function (r) {
      if (r.statut !== 200) {
        document.getElementById('erreur-photo').textContent = r.donnees.erreur;
        return;
      }
      moiActuel.photo = null;
      afficherPhoto(null);
      document.getElementById('libelle-photo').focus();
      signalerSession(moiActuel.email);
    });
  });

  // --- Bascule entre les vues ---------------------------------------------------
  Array.prototype.forEach.call(document.querySelectorAll('[data-vers]'), function (bouton) {
    bouton.addEventListener('click', function () {
      afficher(bouton.getAttribute('data-vers'));
    });
  });

  // --- Connexion ----------------------------------------------------------------
  var fConnexion = document.getElementById('formulaire-connexion');
  fConnexion.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    effacerErreurs(fConnexion);
    var email = fConnexion.elements.email;
    var mdp = fConnexion.elements.motDePasse;
    // Identifiant « Projet HG » pour l'administrateur, email pour tous les autres.
    var ok = email.value.trim().toLowerCase() === 'projet hg' ? erreurChamp(email, '') : verifierEmail(email);
    if (!mdp.value) ok = erreurChamp(mdp, 'Indique ton mot de passe.') && ok;
    if (!ok) return fConnexion.querySelector('[aria-invalid="true"]').focus();

    occupe(fConnexion, true);
    appeler('connexion', { email: email.value.trim(), motDePasse: mdp.value }).then(function (r) {
      occupe(fConnexion, false);
      if (r.statut === 200) {
        fConnexion.reset();
        return allerConnecte(r.donnees.email);
      }
      if (r.donnees.nonVerifie) return allerVerification(r.donnees.email);
      document.getElementById('erreur-connexion').textContent = r.donnees.erreur;
    });
  });

  // --- Inscription --------------------------------------------------------------
  var fInscription = document.getElementById('formulaire-inscription');
  fInscription.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    effacerErreurs(fInscription);
    var email = fInscription.elements.email;
    var mdp = fInscription.elements.motDePasse;
    var mdp2 = fInscription.elements.confirmation;
    var ok = verifierEmail(email);
    if (mdp.value.length < 8) ok = erreurChamp(mdp, 'Ton mot de passe doit faire au moins 8 caractères.') && ok;
    if (mdp2.value !== mdp.value) ok = erreurChamp(mdp2, 'Les deux mots de passe ne sont pas identiques.') && ok;
    if (!ok) return fInscription.querySelector('[aria-invalid="true"]').focus();

    occupe(fInscription, true);
    appeler('inscription', { email: email.value.trim(), motDePasse: mdp.value }).then(function (r) {
      occupe(fInscription, false);
      if (r.statut === 200) {
        fInscription.reset();
        return allerVerification(r.donnees.email);
      }
      var champ = r.donnees.champ && fInscription.elements[r.donnees.champ];
      if (champ) {
        erreurChamp(champ, r.donnees.erreur);
        champ.focus();
      } else {
        document.getElementById('erreur-inscription').textContent = r.donnees.erreur;
      }
    });
  });

  // --- Vérification du code -----------------------------------------------------
  var fVerification = document.getElementById('formulaire-verification');
  var champCode = fVerification.elements.code;
  // Ne garde que les chiffres (utile quand on colle « 123 456 » depuis le mail).
  champCode.addEventListener('input', function () {
    champCode.value = champCode.value.replace(/\D/g, '').slice(0, 6);
  });

  fVerification.addEventListener('submit', function (evenement) {
    evenement.preventDefault();
    effacerErreurs(fVerification);
    if (!/^\d{6}$/.test(champCode.value)) {
      erreurChamp(champCode, 'Le code contient 6 chiffres.');
      return champCode.focus();
    }
    occupe(fVerification, true);
    appeler('verification', { email: emailEnAttente, code: champCode.value }).then(function (r) {
      occupe(fVerification, false);
      if (r.statut === 200) return allerConnecte(r.donnees.email);
      erreurChamp(champCode, r.donnees.erreur);
      champCode.focus();
    });
  });

  var boutonRenvoi = document.getElementById('renvoyer-code');
  boutonRenvoi.addEventListener('click', function () {
    var info = document.getElementById('info-renvoi');
    boutonRenvoi.disabled = true;
    appeler('renvoyer-code', { email: emailEnAttente }).then(function (r) {
      boutonRenvoi.disabled = false;
      info.textContent = r.statut === 200 ? 'Nouveau code envoyé à ' + emailEnAttente + '.' : r.donnees.erreur;
    });
  });

  // --- Déconnexion --------------------------------------------------------------
  document.getElementById('deconnexion').addEventListener('click', function () {
    appeler('deconnexion', {}).then(function () {
      signalerSession(null);
    });
  });

  // Déconnexion depuis l'avatar (ou depuis ce bouton) : retour au formulaire de connexion.
  document.addEventListener('hg:session', function (evenement) {
    if (!evenement.detail.email && !document.getElementById('vue-connecte').hidden) afficher('connexion');
  });

  // Lien « Créer un compte » de l'avatar alors qu'on est déjà sur cette page.
  window.addEventListener('hashchange', function () {
    if (!document.getElementById('vue-connecte').hidden) return;
    if (window.location.hash === '#inscription') afficher('inscription');
  });

  // --- Au chargement : déjà connecté ? ------------------------------------------
  appeler('moi').then(function (r) {
    if (r.statut === 0 || r.statut >= 400) {
      // Page ouverte sans le serveur : on prévient et on montre quand même le formulaire.
      document.getElementById('alerte-serveur').hidden = false;
      return afficher('connexion', true);
    }
    if (r.donnees.connecte) {
      remplirProfil(r.donnees);
      return afficher('connecte', true);
    }
    afficher(window.location.hash === '#inscription' ? 'inscription' : 'connexion', true);
  });
})();
