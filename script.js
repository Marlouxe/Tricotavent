/* =========================================================
   Logique du site. Le contenu se modifie dans config.js.
   ========================================================= */

const $ = (sel) => document.querySelector(sel);
const BASE = CONFIG.firebaseUrl.replace(/\/+$/, "") + "/progression";

/* =========================================================
   1. PROGRESSION PARTAGÉE (Firebase, en direct)
   ---------------------------------------------------------
   etat = { maia: { bases: {...}, boss: bool, maj: nombre }, lou: {...} }
   Une copie est gardée dans le navigateur au cas où internet coupe.
   ========================================================= */

let etat = {};
let enDirect = false;
let premierChargementFait = false;

const vide = () => ({ bases: {}, boss: false, maj: 0 });
const prog = (id) => ({ ...vide(), ...(etat[id] || {}), bases: { ...(etat[id]?.bases || {}) } });

// copie locale (secours hors ligne)
function sauverCopieLocale() {
  try { localStorage.setItem("tricot:v2:copie", JSON.stringify(etat)); } catch {}
}
function lireCopieLocale() {
  try { return JSON.parse(localStorage.getItem("tricot:v2:copie")) || {}; } catch { return {}; }
}
// changements pas encore envoyés (si internet a coupé)
function enAttente() {
  try { return JSON.parse(localStorage.getItem("tricot:v2:attente")) || {}; } catch { return {}; }
}
function marquerAttente(id, valeur) {
  const a = enAttente();
  if (valeur) a[id] = true; else delete a[id];
  try { localStorage.setItem("tricot:v2:attente", JSON.stringify(a)); } catch {}
}

// petits réglages propres à cet appareil (message déjà vu, fête déjà faite)
function ui(id) {
  try { return JSON.parse(localStorage.getItem(`tricot:v2:ui:${id}`)) || {}; } catch { return {}; }
}
function setUi(id, cle, valeur) {
  const u = ui(id); u[cle] = valeur;
  try { localStorage.setItem(`tricot:v2:ui:${id}`, JSON.stringify(u)); } catch {}
}

// Envoi d'une modification vers Firebase
async function envoyer(id, modifs) {
  try {
    const r = await fetch(`${BASE}/${id}.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...modifs, maj: Date.now() }),
    });
    if (!r.ok) throw new Error(r.status);
    marquerAttente(id, false);
  } catch {
    marquerAttente(id, true);
    statut(false);
  }
}
// Renvoie tout l'état d'une copine (après une coupure)
async function renvoyerTout(id) {
  const p = prog(id);
  await envoyer(id, { bases: p.bases, boss: p.boss });
}

// Applique un événement "put"/"patch" reçu de Firebase
function appliquer(chemin, donnees, fusion) {
  const morceaux = chemin.split("/").filter(Boolean);
  if (morceaux.length === 0) {
    if (fusion) Object.assign(etat, donnees || {});
    else etat = donnees || {};
    return;
  }
  let o = etat;
  for (let i = 0; i < morceaux.length - 1; i++) {
    if (typeof o[morceaux[i]] !== "object" || o[morceaux[i]] === null) o[morceaux[i]] = {};
    o = o[morceaux[i]];
  }
  const der = morceaux[morceaux.length - 1];
  if (fusion) {
    if (typeof o[der] !== "object" || o[der] === null) o[der] = {};
    for (const [k, v] of Object.entries(donnees || {})) setChemin(o[der], k, v);
  } else if (donnees === null) {
    delete o[der];
  } else {
    o[der] = donnees;
  }
}
function setChemin(obj, chemin, v) {
  const m = chemin.split("/").filter(Boolean);
  let o = obj;
  for (let i = 0; i < m.length - 1; i++) {
    if (typeof o[m[i]] !== "object" || o[m[i]] === null) o[m[i]] = {};
    o = o[m[i]];
  }
  if (v === null) delete o[m[m.length - 1]]; else o[m[m.length - 1]] = v;
}

function ecouter() {
  const source = new EventSource(`${BASE}.json`);

  const surMessage = (fusion) => (e) => {
    const { path, data } = JSON.parse(e.data);
    const avant = JSON.parse(JSON.stringify(etat));
    appliquer(path, data, fusion);
    sauverCopieLocale();
    statut(true);

    if (!premierChargementFait) {
      premierChargementFait = true;
      // Des cases cochées pendant une coupure d'internet ? On les envoie maintenant.
      const attente = enAttente();
      CONFIG.copines.forEach((c) => {
        if (attente[c.id]) {
          const local = lireCopieLocale()[c.id];
          if (local) { etat[c.id] = local; renvoyerTout(c.id); }
        }
      });
    } else {
      annoncerNouveautes(avant, etat);
    }
    rafraichir();
  };

  source.addEventListener("put", surMessage(false));
  source.addEventListener("patch", surMessage(true));
  source.onerror = () => statut(false);
  source.onopen = () => statut(true);
}

/* ---------- Calculs ---------- */
const nbBasesFaites = (p) => CONFIG.bases.filter((b) => p.bases[b.id]).length;
const toutesBasesFaites = (p) => nbBasesFaites(p) === CONFIG.bases.length;
const niveau = (p) => (p.boss && toutesBasesFaites(p) ? 1 : 0);
const score = (p) => nbBasesFaites(p) + (niveau(p) ? 1 : 0);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const copine = (id) => CONFIG.copines.find((c) => c.id === id);
const autre = (id) => CONFIG.copines.find((c) => c.id !== id);

/* ---------- Compet ---------- */
function phraseCompet() {
  const [a, b] = CONFIG.copines;
  const sa = score(prog(a.id)), sb = score(prog(b.id));
  if (sa === 0 && sb === 0) return "Personne n'a encore commencé… qui sera la première ? 👀";
  if (sa === sb) return "Égalité parfaite 🤝 ça se joue à une maille !";
  const [devant, diff] = sa > sb ? [a, sa - sb] : [b, sb - sa];
  return `🏁 ${devant.nom} mène avec ${pluriel(diff, "étape")} d'avance !`;
}
function phraseRivale(moiId) {
  const elle = autre(moiId);
  const moi = score(prog(moiId)), lui = score(prog(elle.id));
  if (moi === 0 && lui === 0) return `Vous partez à égalité. Que la meilleure gagne 😏`;
  if (moi === lui) return `Vous êtes à égalité 🤝`;
  if (moi > lui) return `Tu as ${pluriel(moi - lui, "étape")} d'avance sur ${elle.nom} 😎`;
  return `${elle.nom} a ${pluriel(lui - moi, "étape")} d'avance… allez, on s'y remet ! 🧶`;
}

function annoncerNouveautes(avant, apres) {
  CONFIG.copines.forEach((c) => {
    if (copineActive && c.id === copineActive.id) return; // pas de notif pour soi-même
    const a = { ...vide(), ...(avant[c.id] || {}) }, n = { ...vide(), ...(apres[c.id] || {}) };
    const nouvelles = CONFIG.bases.filter((b) => n.bases?.[b.id] && !a.bases?.[b.id]);
    if (nouvelles.length === 1) toast(`${c.emoji} ${c.nom} vient de valider « ${nouvelles[0].titre} » !`);
    else if (nouvelles.length > 1) toast(`${c.emoji} ${c.nom} vient de valider ${nouvelles.length} étapes d'un coup !`);
    const avantComplet = { ...vide(), ...a, bases: a.bases || {} };
    const apresComplet = { ...vide(), ...n, bases: n.bases || {} };
    if (!toutesBasesFaites(avantComplet) && toutesBasesFaites(apresComplet)) toast(`🔓 ${c.nom} a débloqué le méga boss !`);
    if (!niveau(avantComplet) && niveau(apresComplet)) toast(`👑 ${c.nom} passe au niveau 1 !`);
  });
}

function toast(texte) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = texte;
  $("#toasts").appendChild(t);
  setTimeout(() => t.classList.add("part"), 4500);
  setTimeout(() => t.remove(), 5000);
}

function statut(ok) {
  enDirect = ok;
  const s = $("#statut");
  s.textContent = ok ? "● en direct" : "● hors ligne : sauvegardé sur cet appareil";
  s.classList.toggle("ko", !ok);
}

/* =========================================================
   2. AFFICHAGE
   ========================================================= */

function afficher(idEcran) {
  document.querySelectorAll(".ecran").forEach((e) => e.classList.toggle("actif", e.id === idEcran));
  window.scrollTo({ top: 0 });
}
const ecranActif = () => document.querySelector(".ecran.actif")?.id;

function rafraichir() {
  if (ecranActif() === "choix") dessinerChoix();
  if (ecranActif() === "perso" && copineActive) synchroniserPerso();
}

/* ---------- Explosion d'étoiles ---------- */
function exploser(x, y, { nombre = 60, emojis = ["⭐", "🌟", "✨", "⭐"], force = 1 } = {}) {
  const calque = $("#etoiles");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduit) nombre = Math.min(nombre, 12);

  for (let i = 0; i < nombre; i++) {
    const s = document.createElement("span");
    s.className = "etoile";
    s.textContent = emojis[i % emojis.length];
    s.style.fontSize = `${16 + Math.random() * 30}px`;
    calque.appendChild(s);

    const angle = Math.random() * Math.PI * 2;
    const distance = (120 + Math.random() * 380) * force;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const tour = (Math.random() - 0.5) * 720;
    const duree = 900 + Math.random() * 900;

    const anim = s.animate(
      [
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.2) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x + dx * 0.8}px, ${y + dy * 0.8}px) translate(-50%, -50%) scale(1) rotate(${tour * 0.7}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${x + dx}px, ${y + dy + 140}px) translate(-50%, -50%) scale(0.6) rotate(${tour}deg)`, opacity: 0 },
      ],
      { duration: duree, easing: "cubic-bezier(.15,.7,.35,1)", fill: "forwards" }
    );
    anim.onfinish = () => s.remove();
  }
}
function centreDe(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

/* ---------- Vidéos YouTube (non répertoriées) ---------- */
function idYoutube(lien) {
  if (!lien) return null;
  lien = lien.trim();
  if (/^[\w-]{11}$/.test(lien)) return lien;
  const m = lien.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : null;
}
function remplirVideo(conteneur, lien, titre) {
  if (conteneur.dataset.pret) return;
  conteneur.dataset.pret = "1";
  const id = idYoutube(lien);
  if (!id) {
    conteneur.innerHTML = `<div class="bientot">🎬<br>Vidéo bientôt dispo…</div>`;
    return;
  }
  const f = document.createElement("iframe");
  f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  f.title = titre;
  f.loading = "lazy";
  f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  conteneur.appendChild(f);

  // lien de secours si la vidéo ne veut pas s'afficher
  const secours = document.createElement("a");
  secours.className = "lien-youtube";
  secours.href = `https://www.youtube.com/watch?v=${id}`;
  secours.target = "_blank";
  secours.rel = "noopener";
  secours.textContent = "▶ ouvrir la vidéo sur YouTube";
  conteneur.after(secours);
}

/* ---------- Consignes, astuce et schémas d'une étape ---------- */
function remplirDetail(detail, etape) {
  const intro = document.createElement("p");
  intro.className = "etape-intro";
  intro.textContent = etape.texte;
  detail.appendChild(intro);

  if (etape.consignes?.length) {
    const titre = document.createElement("p");
    titre.className = "etape-sous-titre";
    titre.textContent = "📝 Comment on fait";
    const ol = document.createElement("ol");
    ol.className = "consignes";
    etape.consignes.forEach((c) => {
      const li = document.createElement("li");
      li.textContent = c;
      ol.appendChild(li);
    });
    detail.append(titre, ol);
  }

  if (etape.astuce) {
    const a = document.createElement("p");
    a.className = "astuce";
    a.textContent = `💡 ${etape.astuce}`;
    detail.appendChild(a);
  }

  if (etape.schemas?.length) {
    const zone = document.createElement("div");
    zone.className = "schemas";
    etape.schemas.forEach((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = `Schéma ${i + 1} : ${etape.titre}`;
      img.loading = "lazy";
      zone.appendChild(img);
    });
    detail.appendChild(zone);
  }

  if (etape.video !== null) {
    const titre = document.createElement("p");
    titre.className = "etape-sous-titre";
    titre.textContent = "🎬 En vidéo";
    const v = document.createElement("div");
    v.className = "video";
    detail.append(titre, v);
    remplirVideo(v, etape.video, etape.titre);
  }
}

/* ---------- Écran de choix ---------- */
function dessinerChoix() {
  const duo = $("#duo");
  duo.innerHTML = "";
  const scores = CONFIG.copines.map((c) => score(prog(c.id)));
  const max = Math.max(...scores);
  CONFIG.copines.forEach((c, i) => {
    const p = prog(c.id);
    const pct = Math.round((nbBasesFaites(p) / CONFIG.bases.length) * 100);
    const niv = niveau(p);
    const enTete = max > 0 && scores[i] === max && scores[0] !== scores[1];
    const b = document.createElement("button");
    b.className = "copine" + (enTete ? " en-tete" : "");
    b.innerHTML = `
      ${enTete ? '<span class="couronne" aria-label="en tête">👑</span>' : ""}
      <span class="avatar">${c.emoji}</span>
      <span class="prenom">${c.nom}</span>
      <span class="badge-niveau ${niv ? "niv1" : ""}">Niveau ${niv}</span>
      <span class="mini-barre"><span style="width:${pct}%"></span></span>
      <span class="discret">${nbBasesFaites(p)} / ${CONFIG.bases.length} bases${niv ? " · boss vaincu 👑" : ""}</span>`;
    b.addEventListener("click", () => ouvrirCopine(c.id));
    duo.appendChild(b);
  });
  $("#compet").textContent = phraseCompet();
}

/* ---------- Page perso ---------- */
let copineActive = null;

function ouvrirCopine(id) {
  copineActive = copine(id);
  $("#menu-qui").textContent = `${copineActive.emoji} ${copineActive.nom}`;
  changerVue("progression");
  dessinerPerso();
  afficher("perso");
  if (!ui(id).infoVue) montrerModale();
}

function montrerModale() {
  if (copineActive) $("#modale-nom").textContent = copineActive.nom;
  $("#modale").hidden = false;
  $("#modale-ok").focus();
}
function fermerModale() {
  $("#modale").hidden = true;
  if (copineActive) setUi(copineActive.id, "infoVue", true);
}

function dessinerPerso() {
  const c = copineActive;
  const p = prog(c.id);
  $("#perso-nom").textContent = `Coucou ${c.nom} ${c.emoji}`;

  const liste = $("#checklist");
  liste.innerHTML = "";
  CONFIG.bases.forEach((etape) => {
    const li = document.createElement("li");
    li.className = "etape" + (p.bases[etape.id] ? " faite" : "");
    li.dataset.id = etape.id;
    const idCase = `case-${etape.id}`;
    li.innerHTML = `
      <div class="etape-ligne">
        <input type="checkbox" id="${idCase}" ${p.bases[etape.id] ? "checked" : ""} />
        <button class="etape-titre" aria-expanded="false"></button>
        <button class="ouvrir-video" aria-expanded="false">▶ voir</button>
      </div>
      <div class="etape-detail" hidden></div>`;
    li.querySelector(".etape-titre").textContent = etape.titre;
    li.querySelector("input").setAttribute("aria-label", `J'ai fini : ${etape.titre}`);

    // Cliquer sur le titre OU sur "voir" ouvre/ferme les consignes (ça ne coche rien)
    const bouton = li.querySelector(".ouvrir-video");
    const titreBouton = li.querySelector(".etape-titre");
    const detail = li.querySelector(".etape-detail");
    const basculer = () => {
      const ouvert = detail.hidden;
      if (ouvert && !detail.childElementCount) remplirDetail(detail, etape);
      detail.hidden = !ouvert;
      bouton.setAttribute("aria-expanded", String(ouvert));
      titreBouton.setAttribute("aria-expanded", String(ouvert));
      bouton.textContent = ouvert ? "▲ fermer" : "▶ voir";
    };
    bouton.addEventListener("click", basculer);
    titreBouton.addEventListener("click", basculer);

    li.querySelector("input").addEventListener("change", (e) => cocherBase(etape.id, e.target));
    liste.appendChild(li);
  });

  $("#boss-titre").textContent = CONFIG.boss.titre;
  $("#boss-texte").textContent = CONFIG.boss.texte;
  const bv = $("#boss-video");
  bv.innerHTML = "";
  delete bv.dataset.pret;
  dessinerCarre();

  synchroniserPerso();
}

function cocherBase(etapeId, caseACocher) {
  const c = copineActive;
  const avant = prog(c.id);
  const fait = caseACocher.checked;

  etat[c.id] = { ...avant, bases: { ...avant.bases, [etapeId]: fait }, maj: Date.now() };
  sauverCopieLocale();
  envoyer(c.id, { [`bases/${etapeId}`]: fait });

  if (fait) {
    const [x, y] = centreDe(caseACocher);
    exploser(x, y, { nombre: 14, force: 0.35, emojis: ["✨", "💗", "⭐"] });
  }
  synchroniserPerso();

  if (!toutesBasesFaites(avant) && toutesBasesFaites(prog(c.id))) {
    setTimeout(() => {
      const boss = $("#boss");
      boss.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => {
        const [bx, by] = centreDe(boss);
        exploser(bx, by, { nombre: 50, emojis: ["⭐", "👑", "✨"] });
      }, 450);
    }, 300);
  }
}

// Met la page perso à jour sans la redessiner (les vidéos ouvertes restent ouvertes)
function synchroniserPerso() {
  const c = copineActive;
  const p = prog(c.id);

  document.querySelectorAll("#checklist .etape").forEach((li) => {
    const fait = !!p.bases[li.dataset.id];
    li.classList.toggle("faite", fait);
    li.querySelector("input").checked = fait;
  });

  const faites = nbBasesFaites(p);
  const total = CONFIG.bases.length;
  $("#compteur").textContent = `${faites} / ${total}`;
  $("#barre-remplissage").style.width = `${(faites / total) * 100}%`;

  const debloque = toutesBasesFaites(p);
  $("#boss").classList.toggle("verrouille", !debloque);
  $("#boss-cadenas").hidden = debloque;
  $("#boss-contenu").hidden = !debloque;
  $("#boss-check").checked = !!p.boss;
  if (debloque) remplirVideo($("#boss-video"), CONFIG.boss.video, CONFIG.boss.titre);

  const niv = niveau(p);
  const badge = $("#perso-niveau");
  badge.textContent = niv ? "Niveau 1 ✨" : "Niveau 0 · apprentie";
  badge.classList.toggle("niv1", !!niv);
  $("#niveau1").hidden = !niv;
  $("#niv1-nom").textContent = c.nom;

  // la rivale 👀
  const elle = autre(c.id);
  const pe = prog(elle.id);
  const pctElle = Math.round((nbBasesFaites(pe) / total) * 100);
  $("#rivale").innerHTML = `
    <span class="rivale-qui">👀 Pendant ce temps, ${elle.emoji} <strong></strong></span>
    <span class="rivale-barre"><span style="width:${pctElle}%"></span></span>
    <span class="rivale-chiffres">${nbBasesFaites(pe)} / ${total}${niveau(pe) ? " · niveau 1 👑" : ""}</span>
    <span class="rivale-phrase"></span>`;
  $("#rivale strong").textContent = elle.nom;
  $("#rivale .rivale-phrase").textContent = phraseRivale(c.id);
}

/* ---------- Menu de gauche : changer de vue ---------- */
function changerVue(nom) {
  document.querySelectorAll(".menu-item[data-vue]").forEach((b) => {
    const actif = b.dataset.vue === nom;
    b.classList.toggle("actif", actif);
    if (actif) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  document.querySelectorAll(".vue").forEach((v) => (v.hidden = v.id !== `vue-${nom}`));
  if (nom === "abreviations") dessinerAbreviations();
  if (nom === "points") dessinerPoints();
  window.scrollTo({ top: 0 });
}

/* ---------- Page abécédaire des points ---------- */
function dessinerPoints() {
  const liste = $("#liste-points");
  if (liste.childElementCount) return; // déjà dessiné
  const sommaire = $("#sommaire-points");

  // "cle" = le mot qui sert à ranger le point (ex : "Mousse" pour "Point mousse")
  const cle = (pt) => pt.cle || pt.nom;
  const points = [...(CONFIG.points || [])].sort((a, b) => cle(a).localeCompare(cle(b), "fr"));
  let lettreAvant = "";

  points.forEach((pt, i) => {
    const ancre = `point-${i}`;
    const lettre = sansAccents(cle(pt))[0].toUpperCase();

    // sommaire : une pastille par point
    const lien = document.createElement("a");
    lien.href = `#${ancre}`;
    lien.textContent = pt.nom;
    lien.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById(ancre).scrollIntoView({ behavior: "smooth", block: "start" });
    });
    sommaire.appendChild(lien);

    const carte = document.createElement("article");
    carte.className = "bloc carte-point";
    carte.id = ancre;

    // grosse lettre seulement pour le premier point de chaque lettre
    const badge = document.createElement("span");
    badge.className = "lettre" + (lettre === lettreAvant ? " meme" : "");
    badge.textContent = lettre;
    lettreAvant = lettre;

    const entete = document.createElement("div");
    entete.className = "point-entete";
    const titres = document.createElement("div");
    const h = document.createElement("h3");
    h.textContent = pt.nom;
    const en = document.createElement("p");
    en.className = "point-anglais";
    en.textContent = `EN · ${pt.anglais}`;
    titres.append(h, en);
    entete.append(badge, titres);

    const corps = document.createElement("div");
    corps.className = "point-corps";

    const texte = document.createElement("div");
    const resume = document.createElement("p");
    resume.className = "point-resume";
    resume.textContent = pt.resume;
    texte.appendChild(resume);

    const bloc = (titre, lignes) => {
      if (!lignes?.length) return;
      const t = document.createElement("p");
      t.className = "etape-sous-titre";
      t.textContent = titre;
      const ol = document.createElement("ol");
      ol.className = "consignes";
      lignes.forEach((l) => {
        const li = document.createElement("li");
        li.textContent = l;
        ol.appendChild(li);
      });
      texte.append(t, ol);
    };
    bloc("📝 Comment on fait", pt.technique);
    bloc("↔️ En rangs (aller-retour)", pt.enRangs);
    bloc("🔄 En rond (aiguille circulaire)", pt.enRond);

    if (pt.usage) {
      const u = document.createElement("p");
      u.className = "point-usage";
      u.textContent = `🎯 Idéal pour : ${pt.usage}`;
      texte.appendChild(u);
    }
    if (pt.astuce) {
      const a = document.createElement("p");
      a.className = "astuce";
      a.textContent = `💡 ${pt.astuce}`;
      texte.appendChild(a);
    }

    corps.appendChild(texte);
    if (pt.motif?.length) corps.appendChild(dessinerMotif(pt.motif, pt.nom));

    carte.append(entete, corps);
    liste.appendChild(carte);
  });
}

// mini-diagramme : "v" = maille endroit, "-" = maille envers, "c" = maille endroit 2e couleur
function dessinerMotif(lignes, nom) {
  const fig = document.createElement("figure");
  fig.className = "motif";
  const grille = document.createElement("div");
  grille.className = "motif-grille";
  grille.style.gridTemplateColumns = `repeat(${lignes[0].length}, 1fr)`;
  grille.setAttribute("role", "img");
  grille.setAttribute("aria-label", `Aperçu du ${nom}`);
  lignes.forEach((ligne) =>
    [...ligne].forEach((c) => {
      const m = document.createElement("span");
      m.className = "maille " + (c === "-" ? "b" : c === "c" ? "c" : "v");
      m.textContent = c === "-" ? "–" : "V";
      grille.appendChild(m);
    })
  );
  const leg = document.createElement("figcaption");
  leg.textContent = "vu côté endroit";
  fig.append(grille, leg);
  return fig;
}

/* ---------- Page abréviations ---------- */
const sansAccents = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function dessinerAbreviations() {
  const filtre = sansAccents($("#recherche-abrev").value.trim());
  const corps = $("#liste-abrev");
  corps.innerHTML = "";
  let n = 0;
  CONFIG.abreviations.forEach(([abrev, fr, en]) => {
    if (filtre && !sansAccents(`${abrev} ${fr} ${en}`).includes(filtre)) return;
    const tr = document.createElement("tr");
    [abrev, fr, en].forEach((texte, i) => {
      const td = document.createElement("td");
      td.textContent = texte;
      td.dataset.label = ["Abréviation", "En français", "En anglais"][i];
      tr.appendChild(td);
    });
    corps.appendChild(tr);
    n++;
  });
  $("#abrev-vide").hidden = n > 0;
}

/* carré 10x10 avec un cœur (1 = cœur) */
const MOTIF_COEUR = [
  "0000000000",
  "0111001110",
  "1111111111",
  "1111111111",
  "1111111111",
  "0111111110",
  "0011111100",
  "0001111000",
  "0000110000",
  "0000000000",
];
function dessinerCarre() {
  const carre = $("#carre");
  if (carre.children.length) return;
  MOTIF_COEUR.join("").split("").forEach((v) => {
    const px = document.createElement("span");
    px.className = "pixel" + (v === "1" ? " coeur" : "");
    carre.appendChild(px);
  });
}

/* =========================================================
   3. BRANCHEMENTS
   ========================================================= */
$("#go-dingo").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  const [x, y] = centreDe(btn);
  btn.classList.add("boum");
  setTimeout(() => exploser(x, y, { nombre: 80 }), 180);
  setTimeout(() => {
    // Déjà lu le petit mot sur cet appareil ? On va direct au choix.
    if (introDejaVue()) {
      dessinerChoix();
      afficher("choix");
    } else {
      afficher("intro");
    }
  }, 1100);
});

function introDejaVue() {
  try { return localStorage.getItem("tricot:v2:introVue") === "1"; } catch { return false; }
}

$("#vers-choix").addEventListener("click", () => {
  try { localStorage.setItem("tricot:v2:introVue", "1"); } catch {}
  dessinerChoix();
  afficher("choix");
});

$("#relire-intro").addEventListener("click", () => afficher("intro"));

$("#retour").addEventListener("click", () => {
  copineActive = null;
  dessinerChoix();
  afficher("choix");
});

document.querySelectorAll(".menu-item[data-vue]").forEach((b) =>
  b.addEventListener("click", () => changerVue(b.dataset.vue))
);
$("#recherche-abrev").addEventListener("input", dessinerAbreviations);

$("#revoir-info").addEventListener("click", montrerModale);
$("#modale-ok").addEventListener("click", fermerModale);
$("#modale").addEventListener("click", (e) => { if (e.target.id === "modale") fermerModale(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#modale").hidden) fermerModale(); });

$("#retourner").addEventListener("click", () => {
  const carre = $("#carre");
  carre.classList.toggle("flip");
  $("#cote").textContent = carre.classList.contains("flip") ? "côté envers (couleurs inversées)" : "côté endroit";
});

$("#boss-check").addEventListener("change", (e) => {
  const c = copineActive;
  const fait = e.target.checked;
  etat[c.id] = { ...prog(c.id), boss: fait, maj: Date.now() };
  sauverCopieLocale();
  envoyer(c.id, { boss: fait });
  synchroniserPerso();

  if (fait) {
    const premiereFois = !ui(c.id).niveauFete;
    if (premiereFois) setUi(c.id, "niveauFete", true);
    setTimeout(() => {
      const carte = $("#niveau1");
      carte.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => {
        const [x, y] = centreDe(carte);
        exploser(x, y, { nombre: premiereFois ? 110 : 40, emojis: ["⭐", "🧶", "💗", "✨", "🌟"], force: 1.3 });
      }, 450);
    }, 200);
  }
});

/* ---------- Démarrage ---------- */
etat = lireCopieLocale();   // on affiche tout de suite la dernière copie connue…
statut(false);
ecouter();                  // …puis Firebase prend le relais en direct