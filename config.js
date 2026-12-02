/* =========================================================
   👉 C'EST ICI QUE TU MODIFIES LE CONTENU DU SITE
   ---------------------------------------------------------
   - Chaque étape peut avoir :
       titre     : le nom affiché dans la checklist
       texte     : une petite phrase d'intro
       consignes : la liste des étapes à suivre (une ligne = un numéro)
       astuce    : un conseil affiché dans un encadré (facultatif)
       schemas   : des images, ex : ["images/montage-1.png"] (facultatif)
                   → mets les images dans le dossier "images" du repo
       video     : le lien YouTube, ex : "https://www.youtube.com/watch?v=..."
                   "" = "vidéo bientôt dispo" ; null = pas de vidéo du tout
   - Tu peux ajouter / enlever / renommer des étapes dans "bases".
     ⚠️ Ne change pas les "id" une fois que les copines ont commencé,
     sinon leurs cases cochées seront perdues.
   ========================================================= */

const CONFIG = {
  // Adresse de la base Firebase (Realtime Database) où la progression est partagée
  firebaseUrl: "https://tricot-760bc-default-rtdb.europe-west1.firebasedatabase.app/",

  // Ordre = gauche puis droite
  copines: [
    { id: "maia", nom: "Maïa", emoji: "🌸" },
    { id: "lou",  nom: "Lou",  emoji: "🍓" },
  ],

  bases: [
    {
      id: "montage",
      titre: "Monter les mailles",
      texte: "La base de la base : poser tes toutes premières mailles sur l'aiguille.",
      consignes: [
        "Laisse une longue queue de fil : environ 3 fois la largeur de ton futur tricot (pour 20 mailles, compte une soixantaine de centimètres).",
        "Fais un nœud coulant et passe-le sur ton aiguille : c'est ta toute première maille.",
        "Aiguille dans la main droite. Dans la main gauche, le fil de la pelote passe sur l'index et la queue sur le pouce, comme un lance-pierre.",
        "Passe l'aiguille sous le brin du pouce, va chercher le brin de l'index, puis ramène-le à travers la boucle du pouce.",
        "Lâche le pouce et resserre doucement : une nouvelle maille ! Recommence jusqu'à avoir 20 mailles.",
      ],
      astuce: "Ne serre pas trop : les mailles doivent pouvoir glisser facilement sur l'aiguille.",
      schemas: [],
      video: "https://www.youtube.com/watch?v=WQbD3wFiOco",
    },
    {
      id: "endroit",
      titre: "La maille endroit",
      texte: "LE point star. Une fois que tu l'as dans les doigts, tu peux déjà faire une écharpe.",
      consignes: [
        "L'aiguille pleine dans la main gauche, l'aiguille vide dans la main droite. Le fil reste derrière le tricot.",
        "Pique l'aiguille droite dans la première maille, de gauche à droite, par devant : l'aiguille droite passe derrière la gauche.",
        "Enroule le fil autour de l'aiguille droite, de l'arrière vers l'avant.",
        "Ramène ce fil à travers la maille, vers toi.",
        "Fais glisser l'ancienne maille hors de l'aiguille gauche : la nouvelle est sur l'aiguille droite.",
        "Au bout du rang, échange les aiguilles de main et recommence.",
      ],
      astuce: "Si tu tricotes plusieurs rangs tout à l'endroit, tu obtiens le point mousse : des petites vagues des deux côtés.",
      schemas: [],
      video: "https://www.youtube.com/watch?v=VCZpQvWo52g",
    },
    {
      id: "envers",
      titre: "La maille envers",
      texte: "La petite sœur de la maille endroit. Ensemble, elles font à peu près tout.",
      consignes: [
        "Cette fois, le fil passe devant le tricot.",
        "Pique l'aiguille droite dans la première maille, de droite à gauche, par devant : l'aiguille droite passe devant la gauche.",
        "Enroule le fil autour de l'aiguille droite, de l'avant vers l'arrière.",
        "Ramène ce fil à travers la maille, vers l'arrière.",
        "Fais glisser l'ancienne maille hors de l'aiguille gauche.",
      ],
      astuce: "Une maille envers, c'est une maille endroit vue de l'autre côté : elle forme une petite bosse.",
      schemas: [],
      video: "https://www.youtube.com/watch?v=h1xVODUl-Rg",
    },
    {
      id: "jersey",
      titre: "Le point jersey",
      texte: "Ton premier vrai point ! Tu combines tout ce que tu viens d'apprendre.",
      consignes: [
        "Monte une vingtaine de mailles.",
        "Rang 1 : tricote tout le rang à l'endroit.",
        "Rang 2 : tricote tout le rang à l'envers.",
        "Recommence ces 2 rangs pendant 6 à 7 rangs (ou plus si tu es lancée).",
      ],
      astuce: "Côté endroit tu vois des petits V ✌️, côté envers des petites vagues. Perdue ? Si les V sont face à toi, tu tricotes à l'endroit.",
      schemas: [],
      video: null,
    },
    {
      id: "aug-droite",
      titre: "Augmentation intercalaire droite",
      texte: "Ajouter une maille qui penche vers la droite, sans faire de trou.",
      consignes: [
        "Tricote jusqu'à l'endroit où tu veux ajouter une maille.",
        "Repère le fil horizontal tendu entre tes deux aiguilles.",
        "Avec l'aiguille gauche, soulève ce fil par l'arrière (de derrière vers devant).",
        "Tricote-le à l'endroit, normalement, par le brin de devant : tu as une maille en plus !",
      ],
      astuce: "Le brin soulevé se torsade en le tricotant : c'est normal, c'est justement ce qui évite le trou.",
      schemas: ["images/aug-droite-m1r.webp"],
      video: "https://www.youtube.com/watch?v=gFoXE7LcDQk",
    },
    {
      id: "aug-gauche",
      titre: "Augmentation intercalaire gauche",
      texte: "Pareil, mais elle penche vers la gauche. Les deux vont souvent par paire.",
      consignes: [
        "Tricote jusqu'à l'endroit où tu veux ajouter une maille.",
        "Repère le fil horizontal tendu entre tes deux aiguilles.",
        "Avec l'aiguille gauche, soulève ce fil par l'avant (de devant vers derrière).",
        "Tricote-le à l'endroit par le brin arrière : pique derrière l'aiguille gauche.",
      ],
      astuce: "Le truc pour ne pas confondre : droite = on soulève par derrière et on tricote normal ; gauche = on soulève par devant et on tricote par derrière.",
      schemas: ["images/aug-gauche-m1l.webp"],
      video: "https://www.youtube.com/watch?v=3JFTEbe2Nx8",
    },
    {
      id: "dim-gauche",
      titre: "Diminution à gauche (SSK)",
      texte: "Glisser, glisser, tricoter : la diminution qui penche vers la gauche.",
      consignes: [
        "Glisse une maille sur l'aiguille droite comme si tu allais la tricoter à l'endroit, mais sans la tricoter.",
        "Glisse la maille suivante de la même façon.",
        "Repique l'aiguille gauche dans ces 2 mailles, par devant.",
        "Tricote-les ensemble à l'endroit : 2 mailles deviennent 1.",
      ],
      astuce: "La vidéo est en anglais, mais les gestes parlent d'eux-mêmes. SSK = slip, slip, knit (glisser, glisser, tricoter).",
      schemas: [],
      video: "https://www.youtube.com/watch?v=_zjV9QOGW-M",
    },
    {
      id: "dim-droite",
      titre: "Diminution à droite (2 mailles ensemble)",
      texte: "Tricoter 2 mailles ensemble pour en enlever une. Elle penche vers la droite.",
      consignes: [
        "Pique l'aiguille droite dans 2 mailles à la fois, comme pour une maille endroit.",
        "Tricote-les ensemble, comme si c'était une seule maille.",
        "Il te reste 1 maille au lieu de 2 !",
      ],
      astuce: "Dans le bonnet, on fait un SSK d'un côté du marqueur et un « 2 ensemble » de l'autre : les diminutions sont symétriques.",
      schemas: [],
      video: "https://www.youtube.com/watch?v=H6vSFWi1Apw",
    },
    {
      id: "rabattre",
      titre: "Rabattre les mailles",
      texte: "Fermer ton ouvrage proprement pour que rien ne se détricote.",
      consignes: [
        "Tricote 2 mailles.",
        "Avec l'aiguille gauche, attrape la première maille tricotée (celle de droite), fais-la passer par-dessus la deuxième et hors de l'aiguille.",
        "Il ne reste qu'une maille sur l'aiguille droite : tricote la suivante et recommence.",
        "À la fin, coupe le fil en laissant 15 cm, passe-le dans la dernière maille et serre.",
      ],
      astuce: "Rabats souplement, sinon le bord va tirer.",
      schemas: [],
      video: "https://www.youtube.com/watch?v=NvTl9Z9tOqQ",
    },
  ],

  // Page "Abréviations" : [abréviation, nom en français, nom en anglais]
  abreviations: [
    ["CO", "Monter les mailles", "Cast on"],
    ["BO", "Rabattre les mailles", "Bind off / Cast off"],
    ["st(s)", "Maille(s) (m.)", "Stitch(es)"],
    ["k", "Maille endroit (end.)", "Knit"],
    ["p", "Maille envers (env.)", "Purl"],
    ["row", "Rang (rg)", "Row"],
    ["rnd", "Tour", "Round"],
    ["BOR", "Début du tour", "Beginning of round"],
    ["RS", "Endroit du travail", "Right side"],
    ["WS", "Envers du travail", "Wrong side"],
    ["pm", "Placer un marqueur", "Place marker"],
    ["sm", "Glisser le marqueur", "Slip marker"],
    ["sl", "Glisser une maille", "Slip"],
    ["inc", "Augmentation (aug.)", "Increase"],
    ["dec", "Diminution (dim.)", "Decrease"],
    ["M1R", "Augmentation intercalaire droite", "Make 1 right"],
    ["M1L", "Augmentation intercalaire gauche", "Make 1 left"],
    ["k2tog", "2 mailles ensemble à l'endroit (penche à droite)", "Knit 2 together"],
    ["ssk", "Glisser, glisser, tricoter ensemble (penche à gauche)", "Slip, slip, knit"],
    ["p2tog", "2 mailles ensemble à l'envers", "Purl 2 together"],
    ["ssp", "Glisser, glisser, tricoter ensemble à l'envers", "Slip, slip, purl"],
    ["yo", "Jeté", "Yarn over"],
    ["tbl", "Par le brin arrière", "Through back loop"],
    ["rep", "Répéter", "Repeat"],
    ["MC / CC", "Couleur principale / couleur contrastante", "Main color / Contrast color"],
    ["DPN", "Aiguilles double pointe", "Double-pointed needles"],
  ],

  boss: {
    titre: "Le double tricot",
    texte:
      "Ton mini projet : un carré en pixels de 10 × 10 avec un cœur dessus, " +
      "tricoté en double avec deux couleurs. Le motif apparaît des deux côtés, en inversé. " +
      "C'est LA technique du bonnet, alors si tu passes ce boss, tu es prête.",
    video: "",
  },
};