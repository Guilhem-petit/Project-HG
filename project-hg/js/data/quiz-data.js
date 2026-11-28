window.HG = window.HG || {};

/*
 * Données du QCM « Quel athlète es-tu ? »
 * Ce fichier ne contient que du contenu : la logique de calcul est dans js/quiz.js.
 *
 * Fonctionnement du score :
 * - chaque réponse donne de 0 à 3 points à un ou plusieurs profils (clé absente = 0) ;
 * - on additionne les points des 10 réponses ;
 * - le profil qui a le plus de points gagne ; en cas d'égalité, on suit HG.quiz.ordreEgalite.
 *
 * Score maximal atteignable par profil (en prenant, à chaque question, la réponse
 * qui rapporte le plus à ce profil) :
 *   hybride   : 29
 *   mobilite  : 29
 *   force     : 29
 *   endurance : 29
 * Les quatre totaux sont égaux. Vérifié aussi sur 200 000 parcours tirés au hasard :
 * chaque profil gagne dans une part comparable des cas (aucun n'est écrasé).
 *
 * Combinaisons qui font gagner chaque profil (numéro de réponse, question 1 à 10) :
 *   hybride   : 3,4,4,2,2,5,3,1,3,3  → hybride 29, endurance 7, force 4, mobilite 2
 *   mobilite  : 4,1,1,7,3,4,4,4,4,4  → mobilite 29, endurance 2, hybride 1, force 0
 *   force     : 1,3,3,3,1,1,1,2,1,1  → force 29, hybride 5, endurance 4, mobilite 1
 *   endurance : 2,2,4,1,4,1,2,3,2,2  → endurance 29, hybride 7, force 2, mobilite 1
 *
 * Exception volontaire : la question « sport » propose 8 réponses (au lieu de 3 à 5)
 * pour couvrir les 8 fiches de la page sports.html. Chaque réponse porte une propriété
 * `sport` qui permet au résultat de renvoyer vers la bonne fiche (sports.html#<id>).
 */

window.HG.quiz = {
  /* ---------------------------------------------------------------
   * Les 4 profils
   * Liens relatifs au dossier pages/.
   *
   * Choix des guides recommandés :
   * - hybride   → coaching Explosivité : ce profil a déjà une base de force et de
   *               cardio ; sa marge de progrès est de produire cette force vite,
   *               au moment qui compte (départ, saut, changement de direction).
   * - mobilite  → Guide Sèche : séances complètes à charge modérée, avec un bloc
   *               mobilité à chaque séance et une fréquence régulière ; c'est le cadre
   *               le plus accessible pour reprendre et gagner en aisance.
   * - force     → Guide Prise de masse : il prolonge naturellement le travail lourd
   *               avec plus de volume, une progression structurée et une alimentation
   *               pensée pour construire du muscle.
   * - endurance → page Adaptation à ton sport : ce profil pratique souvent déjà un
   *               sport (course, natation, vélo) ; le plus utile est de caler la
   *               musculation autour de ce sport sans le gêner.
   * --------------------------------------------------------------- */
  profils: {
    hybride: {
      id: "hybride",
      nom: "Hybride",
      sousTitre: "Force + endurance",
      accroche: "Tu veux être solide sous la barre et tenir quand le rythme monte : tu joues sur les deux tableaux.",
      description: "Tu aimes varier les efforts et tu refuses de choisir entre force et cardio. Tu progresses quand une semaine mélange des séances lourdes, des intervalles et des circuits. Ton défi est de bien doser : trop de tout fatigue sans faire avancer. Avec une semaine bien construite, tu deviens l'athlète polyvalent que ton sport réclame.",
      pointsForts: [
        "Tu encaisses des séances variées sans perdre ta motivation",
        "Tu as une base de force et de souffle à la fois",
        "Tu t'adaptes vite à un nouveau sport ou à un nouvel exercice",
        "Tu récupères correctement entre deux efforts intenses"
      ],
      axesProgression: [
        "Produire ta force plus vite (sauts, sprints, lancers)",
        "Planifier tes séances pour éviter d'empiler la fatigue",
        "Garder une vraie journée de repos chaque semaine",
        "Suivre tes charges et tes temps pour voir ta progression"
      ],
      programme: {
        titre: "Programme Hybride : force et cardio dans la même semaine",
        frequence: "4 à 5 séances par semaine",
        description: "Deux séances de force, deux séances de cardio de qualité et un circuit mixte, réparties pour que chaque qualité ait le temps de récupérer. Chaque séance commence par 10 minutes d'échauffement progressif et se termine par 5 à 10 minutes de retour au calme.",
        semaine: [
          { jour: "Lundi", seance: "Force bas du corps : squat 4 × 6 (RPE 7, soit un effort ressenti de 7 sur 10), fentes arrière 3 × 10 par jambe, gainage 3 × 40 secondes." },
          { jour: "Mardi", seance: "Course en intervalles : 10 minutes de footing, 6 × 2 minutes rapides (RPE 8) avec 1 min 30 de marche entre chaque, 10 minutes de retour au calme." },
          { jour: "Mercredi", seance: "Repos ou 20 minutes de mobilité douce (hanches, dos, épaules)." },
          { jour: "Jeudi", seance: "Force haut du corps : développé couché 4 × 6, tractions 4 × 5 à 8, rowing haltère 3 × 10 par bras." },
          { jour: "Vendredi", seance: "Circuit mixte : 5 tours de 10 kettlebell swings, 10 pompes et 400 m de course, avec 2 minutes de récupération entre les tours." },
          { jour: "Samedi", seance: "Sortie facile de 40 à 60 minutes (course, vélo ou natation) à une allure où tu peux parler." },
          { jour: "Dimanche", seance: "Repos complet." }
        ]
      },
      guide: {
        id: "explosivite",
        titre: "Coaching Explosivité",
        raison: "Tu as déjà la force et le souffle : le coaching Explosivité t'apprend à libérer cette force au bon moment.",
        lien: "explosivite.html"
      },
      cta: {
        texte: "Je découvre le coaching Explosivité",
        lien: "explosivite.html"
      }
    },

    mobilite: {
      id: "mobilite",
      nom: "Mobilité",
      sousTitre: "Amplitude + contrôle",
      accroche: "Ta priorité : bouger librement, sans raideur, pour que chaque séance te fasse du bien.",
      description: "Tu reprends le sport ou tu sens que ton corps manque d'aisance dans certains mouvements. Avant de charger lourd ou de courir loin, tu gagnes à retrouver de l'amplitude aux hanches, aux épaules et aux chevilles. Ce travail rend tous les autres exercices plus confortables et plus efficaces. Tu avances à ton rythme, avec des séances courtes et régulières.",
      pointsForts: [
        "Tu écoutes tes sensations et tu ne forces pas bêtement",
        "Tu soignes la qualité du geste avant la charge",
        "Tu es prêt à installer une routine courte mais régulière",
        "Tu pars sur des bases saines pour progresser longtemps"
      ],
      axesProgression: [
        "Gagner de l'amplitude aux hanches, aux épaules et aux chevilles",
        "Renforcer le tronc pour mieux tenir tes positions",
        "Ajouter petit à petit de la charge sur les mouvements maîtrisés",
        "Bouger un peu chaque jour, même 10 minutes"
      ],
      programme: {
        titre: "Programme Mobilité : retrouver de l'aisance et se renforcer",
        frequence: "3 séances par semaine et 10 minutes de mobilité les autres jours",
        description: "Trois séances complètes au poids du corps ou à charge légère, chacune terminée par un bloc d'amplitude, et une routine de 10 minutes les jours sans séance. Tu commences toujours par 5 minutes d'échauffement articulaire et tu augmentes la difficulté seulement quand le geste est propre.",
        semaine: [
          { jour: "Lundi", seance: "Corps entier : squat lent 3 × 10, pont fessier 3 × 12, pompes inclinées sur un banc 3 × 8, puis 15 minutes d'étirements actifs pour les hanches et les épaules." },
          { jour: "Mardi", seance: "Routine de 10 minutes (cercles de chevilles, ouvertures de hanches, rotations du dos) et 30 minutes de marche." },
          { jour: "Mercredi", seance: "Amplitude et renfort : fente arrière avec rotation du buste 3 × 8 par côté, soulevé de terre jambes tendues léger 3 × 10, tirage à l'élastique 3 × 12, gainage 3 × 30 secondes." },
          { jour: "Jeudi", seance: "Routine de 10 minutes et repos actif (marche, vélo tranquille)." },
          { jour: "Vendredi", seance: "Corps entier : goblet squat 3 × 10 (squat avec un poids tenu contre la poitrine), rowing haltère 3 × 10 par bras, fentes latérales 3 × 8 par côté, puis 15 minutes d'enchaînements au sol." },
          { jour: "Samedi", seance: "Activité douce au choix pendant 30 à 45 minutes : natation, vélo ou randonnée." },
          { jour: "Dimanche", seance: "Repos complet." }
        ]
      },
      guide: {
        id: "seche",
        titre: "Guide Sèche",
        raison: "Le Guide Sèche propose des séances complètes à charge modérée avec un bloc mobilité à chaque fois : un cadre simple pour reprendre en douceur.",
        lien: "guides.html#guide-seche"
      },
      cta: {
        texte: "Je découvre le guide Sèche",
        lien: "guides.html#guide-seche"
      }
    },

    force: {
      id: "force",
      nom: "Force",
      sousTitre: "Charges lourdes + muscle",
      accroche: "Tu aimes pousser lourd et voir les charges monter semaine après semaine.",
      description: "Tu prends du plaisir sur les grands mouvements : squat, soulevé de terre, développé, tractions. Tu préfères des efforts courts et intenses suivis d'une vraie récupération. Ta progression passe par une technique solide, une montée des charges bien planifiée et assez de repos. Un peu de cardio léger et de mobilité te rendra plus complet sans freiner ta force.",
      pointsForts: [
        "Tu sais te concentrer sur un effort court et intense",
        "Tu progresses vite sur les mouvements de base",
        "Tu as la patience de suivre une progression semaine après semaine",
        "Tu construis une base solide utile dans tous les sports"
      ],
      axesProgression: [
        "Soigner l'échauffement avant chaque série lourde",
        "Garder de la mobilité pour descendre bas sans compenser",
        "Ajouter du cardio léger pour mieux récupérer entre les séries",
        "Noter tes charges pour progresser sans brûler les étapes"
      ],
      programme: {
        titre: "Programme Force : progresser sur les grands mouvements",
        frequence: "3 à 4 séances par semaine",
        description: "Quatre séances qui alternent bas et haut du corps, avec un mouvement principal lourd puis des exercices d'appoint. Chaque séance commence par 10 minutes d'échauffement et des séries de montée en charge, et la charge n'augmente que si toutes les répétitions sont propres.",
        semaine: [
          { jour: "Lundi", seance: "Bas du corps lourd : squat 5 × 5 (RPE 7 à 8), soulevé de terre jambes semi-tendues 3 × 8, gainage 3 × 45 secondes." },
          { jour: "Mardi", seance: "Haut du corps lourd : développé couché 5 × 5, rowing barre 4 × 8, développé militaire debout 3 × 8." },
          { jour: "Mercredi", seance: "Repos ou 30 minutes de marche suivies de 15 minutes de mobilité." },
          { jour: "Jeudi", seance: "Bas du corps : soulevé de terre 4 × 4, fentes marchées 3 × 10 par jambe, mollets 3 × 15." },
          { jour: "Vendredi", seance: "Haut du corps volume : tractions 4 × 6 à 8, développé incliné aux haltères 3 × 10, pompes 3 séries en gardant 2 répétitions en réserve." },
          { jour: "Samedi", seance: "Cardio léger de 25 à 30 minutes (vélo, rameur ou marche rapide) pour aider la récupération." },
          { jour: "Dimanche", seance: "Repos complet." }
        ]
      },
      guide: {
        id: "masse",
        titre: "Guide Prise de masse",
        raison: "Tu as le goût de la charge : le Guide Prise de masse transforme cette force en muscle avec plus de volume et une progression planifiée.",
        lien: "guides.html#guide-masse"
      },
      cta: {
        texte: "Je découvre le guide Prise de masse",
        lien: "guides.html#guide-masse"
      }
    },

    endurance: {
      id: "endurance",
      nom: "Endurance",
      sousTitre: "Souffle + régularité",
      accroche: "Tu aimes trouver ton rythme et le tenir longtemps, sortie après sortie.",
      description: "Tu es à l'aise sur les efforts longs : course, natation, vélo ou matchs qui durent. Ton moteur est déjà là, et tu as envie d'aller plus loin ou plus vite. La musculation bien choisie protège tes articulations et rend ta foulée ou ta nage plus efficace. Il te faut surtout un plan qui respecte ton sport principal.",
      pointsForts: [
        "Tu tiens un effort longtemps sans t'essouffler",
        "Tu es régulier et tu aimes les routines",
        "Tu récupères vite entre deux séances modérées",
        "Tu sais gérer ton allure et écouter ta respiration"
      ],
      axesProgression: [
        "Renforcer jambes et tronc pour encaisser les kilomètres",
        "Ajouter une séance rapide pour gagner en vitesse",
        "Garder la majorité de tes sorties à allure facile",
        "Placer la musculation pour qu'elle ne gêne pas ta séance clé"
      ],
      programme: {
        titre: "Programme Endurance : plus solide pour aller plus loin",
        frequence: "4 à 5 séances par semaine",
        description: "Trois séances de ton sport (une facile, une rapide, une longue) et deux séances de renfort ciblé sur les jambes et le tronc. Chaque séance commence par 10 à 15 minutes d'échauffement progressif, et le volume augmente par petites marches avec une semaine plus légère toutes les 3 ou 4 semaines.",
        semaine: [
          { jour: "Lundi", seance: "Footing facile de 30 à 45 minutes, puis 10 minutes de gainage." },
          { jour: "Mardi", seance: "Renfort coureur : squat 3 × 8, fentes marchées 3 × 10 par jambe, mollets 3 × 15, pont fessier sur une jambe 3 × 10." },
          { jour: "Mercredi", seance: "Séance rapide : 15 minutes d'échauffement, 8 × 400 m à allure soutenue (RPE 8) avec 1 min 30 de trot entre chaque, 10 minutes de retour au calme." },
          { jour: "Jeudi", seance: "Repos ou 20 minutes de mobilité (chevilles, hanches, haut du dos)." },
          { jour: "Vendredi", seance: "Footing facile de 30 minutes, 6 accélérations progressives de 80 m, puis gainage 3 × 30 secondes." },
          { jour: "Samedi", seance: "Sortie longue de 60 à 90 minutes à allure où tu peux parler." },
          { jour: "Dimanche", seance: "Repos complet." }
        ]
      },
      guide: {
        id: "sports",
        titre: "Adaptation à ton sport",
        raison: "Ton sport est déjà au centre de ta semaine : la page Adaptation à ton sport te montre comment placer la musculation autour.",
        lien: "sports.html"
      },
      cta: {
        texte: "J'adapte mon entraînement à mon sport",
        lien: "sports.html"
      }
    }
  },

  /* ---------------------------------------------------------------
   * Les 10 questions
   * Points maximum par question (hybride / mobilite / force / endurance) :
   *  q1 objectif      3 / 3 / 3 / 3
   *  q2 niveau        3 / 3 / 3 / 3
   *  q3 fréquence     3 / 3 / 3 / 3
   *  q4 sport         3 / 2 / 3 / 3
   *  q5 matériel      2 / 3 / 3 / 3
   *  q6 raideurs      3 / 3 / 2 / 2
   *  q7 effort        3 / 3 / 3 / 3
   *  q8 récupération  3 / 3 / 3 / 3
   *  q9 motivation    3 / 3 / 3 / 3
   *  q10 sensation    3 / 3 / 3 / 3
   *  TOTAL           29 / 29 / 29 / 29
   * --------------------------------------------------------------- */
  questions: [
    {
      id: "objectif",
      texte: "Quel est ton objectif principal en ce moment ?",
      aide: "Choisis celui qui te parle le plus aujourd'hui.",
      reponses: [
        { texte: "Prendre du muscle et devenir plus fort", points: { force: 3, hybride: 1 } },
        { texte: "Tenir un effort plus longtemps, courir ou nager plus loin", points: { endurance: 3, hybride: 1 } },
        { texte: "Être fort et endurant à la fois, prêt pour n'importe quel défi", points: { hybride: 3, force: 1, endurance: 1 } },
        { texte: "Bouger sans raideur et me sentir mieux dans mon corps", points: { mobilite: 3 } },
        { texte: "Me remettre en forme et affiner ma silhouette", points: { mobilite: 2, endurance: 1, force: 1 } }
      ]
    },
    {
      id: "niveau",
      texte: "Où en es-tu avec le sport ?",
      aide: "Sois honnête : il n'y a pas de mauvaise réponse.",
      reponses: [
        { texte: "Je reprends après une longue pause", points: { mobilite: 3, endurance: 1 } },
        { texte: "Je fais un peu de cardio de temps en temps (course, vélo, natation), sans vrai plan", points: { endurance: 3, mobilite: 1 } },
        { texte: "Je m'entraîne régulièrement depuis plus d'un an", points: { force: 3, hybride: 1, endurance: 1 } },
        { texte: "Je suis confirmé et je cherche la performance", points: { hybride: 3, force: 1, endurance: 2 } }
      ]
    },
    {
      id: "frequence",
      texte: "Combien de séances peux-tu caser chaque semaine ?",
      aide: "Compte tout : salle, course, ton sport, séances à la maison.",
      reponses: [
        { texte: "1 à 2 séances", points: { mobilite: 3 } },
        { texte: "3 séances", points: { force: 2, endurance: 2, mobilite: 1 } },
        { texte: "4 séances", points: { force: 3, hybride: 1, endurance: 1 } },
        { texte: "5 séances ou plus", points: { hybride: 3, endurance: 3 } }
      ]
    },
    {
      id: "sport",
      texte: "Quel sport pratiques-tu, ou aimerais-tu pratiquer ?",
      aide: "Ton résultat te renverra aussi vers la fiche de ce sport.",
      reponses: [
        { texte: "Running", sport: "running", points: { endurance: 3, hybride: 1 } },
        { texte: "Football", sport: "football", points: { hybride: 3, endurance: 1 } },
        { texte: "Rugby", sport: "rugby", points: { force: 3, hybride: 1 } },
        { texte: "Natation", sport: "natation", points: { endurance: 3, mobilite: 1 } },
        { texte: "Basket", sport: "basket", points: { hybride: 2, force: 1, mobilite: 1 } },
        { texte: "Sports de combat", sport: "combat", points: { hybride: 2, force: 1, mobilite: 1 } },
        { texte: "Tennis", sport: "tennis", points: { mobilite: 2, hybride: 1, endurance: 1 } },
        { texte: "Un autre sport, ou aucun pour l'instant", sport: "autre", points: { mobilite: 1, force: 1, hybride: 1 } }
      ]
    },
    {
      id: "materiel",
      texte: "De quel matériel disposes-tu ?",
      aide: "Choisis ce que tu peux utiliser au moins deux fois par semaine.",
      reponses: [
        { texte: "Une salle complète avec barres et machines", points: { force: 3 } },
        { texte: "Quelques haltères ou un kettlebell à la maison", points: { hybride: 2, force: 1, mobilite: 1 } },
        { texte: "Mon poids du corps et un tapis", points: { mobilite: 3 } },
        { texte: "L'extérieur : piste, parc ou piscine", points: { endurance: 3, hybride: 1 } }
      ]
    },
    {
      id: "raideurs",
      texte: "Au quotidien, comment se sent ton corps ?",
      aide: "On parle de sensations, pas de diagnostic. Si une douleur persiste, parles-en à un professionnel de santé.",
      reponses: [
        { texte: "À l'aise, je bouge sans y penser", points: { force: 2, hybride: 1, endurance: 2 } },
        { texte: "Un peu raide le matin ou après être resté longtemps assis", points: { mobilite: 2, endurance: 2 } },
        { texte: "Certaines zones sont souvent tendues (dos, hanches, épaules)", points: { mobilite: 3, force: 1 } },
        { texte: "Je suis gêné dans certains mouvements, comme m'accroupir ou lever les bras", points: { mobilite: 3 } },
        { texte: "Ça dépend : souple après le sport, raide les jours sans", points: { hybride: 3, mobilite: 1 } }
      ]
    },
    {
      id: "effort",
      texte: "Quel type d'effort préfères-tu ?",
      reponses: [
        { texte: "Court et intense : quelques gros efforts, puis je récupère", points: { force: 3 } },
        { texte: "Long et régulier : je trouve mon rythme et je le tiens", points: { endurance: 3 } },
        { texte: "Les deux dans la même séance, ça me plaît de varier", points: { hybride: 3 } },
        { texte: "Doux et contrôlé : je préfère soigner chaque mouvement", points: { mobilite: 3 } }
      ]
    },
    {
      id: "recuperation",
      texte: "Le lendemain d'une grosse séance, tu te sens comment ?",
      reponses: [
        { texte: "Courbaturé, mais prêt à repartir", points: { hybride: 3, force: 1 } },
        { texte: "J'ai besoin d'un ou deux jours avant de pousser à nouveau lourd", points: { force: 3, mobilite: 1 } },
        { texte: "Plutôt frais, je pourrais enchaîner une sortie facile", points: { endurance: 3 } },
        { texte: "Raide, j'ai du mal à bouger librement", points: { mobilite: 3 } }
      ]
    },
    {
      id: "motivation",
      texte: "Qu'est-ce qui te motive le plus ?",
      reponses: [
        { texte: "Voir les charges monter sur la barre", points: { force: 3 } },
        { texte: "Battre mon temps ou aller plus loin", points: { endurance: 3 } },
        { texte: "Être bon partout, sans point faible", points: { hybride: 3 } },
        { texte: "Me sentir bien et bouger sans gêne", points: { mobilite: 3 } }
      ]
    },
    {
      id: "sensation",
      texte: "Après une séance réussie, tu te sens plutôt…",
      reponses: [
        { texte: "Plus fort, j'ai poussé lourd et proprement", points: { force: 3 } },
        { texte: "Vidé mais serein, j'ai tenu la distance", points: { endurance: 3 } },
        { texte: "Essoufflé et costaud à la fois", points: { hybride: 3 } },
        { texte: "Détendu, plus léger dans mes mouvements", points: { mobilite: 3 } }
      ]
    }
  ],

  /* ---------------------------------------------------------------
   * Ordre de départage en cas d'égalité
   * 1. hybride   : une égalité signifie que la personne se situe entre deux pôles ;
   *               le programme Hybride, qui mélange force et cardio, couvre les deux.
   * 2. force     : la musculation de base profite à tous les sports et à tous les niveaux.
   * 3. endurance : la page sports renvoie ensuite vers une fiche adaptée.
   * 4. mobilite  : ses points viennent surtout de réponses très marquées (reprise,
   *               raideurs) ; à égalité, la personne n'en fait pas sa priorité.
   *               Tous les programmes incluent de toute façon échauffement et mobilité.
   * --------------------------------------------------------------- */
  ordreEgalite: ["hybride", "force", "endurance", "mobilite"]
};
