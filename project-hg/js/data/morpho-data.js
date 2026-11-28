window.HG = window.HG || {};

/*
 * Données de l'outil morpho-anatomie (pages/morpho.html, logique dans js/morpho.js).
 *
 * - introduction : blocs de texte affichés avant l'outil ;
 * - criteres     : les 6 questions de l'outil ; la 2e option de chaque critère est la
 *                  valeur moyenne, sélectionnée par défaut ;
 * - exercices    : pour chaque exercice, une version par défaut (morphologie moyenne)
 *                  et des variantes déclenchées par une ou deux conditions.
 *
 * Règle d'affichage conseillée pour js/morpho.js : une variante s'applique si TOUTES ses
 * conditions correspondent aux choix du visiteur. Les variantes à deux conditions sont
 * placées en premier dans chaque liste : afficher en priorité la plus précise, puis les
 * autres qui correspondent. Si aucune ne correspond, afficher `defaut`.
 */

window.HG.morpho = {
  /* ---------- Pourquoi adapter ses exercices ---------- */
  introduction: [
    {
      titre: "Tout le monde ne squatte pas pareil",
      texte: "La longueur de tes os change la façon dont ton corps se place sous une barre. Deux personnes de même taille peuvent avoir des cuisses, des bras ou un buste de longueurs très différentes. Copier la position d'un autre, c'est parfois se mettre dans une position qui ne te convient pas."
    },
    {
      titre: "Les fémurs et le buste décident de ton inclinaison",
      texte: "Avec des cuisses longues et un buste court, tes hanches doivent reculer davantage pour rester en équilibre, donc ton buste penche plus au squat. Cette inclinaison est normale pour ta morphologie. L'enjeu est de trouver l'écartement de pieds et la version de l'exercice qui te laissent descendre en gardant le dos neutre."
    },
    {
      titre: "La longueur des bras change la distance à parcourir",
      texte: "Des bras longs rapprochent la barre du sol au soulevé de terre, mais allongent le trajet au développé couché et aux tractions. Des bras courts font l'inverse. Ajuster ta prise ou ta variante rend le mouvement plus confortable et plus efficace."
    },
    {
      titre: "La mobilité fixe ton amplitude du moment",
      texte: "Des chevilles, des hanches ou des épaules raides limitent la profondeur et obligent le corps à compenser ailleurs, souvent au niveau du bas du dos. En attendant que ta mobilité progresse, une variante adaptée te permet de t'entraîner proprement. Si un mouvement provoque une douleur, arrête-le et parles-en à un professionnel de santé."
    }
  ],

  /* ---------- Les 6 critères de l'outil ---------- */
  criteres: [
    {
      id: "femurs",
      label: "Longueur de tes fémurs (cuisses)",
      aide: "Fais un squat au poids du corps de profil devant un miroir, pieds largeur d'épaules. Si ton buste doit beaucoup pencher pour garder l'équilibre, tes fémurs sont plutôt longs. S'il reste presque droit sans effort, ils sont plutôt courts.",
      options: [
        { valeur: "courts", label: "Plutôt courts" },
        { valeur: "moyens", label: "Moyens" },
        { valeur: "longs", label: "Plutôt longs" }
      ]
    },
    {
      id: "bras",
      label: "Longueur de tes bras",
      aide: "Debout, bien droit, laisse pendre tes bras le long du corps. Si le bout de tes doigts arrive vers le milieu de ta cuisse ou plus bas, tes bras sont plutôt longs. S'ils s'arrêtent en haut de la cuisse, ils sont plutôt courts.",
      options: [
        { valeur: "courts", label: "Plutôt courts" },
        { valeur: "moyens", label: "Moyens" },
        { valeur: "longs", label: "Plutôt longs" }
      ]
    },
    {
      id: "buste",
      label: "Longueur de ton buste",
      aide: "Assieds-toi à côté d'une personne de ta taille. Si tu parais plus grand qu'elle une fois assis, ton buste est plutôt long. Si tu parais plus petit, il est plutôt court et ce sont tes jambes qui font ta taille.",
      options: [
        { valeur: "court", label: "Plutôt court" },
        { valeur: "moyen", label: "Moyen" },
        { valeur: "long", label: "Plutôt long" }
      ]
    },
    {
      id: "hanches",
      label: "Mobilité de tes hanches",
      aide: "Allongé sur le dos, ramène un genou vers ta poitrine avec les mains en gardant l'autre jambe tendue au sol. Si la jambe au sol se soulève vite ou si la cuisse s'arrête loin de la poitrine, ta mobilité est limitée. Si tu touches la poitrine sans décoller l'autre jambe, elle est bonne.",
      options: [
        { valeur: "limitee", label: "Limitée" },
        { valeur: "correcte", label: "Correcte" },
        { valeur: "bonne", label: "Bonne" }
      ]
    },
    {
      id: "epaules",
      label: "Mobilité de tes épaules",
      aide: "Dos, fesses et tête contre un mur, lève tes bras tendus au-dessus de la tête. Si tes mains touchent le mur sans que ton bas du dos se décolle, ta mobilité est bonne. Si tes mains restent loin du mur ou si ton dos se cambre, elle est limitée.",
      options: [
        { valeur: "limitee", label: "Limitée" },
        { valeur: "correcte", label: "Correcte" },
        { valeur: "bonne", label: "Bonne" }
      ]
    },
    {
      id: "chevilles",
      label: "Mobilité de tes chevilles",
      aide: "Face à un mur, pose ton pied à la largeur d'une main du mur. Avance le genou pour toucher le mur sans décoller le talon. Si c'est impossible, ta mobilité est limitée. Si tu y arrives en reculant encore le pied, elle est bonne.",
      options: [
        { valeur: "limitee", label: "Limitée" },
        { valeur: "correcte", label: "Correcte" },
        { valeur: "bonne", label: "Bonne" }
      ]
    }
  ],

  /* ---------- Les 4 exercices et leurs variantes ---------- */
  exercices: [
    /* ----- Squat ----- */
    {
      id: "squat",
      nom: "Squat",
      principe: "Descendre en pliant hanches et genoux en même temps, puis remonter en poussant le sol, dos neutre et pieds bien à plat.",
      defaut: {
        titre: "Squat barre sur le haut du dos",
        explication: "Avec des proportions moyennes et une mobilité correcte, le squat classique te permet de descendre cuisses parallèles au sol ou un peu plus bas, buste légèrement incliné.",
        consignes: [
          "Pieds largeur d'épaules, pointes légèrement ouvertes",
          "Genoux qui suivent la direction des pointes de pieds",
          "Descends tant que ton dos reste neutre, puis pousse le sol pour remonter"
        ]
      },
      variantes: [
        {
          conditions: { femurs: "longs", chevilles: "limitee" },
          titre: "Goblet squat talons surélevés",
          explication: "Des fémurs longs poussent tes hanches vers l'arrière, et des chevilles raides empêchent tes genoux d'avancer pour compenser. Tenir une charge devant toi et surélever les talons te permet de rester droit et de descendre plus bas sans perdre l'équilibre.",
          consignes: [
            "Talons sur une cale ou un disque fin, environ 2 cm",
            "Haltère ou kettlebell tenu contre la poitrine, coudes vers le bas",
            "Descends lentement en 3 secondes et garde la poitrine haute"
          ]
        },
        {
          conditions: { femurs: "longs" },
          titre: "Squat pieds plus écartés",
          explication: "Des cuisses longues obligent ton buste à pencher davantage pour garder la barre au-dessus du milieu des pieds. Écarter un peu plus les pieds et ouvrir les pointes raccourcit le levier et te laisse un buste plus droit.",
          consignes: [
            "Pieds un peu plus larges que les épaules, pointes ouvertes de 20 à 30 degrés",
            "Pousse les genoux vers l'extérieur pendant la descente",
            "Accepte une légère inclinaison du buste tant que le dos reste neutre"
          ]
        },
        {
          conditions: { chevilles: "limitee" },
          titre: "Squat talons surélevés",
          explication: "Quand la cheville plie peu, tes genoux ne peuvent pas avancer et ton bassin bascule en bas de la descente. Une petite cale sous les talons donne à ta cheville l'angle qui lui manque, le temps de travailler ta mobilité.",
          consignes: [
            "Talons sur une cale ou des disques fins",
            "Laisse les genoux avancer au-dessus des pieds",
            "Ajoute 5 minutes de mobilité de cheville avant chaque séance"
          ]
        },
        {
          conditions: { hanches: "limitee" },
          titre: "Box squat à hauteur contrôlée",
          explication: "Des hanches raides limitent la profondeur et font souvent basculer le bassin en bas du mouvement. S'asseoir sur une box fixe une amplitude que tu maîtrises, et tu la baisses au fil des semaines.",
          consignes: [
            "Règle la box à la hauteur où ton dos reste neutre",
            "Assieds-toi en douceur, sans te laisser tomber, puis repars",
            "Baisse la box d'un cran quand 3 séries passent sans arrondir le dos"
          ]
        },
        {
          conditions: { buste: "long" },
          titre: "Squat barre haute, buste droit",
          explication: "Un buste long place naturellement tes épaules au-dessus de tes pieds et t'aide à rester droit. Tu peux garder la barre haute sur les trapèzes et viser une descente profonde, en surveillant surtout le gainage du ventre.",
          consignes: [
            "Barre posée sur le haut des trapèzes",
            "Inspire et gaine le ventre avant chaque descente",
            "Descends sous la parallèle si ton dos reste neutre"
          ]
        },
        {
          conditions: { femurs: "courts" },
          titre: "Squat profond pieds largeur de hanches",
          explication: "Des fémurs courts te permettent de descendre bas avec un buste presque vertical. Tu peux resserrer les pieds et travailler toute l'amplitude, ce qui sollicite bien les cuisses.",
          consignes: [
            "Pieds largeur de hanches, pointes légèrement ouvertes",
            "Descends jusqu'en bas en gardant les talons au sol",
            "Contrôle la remontée sans rebondir en bas"
          ]
        }
      ]
    },

    /* ----- Soulevé de terre ----- */
    {
      id: "souleve",
      nom: "Soulevé de terre",
      principe: "Soulever une charge posée au sol en poussant avec les jambes et en ouvrant les hanches, dos neutre du début à la fin.",
      defaut: {
        titre: "Soulevé de terre classique",
        explication: "Avec des proportions moyennes, la version classique pieds largeur de hanches et mains juste à l'extérieur des jambes est un bon point de départ.",
        consignes: [
          "Barre au-dessus du milieu des pieds, tibias proches de la barre",
          "Dos neutre, épaules légèrement en avant de la barre",
          "Pousse le sol avec les jambes, puis termine en ouvrant les hanches"
        ]
      },
      variantes: [
        {
          conditions: { femurs: "longs", bras: "courts" },
          titre: "Soulevé de terre à la trap bar",
          explication: "Avec des cuisses longues et des bras courts, tes hanches partent très haut et ton dos se retrouve presque à l'horizontale au départ. La trap bar (barre hexagonale) place la charge à côté de toi et redresse ton buste.",
          consignes: [
            "Place-toi au centre de la barre, pieds largeur de hanches",
            "Saisis les poignées hautes si elles existent",
            "Pousse le sol en gardant la poitrine haute"
          ]
        },
        {
          conditions: { bras: "longs" },
          titre: "Soulevé classique, hanches un peu plus hautes",
          explication: "Des bras longs rapprochent la barre du sol, ce qui raccourcit ton trajet. Tu peux partir avec les hanches un peu plus hautes et un buste plus droit qu'en moyenne.",
          consignes: [
            "Garde les bras tendus et la barre collée aux jambes",
            "Hanches légèrement plus hautes que les genoux",
            "Ne transforme pas le mouvement en soulevé jambes tendues"
          ]
        },
        {
          conditions: { bras: "courts" },
          titre: "Soulevé de terre sumo",
          explication: "Des bras courts t'obligent à descendre très bas pour attraper la barre, ce qui arrondit souvent le dos. Écarter les pieds en sumo rapproche tes hanches de la barre et raccourcit la distance à parcourir.",
          consignes: [
            "Pieds largement écartés, pointes ouvertes",
            "Mains à l'intérieur des jambes, largeur d'épaules",
            "Pousse les genoux vers l'extérieur en montant"
          ]
        },
        {
          conditions: { femurs: "longs" },
          titre: "Trap bar ou sumo",
          explication: "Des fémurs longs reculent tes hanches et inclinent fortement ton buste en classique. La trap bar ou la position sumo te laissent un dos plus droit au départ.",
          consignes: [
            "Teste les deux versions avec une charge légère",
            "Garde celle où ton dos reste neutre sans effort",
            "Progresse ensuite sur cette version pendant au moins 6 semaines"
          ]
        },
        {
          conditions: { hanches: "limitee" },
          titre: "Départ surélevé sur blocs",
          explication: "Des hanches raides t'empêchent de descendre jusqu'à la barre au sol sans arrondir le dos. Poser la barre sur des blocs ou des disques de 5 à 10 cm te donne un départ propre, que tu abaisses petit à petit.",
          consignes: [
            "Barre sur blocs ou disques, juste sous le genou ou un peu plus bas",
            "Dos neutre avant de quitter les blocs",
            "Retire une hauteur quand le mouvement est propre sur 3 séries"
          ]
        }
      ]
    },

    /* ----- Développé couché ----- */
    {
      id: "developpe",
      nom: "Développé couché",
      principe: "Allongé sur un banc, descendre une charge vers la poitrine puis la repousser bras tendus, omoplates serrées et pieds au sol.",
      defaut: {
        titre: "Développé couché à la barre",
        explication: "Avec des bras moyens et des épaules mobiles, la version à la barre avec une prise un peu plus large que les épaules convient bien.",
        consignes: [
          "Omoplates serrées et basses, pieds bien posés au sol",
          "Descends la barre vers le bas de la poitrine, coudes à environ 45 degrés du buste",
          "Pousse en gardant les fesses sur le banc"
        ]
      },
      variantes: [
        {
          conditions: { bras: "longs", epaules: "limitee" },
          titre: "Développé au sol (floor press) aux haltères",
          explication: "Des bras longs allongent la descente et demandent beaucoup d'amplitude à l'épaule, ce qui coince quand elle manque de mobilité. Allongé au sol, tes coudes s'arrêtent sur le plancher et limitent la descente à une zone confortable.",
          consignes: [
            "Allongé au sol, genoux pliés, un haltère dans chaque main",
            "Descends jusqu'à ce que les coudes touchent le sol en douceur",
            "Marque une courte pause avant de repousser"
          ]
        },
        {
          conditions: { bras: "longs" },
          titre: "Prise un peu plus large et cambrure légère",
          explication: "Avec des bras longs, la barre parcourt une longue distance entre la poitrine et les bras tendus. Élargir un peu la prise et garder une cambrure naturelle du haut du dos raccourcit ce trajet.",
          consignes: [
            "Écarte les mains d'une largeur de poing de plus que d'habitude",
            "Garde les omoplates serrées pour bomber légèrement le torse",
            "Contrôle la descente en 2 à 3 secondes"
          ]
        },
        {
          conditions: { epaules: "limitee" },
          titre: "Développé aux haltères, prise neutre",
          explication: "Quand l'épaule manque de mobilité, la barre impose une position fixe qui peut te gêner. Les haltères tenus paumes face à face laissent tes coudes plus près du corps et ton épaule trouver son chemin.",
          consignes: [
            "Paumes face à face, coudes proches du buste",
            "Descends jusqu'à ce que les haltères frôlent la poitrine, sans forcer plus bas",
            "Ajoute des tirages et de la mobilité d'épaule à chaque séance"
          ]
        },
        {
          conditions: { bras: "courts" },
          titre: "Prise moyenne, amplitude complète",
          explication: "Des bras courts réduisent la distance à parcourir et rendent le développé plus favorable. Garde une prise moyenne et descends bien jusqu'à la poitrine pour travailler toute l'amplitude.",
          consignes: [
            "Mains légèrement plus larges que les épaules",
            "Touche la poitrine à chaque répétition sans rebondir",
            "Ajoute des pompes ou des écartés pour le travail en étirement"
          ]
        }
      ]
    },

    /* ----- Tractions ----- */
    {
      id: "tractions",
      nom: "Tractions",
      principe: "Suspendu à une barre, tirer ton corps vers le haut jusqu'à passer le menton au-dessus de la barre, puis redescendre en contrôle.",
      defaut: {
        titre: "Tractions prise pronation (paumes vers l'avant)",
        explication: "Avec des proportions moyennes et des épaules mobiles, les tractions classiques paumes vers l'avant, mains un peu plus larges que les épaules, sont la base.",
        consignes: [
          "Pars bras presque tendus, épaules engagées vers le bas",
          "Tire les coudes vers les hanches jusqu'à passer le menton",
          "Redescends en 2 à 3 secondes"
        ]
      },
      variantes: [
        {
          conditions: { bras: "longs", epaules: "limitee" },
          titre: "Tirage poulie haute prise neutre, puis tractions assistées",
          explication: "Des bras longs allongent le trajet et des épaules raides rendent le haut du mouvement inconfortable. Le tirage à la poulie avec une poignée neutre te permet de régler la charge et l'amplitude avant de passer aux tractions avec élastique.",
          consignes: [
            "Poignée neutre (paumes face à face) à la poulie haute",
            "Tire jusqu'au haut de la poitrine, sans lever les épaules",
            "Passe aux tractions avec élastique quand tu tiens 3 × 12 propres"
          ]
        },
        {
          conditions: { epaules: "limitee" },
          titre: "Tractions prise neutre",
          explication: "Avec une épaule peu mobile, la prise paumes vers l'avant bras écartés peut te gêner. Une prise neutre, paumes face à face, place l'épaule dans une position plus confortable.",
          consignes: [
            "Utilise des poignées parallèles ou un triangle",
            "Garde les coudes devant toi, près du corps",
            "Ajoute de la mobilité d'épaule en fin de séance"
          ]
        },
        {
          conditions: { bras: "longs" },
          titre: "Tractions en descente lente et avec élastique",
          explication: "Des bras longs augmentent la distance à tirer, chaque répétition coûte donc plus cher. Travailler la descente lente et utiliser un élastique te permet d'accumuler des répétitions propres sur toute l'amplitude.",
          consignes: [
            "Monte avec un saut ou une marche, puis descends en 4 à 5 secondes",
            "Fais 3 à 4 séries de 3 à 5 descentes",
            "Alterne avec des séries assistées à l'élastique de 6 à 8 répétitions"
          ]
        },
        {
          conditions: { bras: "courts" },
          titre: "Tractions complètes, puis lestées",
          explication: "Des bras courts réduisent le trajet, ce qui rend les tractions plus accessibles. Une fois les séries de 8 propres, ajoute une charge légère à la ceinture pour continuer à progresser.",
          consignes: [
            "Vise 4 séries de 6 à 8 répétitions complètes",
            "Ajoute un petit lest quand les 4 séries passent",
            "Garde la descente contrôlée, même lesté"
          ]
        },
        {
          conditions: { buste: "long" },
          titre: "Tractions gainées, jambes légèrement devant",
          explication: "Un buste long a tendance à se balancer et à se cambrer pendant la montée. Garder les jambes légèrement devant toi et le ventre serré stabilise ton corps et met le travail sur le dos.",
          consignes: [
            "Jambes tendues, pieds légèrement devant la barre",
            "Ventre serré, bassin rentré, pas de balancement",
            "Arrête la série dès que tu dois te balancer pour monter"
          ]
        }
      ]
    }
  ]
};
