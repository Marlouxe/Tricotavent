/* =========================================================
   👉 C'EST ICI QUE TU MODIFIES LE CONTENU DU SITE
   ---------------------------------------------------------
   - Pour ajouter une vidéo : colle le lien YouTube (non répertorié)
     entre les guillemets de "video".
     Ex : video: "https://youtu.be/AbCdEfGhIjK"
   - Tant qu'une vidéo est vide (""), le site affiche "vidéo bientôt dispo".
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
      video: "",
    },
    {
      id: "endroit",
      titre: "La maille endroit",
      texte: "LE point star. Une fois que tu l'as dans les doigts, tu peux déjà faire une écharpe.",
      video: "",
    },
    {
      id: "envers",
      titre: "La maille envers",
      texte: "La petite sœur de la maille endroit. Ensemble, elles font à peu près tout.",
      video: "",
    },
    {
      id: "aug-droite",
      titre: "Augmentation intercalaire droite",
      texte: "Ajouter une maille qui penche vers la droite, sans faire de trou.",
      video: "",
    },
    {
      id: "aug-gauche",
      titre: "Augmentation intercalaire gauche",
      texte: "Pareil, mais elle penche vers la gauche. Les deux vont souvent par paire.",
      video: "",
    },
    {
      id: "dim-droite",
      titre: "Diminution à droite (2 mailles ensemble)",
      texte: "Tricoter 2 mailles ensemble pour en enlever une. Elle penche vers la droite.",
      video: "",
    },
    {
      id: "dim-gauche",
      titre: "Diminution à gauche (SSK)",
      texte: "Glisser, glisser, tricoter : la diminution qui penche vers la gauche.",
      video: "",
    },
    {
      id: "rabattre",
      titre: "Rabattre les mailles",
      texte: "Fermer ton ouvrage proprement pour que rien ne se détricote.",
      video: "",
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