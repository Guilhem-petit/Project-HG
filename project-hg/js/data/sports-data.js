window.HG = window.HG || {};

/*
 * Données de la page « Adaptation à ton sport » (pages/sports.html).
 * Une entrée par sport, dans l'ordre d'affichage. L'id sert d'ancre (sports.html#football)
 * et fait le lien avec la propriété `sport` des réponses du QCM (js/data/quiz-data.js).
 *
 * Types de jour pour la semaine type :
 * - "muscu"    : séance de musculation ;
 * - "pratique" : entraînement ou match du sport ;
 * - "mixte"    : pratique et renfort court dans la même journée ;
 * - "repos"    : repos complet ou récupération active légère.
 *
 * Chaque séance de musculation commence par 10 minutes d'échauffement progressif
 * (cardio léger, mobilité, séries de montée en charge). Les charges augmentent seulement
 * quand toutes les répétitions sont propres. RPE = effort ressenti sur 10.
 */

window.HG.sports = [
  /* ---------- Running ---------- */
  {
    id: "running",
    nom: "Running",
    accroche: "Des jambes solides et un tronc gainé encaissent mieux les kilomètres : la salle fait partie de ton plan de course.",
    exigences: "Chaque foulée demande à tes mollets, tes cuisses et tes hanches d'absorber ton poids puis de le renvoyer, des milliers de fois par sortie. Il te faut aussi un moteur qui tient un rythme longtemps et un tronc stable pour garder une bonne posture jusqu'au dernier kilomètre.",
    qualites: [
      { nom: "Endurance de base", pourquoi: "C'est elle qui te permet de courir longtemps à allure facile, et elle se construit surtout avec des sorties tranquilles." },
      { nom: "Force des jambes et des mollets", pourquoi: "Des muscles plus forts absorbent mieux les impacts et rendent chaque foulée moins coûteuse." },
      { nom: "Gainage", pourquoi: "Un tronc solide t'évite de t'affaisser quand la fatigue arrive et garde ta foulée efficace." },
      { nom: "Mobilité de cheville et de hanche", pourquoi: "Une cheville et une hanche qui bougent bien te donnent une foulée plus ample et plus fluide." }
    ],
    erreurs: [
      { erreur: "Courir toujours à la même allure, un peu trop vite.", correction: "Garde la plupart de tes sorties en facile (tu peux parler) et place une seule séance rapide par semaine." },
      { erreur: "Augmenter le volume d'un coup avant une course.", correction: "Monte par petites marches et prévois une semaine plus légère toutes les 3 ou 4 semaines." },
      { erreur: "Faire l'impasse sur la musculation.", correction: "Deux séances courtes de 40 minutes par semaine suffisent pour renforcer jambes, fessiers et tronc." },
      { erreur: "Partir en fractionné sans échauffement.", correction: "Commence par 15 minutes de footing, quelques éducatifs (montées de genoux, talons-fesses) et 3 accélérations progressives." }
    ],
    semaine: {
      niveau: "Exemple pour 3 sorties et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "muscu", titre: "Force jambes et tronc", contenu: "Squat 4 × 6 (RPE 7), fentes arrière 3 × 8 par jambe, mollets sur une jambe 3 × 12, gainage 3 × 40 secondes." },
        { jour: "Mardi", type: "pratique", titre: "Séance rapide", contenu: "15 minutes de footing, 6 × 3 minutes à allure soutenue avec 2 minutes de trot entre chaque, 10 minutes de retour au calme." },
        { jour: "Mercredi", type: "repos", titre: "Récupération", contenu: "Repos ou 20 minutes de marche et de mobilité des chevilles et des hanches." },
        { jour: "Jeudi", type: "muscu", titre: "Renfort et stabilité", contenu: "Soulevé de terre jambes semi-tendues 3 × 8, montées sur banc 3 × 10 par jambe, pont fessier sur une jambe 3 × 10, gainage latéral 3 × 30 secondes par côté." },
        { jour: "Vendredi", type: "pratique", titre: "Footing facile", contenu: "30 à 40 minutes à allure où tu peux parler, puis 4 accélérations progressives de 80 m." },
        { jour: "Samedi", type: "pratique", titre: "Sortie longue", contenu: "60 à 90 minutes à allure facile, en restant sur un terrain plat ou vallonné selon ton objectif." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off. Une marche tranquille si tu as envie de bouger." }
      ]
    },
    conseil: "Place tes séances de jambes loin de ta sortie longue pour arriver frais le jour où tu cours le plus."
  },

  /* ---------- Football ---------- */
  {
    id: "football",
    nom: "Football",
    accroche: "Le football se joue sur des sprints courts, des duels et des changements de direction : ta préparation doit leur ressembler.",
    exigences: "Pendant un match, tu enchaînes marches, courses, sprints et arrêts brusques sans savoir quand viendra le prochain effort. Tes jambes doivent accélérer, freiner et frapper, et ton cardio doit te permettre de répéter ces actions jusqu'au coup de sifflet final.",
    qualites: [
      { nom: "Accélération sur 5 à 20 m", pourquoi: "La plupart des actions décisives se jouent sur quelques mètres : arriver le premier sur le ballon change tout." },
      { nom: "Changements de direction", pourquoi: "Freiner puis repartir dans un autre sens demande des appuis solides et des jambes capables d'encaisser le freinage." },
      { nom: "Répétition d'efforts intenses", pourquoi: "Tu dois pouvoir enchaîner un sprint, une récupération courte, puis un autre sprint pendant tout le match." },
      { nom: "Force de l'arrière des cuisses et de l'intérieur des cuisses", pourquoi: "Ces muscles travaillent fort à chaque sprint et chaque frappe ; les renforcer t'aide à rester disponible toute la saison." }
    ],
    erreurs: [
      { erreur: "Préparer la saison uniquement avec des footings lents.", correction: "Ajoute des intervalles courts (15 secondes rapides, 15 secondes lentes) et des sprints, plus proches de ce que tu vis en match." },
      { erreur: "Faire une grosse séance de jambes la veille du match.", correction: "Garde la séance lourde en début de semaine et fais seulement une activation courte et légère la veille." },
      { erreur: "Oublier l'arrière des cuisses.", correction: "Intègre chaque semaine 3 séries de leg curl nordique (descente lente à genoux, chevilles tenues) ou de soulevé de terre jambes semi-tendues." },
      { erreur: "Entrer sur le terrain sans échauffement complet.", correction: "Prends 15 minutes : course légère, mobilité des hanches, gammes de course, puis accélérations de plus en plus rapides." }
    ],
    semaine: {
      niveau: "Exemple pour 2 entraînements, 1 match et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "repos", titre: "Récupération après le match", contenu: "20 minutes de marche ou de vélo tranquille et 10 minutes de mobilité des hanches et de l'arrière des cuisses." },
        { jour: "Mardi", type: "muscu", titre: "Force", contenu: "Squat 4 × 5 (RPE 7 à 8), soulevé de terre jambes semi-tendues 3 × 8, leg curl nordique 3 × 5, gainage 3 × 40 secondes." },
        { jour: "Mercredi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club. Si tu t'entraînes seul : 8 × 30 m de sprint avec 1 minute de récupération et du travail technique avec ballon." },
        { jour: "Jeudi", type: "muscu", titre: "Explosivité et haut du corps", contenu: "Sauts sur box 4 × 4, fentes sautées 3 × 6 par jambe, développé couché 3 × 8, rowing haltère 3 × 10 par bras." },
        { jour: "Vendredi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club, plus courte et plus vive à l'approche du match." },
        { jour: "Samedi", type: "repos", titre: "Veille de match", contenu: "Repos ou activation de 15 minutes : course légère, 4 accélérations de 20 m, mobilité." },
        { jour: "Dimanche", type: "pratique", titre: "Match", contenu: "Échauffement de 20 minutes avant le coup d'envoi, puis 10 minutes de retour au calme et d'étirements doux après." }
      ]
    },
    conseil: "Ta séance de jambes la plus lourde doit tomber au moins trois jours avant le match."
  },

  /* ---------- Rugby ---------- */
  {
    id: "rugby",
    nom: "Rugby",
    accroche: "Au rugby, tu dois être solide dans l'impact et rapide dans l'intervalle : force et vitesse se travaillent ensemble.",
    exigences: "Plaquages, rucks, mêlées et sprints courts sollicitent tout ton corps, du cou jusqu'aux chevilles. Tu dois produire beaucoup de force, encaisser les contacts et répéter ces efforts avec très peu de récupération.",
    qualites: [
      { nom: "Force maximale", pourquoi: "Pousser en mêlée, gagner un duel ou résister à un plaquage demande une base de force élevée sur les grands mouvements." },
      { nom: "Puissance", pourquoi: "Produire cette force vite fait la différence au moment du contact ou de la percée." },
      { nom: "Robustesse du haut du corps et du cou", pourquoi: "Des épaules, un dos et un cou renforcés encaissent mieux les chocs répétés." },
      { nom: "Répétition d'efforts", pourquoi: "Tu enchaînes contact, relevé et sprint : ton cardio doit te permettre de rester efficace jusqu'à la fin." }
    ],
    erreurs: [
      { erreur: "Ne travailler que le haut du corps, développé en tête.", correction: "Donne autant de place aux jambes et aux hanches (squat, soulevé de terre, poussée de traîneau) qu'aux pectoraux." },
      { erreur: "Négliger le cou et l'arrière des épaules.", correction: "Ajoute à chaque séance 2 ou 3 séries d'exercices de cou contrôlés (contre la résistance de ta main) et d'oiseau aux haltères." },
      { erreur: "S'entraîner à fond tous les jours de la semaine.", correction: "Alterne jours lourds et jours légers, et garde de la fraîcheur pour le match." },
      { erreur: "Oublier la mobilité des hanches.", correction: "10 minutes de mobilité des hanches et des chevilles avant chaque séance améliorent ta position basse en mêlée et au ruck." }
    ],
    semaine: {
      niveau: "Exemple pour 2 entraînements, 1 match et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "muscu", titre: "Force bas du corps", contenu: "Squat 5 × 4 (RPE 8), soulevé de terre roumain 3 × 6, fentes arrière 3 × 8 par jambe, gainage chargé 3 × 30 secondes." },
        { jour: "Mardi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club : contacts, technique et jeu." },
        { jour: "Mercredi", type: "muscu", titre: "Force haut du corps et cou", contenu: "Développé couché 5 × 4, tractions lestées ou non 4 × 6, développé militaire 3 × 6, exercices de cou contrôlés 3 × 10 dans chaque direction." },
        { jour: "Jeudi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club, avec du jeu à haute intensité et des sprints courts." },
        { jour: "Vendredi", type: "repos", titre: "Veille de match", contenu: "Repos ou 15 minutes d'activation : sauts légers, 4 accélérations de 15 m, mobilité." },
        { jour: "Samedi", type: "pratique", titre: "Match", contenu: "Échauffement de 20 à 25 minutes avec montée progressive des contacts, puis retour au calme de 10 minutes." },
        { jour: "Dimanche", type: "repos", titre: "Récupération", contenu: "Marche, vélo tranquille ou piscine pendant 20 à 30 minutes, et étirements doux." }
      ]
    },
    conseil: "Mange et dors assez pendant la saison : la récupération fait partie de ta préparation, au même titre que la salle."
  },

  /* ---------- Natation ---------- */
  {
    id: "natation",
    nom: "Natation",
    accroche: "Dans l'eau, ta force doit se transformer en glisse : la musculation renforce ton tirage sans raidir tes épaules.",
    exigences: "La natation demande un tirage puissant des bras et du dos, une position allongée tenue par un tronc gainé et des épaules très mobiles. Les départs et les virages réclament en plus des jambes explosives pour pousser fort contre le plot ou le mur.",
    qualites: [
      { nom: "Force de tirage", pourquoi: "Le dos et l'arrière des épaules font avancer ton corps dans l'eau à chaque mouvement de bras." },
      { nom: "Gainage", pourquoi: "Un tronc solide garde ton corps aligné et réduit la résistance de l'eau." },
      { nom: "Mobilité des épaules et des chevilles", pourquoi: "Des épaules libres allongent ton mouvement, des chevilles souples rendent ton battement plus efficace." },
      { nom: "Puissance des jambes", pourquoi: "Départs et virages se gagnent avec une poussée explosive des jambes." }
    ],
    erreurs: [
      { erreur: "Tout miser sur le bassin, rien en dehors.", correction: "Ajoute deux séances courtes de renfort à sec pour le dos, le tronc et les jambes." },
      { erreur: "Charger les épaules au point de perdre de l'amplitude.", correction: "Privilégie les tirages et les rotations externes, et garde 10 minutes de mobilité d'épaules à chaque séance." },
      { erreur: "Oublier les jambes.", correction: "Squat, sauts et fentes améliorent tes départs et tes coulées après les virages." },
      { erreur: "Nager toujours la même distance à la même allure.", correction: "Varie : une séance technique, une séance en séries rapides, une séance d'endurance plus longue." }
    ],
    semaine: {
      niveau: "Exemple pour 3 séances de natation et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "pratique", titre: "Natation technique", contenu: "Échauffement de 400 m facile, 8 × 50 m d'éducatifs avec 20 secondes de pause, 400 m en nage complète souple." },
        { jour: "Mardi", type: "muscu", titre: "Tirage et tronc", contenu: "Tractions ou tirage poulie haute 4 × 8, rowing haltère 3 × 10 par bras, rotation externe à l'élastique 3 × 15, gainage 3 × 40 secondes." },
        { jour: "Mercredi", type: "pratique", titre: "Séries rapides", contenu: "Échauffement de 400 m, 10 × 100 m à allure soutenue avec 30 secondes de pause, 200 m de retour au calme." },
        { jour: "Jeudi", type: "repos", titre: "Récupération", contenu: "Repos ou 15 minutes de mobilité des épaules, du haut du dos et des chevilles." },
        { jour: "Vendredi", type: "muscu", titre: "Jambes et explosivité", contenu: "Squat 4 × 6, sauts sur box 4 × 4, fentes marchées 3 × 10 par jambe, gainage latéral 3 × 30 secondes par côté." },
        { jour: "Samedi", type: "pratique", titre: "Endurance", contenu: "Échauffement de 300 m, 3 × 600 m à allure régulière avec 1 minute de pause, 200 m de retour au calme." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off." }
      ]
    },
    conseil: "Fais ta séance de tirage après ta séance d'eau la plus technique, jamais juste avant : tes épaules restent fraîches pour le geste."
  },

  /* ---------- Basket ---------- */
  {
    id: "basket",
    nom: "Basket",
    accroche: "Sauter plus haut, démarrer plus vite, retomber sans casse : au basket, tout part des appuis.",
    exigences: "Le basket enchaîne sauts, réceptions, démarrages et arrêts sur un petit terrain, souvent sans pause. Tes chevilles, tes genoux et tes hanches encaissent beaucoup, et tes jambes doivent rester explosives jusqu'au dernier quart-temps.",
    qualites: [
      { nom: "Détente verticale", pourquoi: "Rebond, contre ou tir en suspension : gagner quelques centimètres en l'air donne un vrai avantage." },
      { nom: "Appuis et changements de direction", pourquoi: "Défendre et déborder demande des pieds rapides et des freinages contrôlés." },
      { nom: "Réception solide", pourquoi: "Bien retomber après un saut protège tes genoux et tes chevilles, et te permet de repartir aussitôt." },
      { nom: "Répétition d'efforts courts", pourquoi: "Les phases de jeu s'enchaînent vite : ton cardio doit suivre sans que ta détente baisse." }
    ],
    erreurs: [
      { erreur: "Multiplier les sauts sans renfort musculaire.", correction: "Construis d'abord une base de force (squat, fentes, mollets) avant d'augmenter le nombre de sauts." },
      { erreur: "Négliger la réception.", correction: "Entraîne-toi à retomber genoux alignés avec les pieds, en silence, et tiens la position 2 secondes." },
      { erreur: "Ne muscler que le haut du corps.", correction: "Les jambes et les hanches font ton jeu : donne-leur au moins la moitié de tes séances." },
      { erreur: "Enchaîner les matchs sans récupération.", correction: "Après un match, prévois une journée légère avec marche, mobilité et sommeil suffisant." }
    ],
    semaine: {
      niveau: "Exemple pour 2 entraînements, 1 match et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "muscu", titre: "Force jambes", contenu: "Squat 4 × 5 (RPE 7 à 8), fentes bulgares 3 × 8 par jambe, mollets 4 × 12, gainage 3 × 40 secondes." },
        { jour: "Mardi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club : technique, tirs et jeu." },
        { jour: "Mercredi", type: "muscu", titre: "Détente et haut du corps", contenu: "Sauts sur box 4 × 4, sauts réceptions tenues 3 × 5, développé haltères 3 × 8, tractions 3 × 6 à 8." },
        { jour: "Jeudi", type: "pratique", titre: "Entraînement collectif", contenu: "Séance du club, plus vive, avec du travail défensif et des appuis." },
        { jour: "Vendredi", type: "repos", titre: "Récupération", contenu: "Repos ou 20 minutes de mobilité des chevilles, des hanches et du dos." },
        { jour: "Samedi", type: "pratique", titre: "Match", contenu: "Échauffement de 20 minutes avec sauts progressifs, puis 10 minutes de retour au calme après le match." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off, marche tranquille si tu en as envie." }
      ]
    },
    conseil: "Compte tes sauts sur la semaine, match compris : si le total grimpe, allège la séance de détente."
  },

  /* ---------- Sports de combat ---------- */
  {
    id: "combat",
    nom: "Sports de combat",
    accroche: "Frapper fort, saisir, tenir le rythme des rounds : ta préparation doit te rendre puissant sans te vider pour le combat.",
    exigences: "Boxe, judo, lutte, MMA ou karaté demandent de produire une force rapide qui part des jambes, passe par le tronc et finit dans les bras. Tu dois aussi répéter ces efforts round après round, souvent dans des positions instables ou au contact de l'adversaire.",
    qualites: [
      { nom: "Puissance de rotation", pourquoi: "Un coup ou une projection efficace vient de la rotation des hanches et du tronc, pas seulement des bras." },
      { nom: "Endurance par rounds", pourquoi: "Tu dois rester lucide et rapide jusqu'au dernier round, avec des pauses courtes." },
      { nom: "Force de préhension et gainage", pourquoi: "Saisir, contrôler et résister demandent des mains, des avant-bras et un tronc solides." },
      { nom: "Mobilité des hanches", pourquoi: "Garde, esquives, coups de pied et travail au sol réclament des hanches libres." }
    ],
    erreurs: [
      { erreur: "Préparer le cardio uniquement avec des footings longs.", correction: "Travaille en intervalles calés sur tes rounds, par exemple 3 minutes d'effort et 1 minute de pause." },
      { erreur: "Faire une muscu épuisante juste avant le sparring.", correction: "Place la séance lourde loin du sparring, ou après une séance technique légère." },
      { erreur: "Oublier le gainage en rotation.", correction: "Ajoute lancers de médecine-ball et rotations à la poulie : c'est le lien entre tes jambes et tes poings." },
      { erreur: "Tout faire à fond, tout le temps.", correction: "Alterne jours intenses et jours techniques plus calmes pour arriver frais aux séances clés." }
    ],
    semaine: {
      niveau: "Exemple pour 3 séances de pratique et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "pratique", titre: "Technique", contenu: "Séance du club axée technique, à intensité modérée." },
        { jour: "Mardi", type: "muscu", titre: "Force et puissance", contenu: "Soulevé de terre 4 × 4 (RPE 7 à 8), lancers de médecine-ball en rotation 4 × 5 par côté, tractions 4 × 6, farmer walk (marche en portant deux charges lourdes) 3 × 30 m." },
        { jour: "Mercredi", type: "pratique", titre: "Sparring ou randori", contenu: "Séance du club à haute intensité, avec un échauffement complet de 15 minutes." },
        { jour: "Jeudi", type: "repos", titre: "Récupération", contenu: "Repos ou 20 minutes de mobilité des hanches, du dos et des épaules." },
        { jour: "Vendredi", type: "mixte", titre: "Technique et rounds", contenu: "Séance technique au club, puis 5 rounds de 3 minutes de circuit (sac, burpees, gainage) avec 1 minute de pause." },
        { jour: "Samedi", type: "muscu", titre: "Renfort complet", contenu: "Squat avant 4 × 5, développé haltères 3 × 8, rowing 3 × 10, gainage en rotation à la poulie 3 × 10 par côté." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off." }
      ]
    },
    conseil: "Cale tes intervalles sur la durée réelle de tes rounds : ton corps apprend le rythme de ton combat."
  },

  /* ---------- Tennis ---------- */
  {
    id: "tennis",
    nom: "Tennis",
    accroche: "Au tennis, la puissance du coup vient des jambes et du tronc : un corps bien préparé frappe plus fort et plus longtemps.",
    exigences: "Chaque point demande des déplacements rapides, des freinages latéraux et une rotation violente du tronc pour frapper. Les matchs peuvent durer longtemps, et ton épaule ainsi que ton avant-bras répètent le même geste des centaines de fois.",
    qualites: [
      { nom: "Vitesse d'appuis", pourquoi: "Être placé tôt sur la balle te laisse le temps de bien frapper." },
      { nom: "Rotation du tronc", pourquoi: "Ton coup droit et ton service tirent leur puissance de la rotation des hanches et des épaules." },
      { nom: "Endurance d'échanges", pourquoi: "Tu enchaînes des points courts et intenses avec des pauses brèves, parfois pendant des heures." },
      { nom: "Solidité de l'épaule et de l'avant-bras", pourquoi: "Renforcer ces zones les aide à supporter la répétition des frappes." }
    ],
    erreurs: [
      { erreur: "Ne travailler qu'un seul côté du corps.", correction: "Fais tes exercices en unilatéral des deux côtés, et ajoute des lancers du côté opposé à ton coup fort." },
      { erreur: "Négliger les petits muscles de l'épaule.", correction: "Ajoute 2 ou 3 séries de rotations externes à l'élastique à chaque séance." },
      { erreur: "Préparer le cardio avec des footings à allure constante.", correction: "Préfère des intervalles courts avec changements de direction, plus proches d'un échange." },
      { erreur: "Servir fort dès les premières balles.", correction: "Échauffe-toi 10 minutes hors du court, puis monte l'intensité des frappes progressivement." }
    ],
    semaine: {
      niveau: "Exemple pour 3 séances de tennis et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "pratique", titre: "Tennis technique", contenu: "Échauffement de 10 minutes, puis exercices de placement et de régularité en fond de court." },
        { jour: "Mardi", type: "muscu", titre: "Jambes et rotation", contenu: "Fentes latérales 3 × 8 par côté, squat 4 × 6, lancers de médecine-ball en rotation 4 × 5 par côté, rotations externes à l'élastique 3 × 15." },
        { jour: "Mercredi", type: "pratique", titre: "Jeu et points", contenu: "Match d'entraînement ou jeu à thème, avec retour au calme de 10 minutes." },
        { jour: "Jeudi", type: "repos", titre: "Récupération", contenu: "Repos ou 20 minutes de mobilité des hanches, du haut du dos et des épaules." },
        { jour: "Vendredi", type: "muscu", titre: "Haut du corps et appuis", contenu: "Rowing haltère 3 × 10 par bras, développé haltères 3 × 8, pas chassés avec élastique 3 × 20 secondes, gainage latéral 3 × 30 secondes par côté." },
        { jour: "Samedi", type: "pratique", titre: "Match", contenu: "Échauffement de 15 minutes (course légère, mobilité, frappes progressives), match, puis étirements doux." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off." }
      ]
    },
    conseil: "Travaille ton côté faible autant que ton côté fort : un corps équilibré tient mieux la saison."
  },

  /* ---------- Autre sport ---------- */
  {
    id: "autre",
    nom: "Autre sport",
    accroche: "Ton sport n'est pas dans la liste ? Analyse-le en quatre questions et construis une préparation qui lui ressemble.",
    exigences: "Chaque sport a sa durée d'effort, son geste clé et ses zones du corps les plus sollicitées. En observant ces trois éléments, tu sais quoi renforcer en salle et comment placer tes séances sans gêner ta pratique.",
    qualites: [
      { nom: "Durée et rythme de l'effort", pourquoi: "Note si ton sport demande des efforts courts et répétés, un effort long et continu, ou un mélange : ton cardio doit suivre le même schéma." },
      { nom: "Le moment X de ton sport", pourquoi: "Repère l'action qui fait gagner (un départ, un saut, une frappe, une poussée) : c'est elle que ta préparation doit rendre plus rapide et plus forte." },
      { nom: "Les zones les plus sollicitées", pourquoi: "Liste les parties du corps qui travaillent le plus ou qui fatiguent en premier : ce sont elles à renforcer en priorité." },
      { nom: "Les gestes répétés et le côté dominant", pourquoi: "Un geste répété toujours du même côté crée des déséquilibres : renforce aussi le côté qui travaille moins." }
    ],
    erreurs: [
      { erreur: "Copier le programme d'un autre sport.", correction: "Pars de ton analyse : durée de l'effort, moment X, zones sollicitées, puis choisis tes exercices." },
      { erreur: "Faire la même séance de muscu toute l'année.", correction: "Mets plus de force hors saison, et plus de vitesse et d'entretien pendant la saison." },
      { erreur: "Placer la muscu lourde juste avant une séance importante.", correction: "Garde au moins un jour entre ta séance de jambes lourde et ton entraînement ou ta compétition clé." },
      { erreur: "Négliger la récupération parce que le volume semble faible.", correction: "Compte toutes tes séances, pratique comprise, et garde au moins un jour de repos complet par semaine." }
    ],
    semaine: {
      niveau: "Exemple pour 3 séances de pratique et 2 séances de musculation",
      jours: [
        { jour: "Lundi", type: "muscu", titre: "Force générale", contenu: "Squat 4 × 6, rowing barre 4 × 8, développé couché 3 × 8, gainage 3 × 40 secondes." },
        { jour: "Mardi", type: "pratique", titre: "Séance de ton sport", contenu: "Séance technique, à intensité modérée." },
        { jour: "Mercredi", type: "repos", titre: "Récupération", contenu: "Repos ou 20 minutes de mobilité des zones que ton sport sollicite le plus." },
        { jour: "Jeudi", type: "muscu", titre: "Ton moment X", contenu: "Un exercice explosif proche de ton geste clé (sauts, lancers ou sprints) 4 × 4, puis fentes 3 × 8 par jambe et tractions 3 × 6 à 8." },
        { jour: "Vendredi", type: "pratique", titre: "Séance de ton sport", contenu: "Séance plus intense ou match d'entraînement, avec 15 minutes d'échauffement." },
        { jour: "Samedi", type: "pratique", titre: "Séance longue ou compétition", contenu: "Ta séance la plus importante de la semaine, suivie de 10 minutes de retour au calme." },
        { jour: "Dimanche", type: "repos", titre: "Repos complet", contenu: "Journée off." }
      ]
    },
    conseil: "Écris tes réponses aux quatre questions avant de choisir tes exercices : ton programme en découle presque tout seul."
  }
];
