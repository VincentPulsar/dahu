'use strict';
// Moteur du jeu : affichage, marche, roue d'actions, dialogues, inventaire, sauvegarde.
// L'histoire et les blagues sont dans chambre.js, couloir.js et histoire.js.
const L = 320, HS = 213, H = 240;           // largeur, hauteur de la scène, hauteur totale
const CLE = 'jour-du-dahu-2-', PLACES = 3;     // trois parties sauvegardées
const attendre = ms => new Promise(r => setTimeout(r, jeu.passe ? 0 : ms));
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const DEJA = {};      // jamais deux fois de suite la même réplique
const hasard = t => { const k = String(t[0]), l = t.length > 1 ? t.filter(x => x !== DEJA[k]) : t; return DEJA[k] = l[Math.floor(Math.random() * l.length)]; };

const ecran = document.getElementById('ecran'), E = ecran.getContext('2d');
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cScene = toile(L, HS), S = cScene.getContext('2d');
const cUI = toile(L, H), U = cUI.getContext('2d');
let echelle = 3;

const IMAGES = [...Object.keys(APPUIS), 'chambre-albane', 'couloir-escalier', 'vue-titre', 'lampe1', 'lampe2', 'lit-endormie', 'bras', 'sans-reveil', 'sans-cocotte', 'sans-skate',
  'bille', 'bille-petite', 'raclette', 'seche', 'canard', 'plan', 'cadenas-grand', 'cintre', 'pile', 'pile-petite', 'reveil', 'reveil-grand', 'cocotte', 
  'palier', 'tabouret', 'tabouret-sol', 'tabouret-loin', 'rouage', 'biscuit', 'lettre',
  'bain', 'savon', 'savon-lavabo', 'bain-radiateur', 'couloir-canard', 'couloir-seche', 'couloir-fromage', 'couloir-cadenas', 'couloir-disjoncteur-haut', 'couloir-disjoncteur-bas', 'salon-biscuit', 'papa-echarpe', 'papa-rideau', 'papa-revue', 'papa-cle', 'jeux-mot', 'pre-chaussettes', 'pre-tapis', 'serviette', 'serviettemouillee', 'serviette-boule', 'serviette-mur', 'serviette-tete', 'serviette-vole', 'serviette-tas', 'boitier-laine', 'antenne', 'rita-fenetre',
  'salon', 'sans-louche', 'sans-poele', 'poele', 'louche', 'miettes', 'miettes-sol', 'ballon', 'ballon-plafond', 'ballonelec', 'boitier', 'telecommande',
  'mouton', 'mouton-mange', 'mouton-bele', 'mouton-court', 'mouton-ballon', 'rita', 'rita-crache', 'rita-sourit', 'rita-marche', 'rita-peur', 'cacahouete-gonfle1', 'cacahouete-gonfle2',
  'jeux', 'jeux-rideau', 'jeux-store', 'papa-vue', 'sans-hublot', 'hublot', 'hublot-machine', 'chaussure', 'chaussurepropre', 'telecommande-cassee', 'dahu', 'dahu-parle', 'dahu-tombe', 'dahu-crie', 'dahu-court', 'dahu-tombe-grand', 'dahu-crie-grand',
  'papa', 'papa-tiroir', 'penchotron', 'penchotron-plan', 'levier-haut', 'levier-milieu', 'levier-bas', 'machine-levier-haut', 'machine-levier-milieu', 'machine-levier-bas', 'moustache', 'appareil', 'echarpe', 'photo', 'clesabot', 'dahu-pose', 'dahu-pose-parle', 'dahu-ebloui', 'dahu-ebloui-tombe', 'dahu-ebloui-crie', 'dahu-toupie', 'dahu-chic-tombe', 'dahu-chic-crie',
  'terrasse', 'pre', 'machine', 'tao', 'tao-parle', 'tao-court', 'tao-amour', 'tao-coince', 'tao-couche', 'dahu-marche', 'dahu-retourne', 'dahu-roule', 'dahu-feuilles', 'dahu-feuilles-parle', 'dahu-droit',
  'bureau', 'bureau-feu', 'bureau-coussin', 'bureau-voyant', 'bureau-croquettes', 'bureau-maillet', 'bureau-oeil', 'coussin', 'maillet',
  ...['pomme', 'pelote', 'crayon', 'balle', 'voiture', 'brique', 'de', 'rouleau', 'clementine', 'toupie', 'boule', 'tasse'].map(n => 'sol-' + n),
  'rateau', 'chaussettes', 'cocottine', 'feuilles', 'gateau', 'photofin'];
const img = {};

// ------------------------------------------------------------------ état
const SALLES = {}, OBJETS = {}, PERSOS = {};
let etat = null;
const neuf = () => ({ salle: 'chambre', x: 300, y: 196, inv: [], f: {}, temps: 0 });
const jeu = {
  mode: 'chargement',      // titre, jeu, choix, code, fin
  occupe: false, camX: 0, focus: null, tilt: 0, tiltCible: 0, secousse: 0, noir: 1, noirCible: 1,
  coin: null, objetEnMain: null, parole: null, choix: null, code: null, revele: 0, souris: null, effets: [], t: 0,
  place: 0, passe: false, scene: null, nuit: 0, yeux: false, gros: null, musique: null, paupiere: 0, peur: 0, lampes: { a: 0, v: 0 },
  hero: { x: 300, y: 196, dir: 1, pose: 'face', dist: 0, cible: null, fini: null, v: 0, fige: false, repos: 0 },
};
const hero = jeu.hero;
const a = id => etat.inv.includes(id);
const drapeau = (n, v = true) => { etat.f[n] = v; };
const f = n => etat ? etat.f[n] : undefined;
// On ne sauve jamais au milieu d'une scène : quitter ramène juste avant, jamais dans un état bloqué.
function sauver() {
  if (!etat || jeu.mode !== 'jeu' || jeu.occupe || jeu.scene) return; etat.x = hero.x; etat.y = hero.y; etat.quand = Date.now();
  try { localStorage.setItem(CLE + jeu.place, JSON.stringify(etat)); } catch (e) {}
}
function charger(n) { try { const s = JSON.parse(localStorage.getItem(CLE + n)); return s && SALLES[s.salle] ? s : null; } catch (e) { return null; } }
function oublier(n) { try { localStorage.removeItem(CLE + n); } catch (e) {} }

// ------------------------------------------------------------------ géométrie
const angle = () => jeu.tilt * Math.PI / 180;
const zoom = () => Math.cos(angle()) + (L / HS) * Math.abs(Math.sin(angle()));
function sceneVersUI(x, y) {
  const c = Math.cos(angle()), s = Math.sin(angle()), k = zoom(), dx = (x - L / 2) * k, dy = (y - HS / 2) * k;
  return [L / 2 + dx * c - dy * s, HS / 2 + dx * s + dy * c];
}
function uiVersScene(x, y) {
  const c = Math.cos(angle()), s = Math.sin(angle()), k = zoom(), dx = x - L / 2, dy = y - HS / 2;
  return [L / 2 + (dx * c + dy * s) / k, HS / 2 + (-dx * s + dy * c) / k];
}
const salle = () => SALLES[etat.salle];
function borneSol(x, y) {
  const s = salle(); x = borne(x, s.solX[0], s.solX[1]);
  const [y0, y1] = s.sol(x); return [x, borne(y, y0, y1)];
}

// ------------------------------------------------------------------ objets
const val = v => typeof v === 'function' ? v() : v;
const zones = o => { const z = val(o.zone); return Array.isArray(z[0]) ? z : [z]; };
const present = o => !o.si || o.si();
function objetSous(x, y) {           // x, y dans la scène ; les derniers de la liste sont devant
  const X = x + jeu.camX, l = salle().objets;
  for (const marge of [0, 4]) for (let i = l.length - 1; i >= 0; i--) {
    const o = l[i]; if (!present(o)) continue;
    if (marge && !o.petit) continue;
    if (zones(o).some(z => X >= z[0] - marge && X < z[0] + z[2] + marge && y >= z[1] - marge && y < z[1] + z[3] + marge)) return o;
  }
  return null;
}

// ------------------------------------------------------------------ marche
const PAS = 8;                               // pixels parcourus par image de marche (cycle de 8 images)
function stopper(ok) { const r = hero.fini; hero.cible = null; hero.fini = null; hero.pose = 'face'; hero.v = 0; hero.repos = 0; if (r) r(ok); }
function allerVers(x, y) {
  if (hero.fini) stopper(false);
  [x, y] = borneSol(x, y);
  if (jeu.passe) { hero.x = x; hero.y = y; return Promise.resolve(true); }
  if (Math.hypot(x - hero.x, y - hero.y) < 2) return Promise.resolve(true);
  return new Promise(r => { hero.cible = [x, y]; hero.fini = r; });
}
function majHero(dt) {
  hero.repos += dt; if (jeu.occupe || jeu.coin) hero.repos = Math.min(hero.repos, 5);
  if (!hero.cible) return;
  const [cx, cy] = hero.cible, dx = cx - hero.x, dy = cy - hero.y, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 1) hero.dir = dx > 0 ? 1 : -1;
  if (hero.pose !== 'marche') hero.dist = PAS * 1.5;              // on démarre toujours du même pied
  hero.v = Math.min(hero.v + dt * 420, 104, 34 + d * 5);          // elle accélère, puis ralentit en arrivant
  const pas = hero.v * dt;
  if (d <= pas) { hero.x = cx; hero.y = cy; stopper(true); return; }
  hero.x += dx / d * pas; hero.y += dy / d * pas; hero.pose = 'marche';
  const av = Math.floor(hero.dist / PAS); hero.dist += pas;
  const ap = Math.floor(hero.dist / PAS); if (ap !== av && ap % 4 === 1) { Son.pas(salle().pas); VIE.pas(); }
}

// ------------------------------------------------------------------ scénario
async function lancer(fn) {
  if (jeu.occupe) return;
  jeu.occupe = true; jeu.coin = null;
  try { await fn(); } catch (e) { console.error(e); } finally { jeu.occupe = false; jeu.main = null; jeu.focus = null; jeu.passe = false; sauver(); }
}
// Le geste d'Albane suit ce qu'elle dit. On peut l'imposer avec un troisième argument.
const GESTES = ['explique', 'hausse', 'surprise', 'pense', 'croise', 'gagne'];
function geste(t) {
  const n = t.length;
  if (/^[A-ZÉÈÀ’ !?]{5,}/.test(t) || /!\?|\?!|PENCHE|ENTIER|LOIR|LE QUOI/.test(t)) return 'surprise';
  if (/Je déteste|vexé|interdit|JAMAIS|promis|Non\./.test(t)) return 'croise';
  if (/\?$/.test(t) && n < 60) return n % 2 ? 'hausse' : 'pense';
  if (/^(Il faut|Donc|C’est bizarre|Voyons|Il me)/.test(t)) return 'pense';
  if (/(sais pas|Personne|Dommage|Tant pis|pas répondu|rien|silence)/i.test(t)) return 'hausse';
  return ['explique', 'face', 'explique', 'hausse', 'face'][n % 5];
}
function dire(qui, texte, pose) {
  if (jeu.passe) return Promise.resolve();
  const p = PERSOS[qui]; if (p.cri && jeu.t > (p.cri0 || 0)) { p.cri0 = jeu.t + 14; p.cri(texte); }      // un cri de temps en temps, pas à chaque phrase
  if (qui === 'albane' && !hero.fige && !chat()) hero.pose = pose || geste(texte);
  return new Promise(r => {
    jeu.parole = { qui, texte, lignes: Police.lignes(texte, 190), couleur: p.couleur, t0: jeu.t, duree: 1.1 + texte.length * 0.062, fin: r, blip: 0 };
  });
}
function finParole() { const p = jeu.parole; if (p) { jeu.parole = null; if (!hero.fige && GESTES.includes(hero.pose)) hero.pose = 'face'; hero.repos = 0; p.fin(); } }
const chat = () => !!(etat && f('chat'));                       // vrai quand on joue Cacahouète (voir bureau.js)
const alb = (t, pose) => dire(chat() ? 'cacahouete' : 'albane', t, pose);
async function conversation(...repliques) { for (const [q, t, p] of repliques) await dire(q, t, p); }
function choisir(options) { return new Promise(r => { jeu.choix = { options, fin: r }; }); }
async function gagner(id) {
  if (!a(id)) etat.inv.push(id);
  // L'objet est d'abord dans sa main, elle le regarde, elle le brandit, et il file dans sa poche.
  const main = !hero.fige && !jeu.passe; Son.prendre(); jeu.effets.push({ type: 'gain', id, main, t0: jeu.t, duree: 2.1 });
  if (main) { hero.pose = 'explique'; jeu.main = { id, pose: 'explique' }; await attendre(560); hero.pose = 'gagne'; jeu.main = { id, pose: 'gagne' }; await attendre(640); jeu.main = null; } else await attendre(1000);
  if (!hero.fige) hero.pose = 'face';
}
// Où est sa main ouverte, selon la pose. [devant elle, hauteur]
const MAINS = { explique: [25, 62], gagne: [21, 88], tend: [43, 58], attrape: [28, 86], baisse: [14, 2] };
function placeMain() { if (chat()) return [hero.x + hero.dir * 16, hero.y - 34]; const m = MAINS[hero.pose] || MAINS.gagne; return [hero.x + hero.dir * m[0], hero.y - m[1]]; }
function dessinMain(g) {
  const m = jeu.main; if (!m || !chat() && m.pose !== hero.pose || !img[m.id]) return;
  const [x, y] = placeMain(), i = img[m.id]; g.drawImage(i, Math.round(x - jeu.camX - i.width / 2), Math.round(y - i.height - (hero.pose === 'gagne' ? Math.abs(Math.sin(jeu.t * 9)) * 2 : 0)));
}
const perdre = id => { etat.inv = etat.inv.filter(i => i !== id); };
async function fondu(noir) { jeu.noirCible = noir ? 1 : 0; if (jeu.passe) jeu.noir = jeu.noirCible; await attendre(420); }
const PASSAGES = { 'couloir palier': 'marches', 'palier salon': 'marches', 'jeux palier': 'marches', 'bain couloir': 'coulisse', 'pre terrasse': 'balade' };
async function changerSalle(id, x, y, dir = 1) {
  Son[PASSAGES[[etat.salle, id].sort().join(' ')] || 'porte'](); jeu.iris = true; await fondu(true);
  etat.salle = id; hero.x = x; hero.y = y; hero.dir = dir; hero.pose = 'face'; jeu.camX = borne(x - L / 2, 0, salle().largeur - L); jeu.tilt = jeu.tiltCible = penteVoulue();
  jeu.lampes.v += 1.2; jeu.remue = null; await fondu(false); jeu.iris = false;
  if (salle().entree) await salle().entree();
}

// ------------------------------------------------------------------ actions du joueur
const REFUS = {
  regarder: ['Rien de spécial. Et pourtant je louche très fort.', 'C’est exactement ce que ça a l’air d’être.'],
  prendre: ['Non. Mes poches ont une dignité.', 'Je préfère le laisser là. On s’y est habitués.', 'Papa dirait « repose ça ». Alors je gagne du temps.'],
  parler: ['Il ne répond pas. Il boude, ou c’est un objet.', 'Silence. Quelle conversation passionnante.', 'Bonjour ! ... Bon. Au moins, j’ai été polie.'],
  utiliser: ['Ça ne marche pas. Mais c’était courageux.', 'J’ai essayé. Maintenant on sait.', 'Même Cacahouète trouverait ça bizarre.', 'Non. Et pourtant, j’ai beaucoup d’imagination.'],
};
async function approcher(o) {
  const p = val(o.pos); if (!p) return true;
  const ok = await allerVers(p[0], p[1]);
  if (ok) { hero.dir = p[2] || hero.dir; hero.pose = p[3] || 'face'; }
  return ok;
}
// Elle tend la main pour de bon : en hauteur, devant elle, ou par terre.
async function tendreMain(o, id) {
  const p = val(o.pos) || []; hero.pose = o.bas ? 'baisse' : p[3] === 'dos' ? 'attrape' : 'tend';
  if (id) jeu.main = { id, pose: hero.pose };
  await attendre(id ? 480 : 340); jeu.main = null;
}
async function faire(o, verbe) {
  jeu.coin = null;
  if (verbe !== 'regarder' || o.sortie) { if (!await approcher(o)) return; }
  else { if (hero.fini) stopper(false); hero.dir = zones(o)[0][0] + zones(o)[0][2] / 2 > hero.x ? 1 : -1; }
  await lancer(async () => {
    const r = o.sortie || o[verbe];
    if (verbe === 'prendre' && !o.sortie && !o.vivant && typeof r === 'function') await tendreMain(o);
    else if (verbe === 'prendre' && !o.sortie && typeof r !== 'function') await VIE.essayer(o);
    if (typeof r === 'function') await r();
    else await alb(r ? (Array.isArray(r) ? hasard(r) : r) : hasard((chat() ? REFUS_CHAT : REFUS)[verbe]));
    if (!hero.fige) hero.pose = 'face';
  });
}
async function utiliserSur(id, o) {
  jeu.objetEnMain = null;
  const r = (o.avec && (o.avec[id] || o.avec['*'])) || OBJETS[id].partout;
  if (o.avec && o.avec[id] || !OBJETS[id].partout) { if (!await approcher(o)) return; }
  await lancer(async () => {
    if (typeof r === 'function' && !o.vivant && o.avec && o.avec[id]) await tendreMain(o, id);
    if (typeof r === 'function') await r(o, id); else await alb(r || hasard((chat() ? REFUS_CHAT : REFUS).utiliser));
    if (!hero.fige) hero.pose = 'face';
  });
}

// ------------------------------------------------------------------ entrées
const ICONES = {
  regarder: '....#####....|..##.....##..|.#...###...#.|#...#####...#|#...##.##...#|#...#####...#|.#...###...#.|..##.....##..|....#####....',
  prendre: '....#.#.#....|...#.#.#.#...|...#.#.#.##..|...#.#.#.#.#.|.#.#.....#.#.|#.##.......#.|#..........#.|.#.........#.|..#.......#..|...#......#..|....######...',
  parler: '..########...|.#........#..|#..........#.|#..#..#..#.#.|#..........#.|#..........#.|.#........#..|..###..###...|....#.#......|....##.......',
};
const VERBES = ['regarder', 'prendre', 'parler'];
const NOMS = { regarder: 'Regarder', prendre: 'Prendre ou utiliser', parler: 'Parler à' };
const CASES = 8, TC = 27;
const BOUTONS = { menu: [L - 78, HS + 2, 24, 24], aide: [L - 52, HS + 2, 24, 24], son: [L - 26, HS + 2, 24, 24] };
const dans = (x, y, r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];

function position(e) { const r = ecran.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * H]; }
ecran.addEventListener('pointermove', e => { jeu.souris = e.pointerType === 'mouse' ? position(e) : null; });
ecran.addEventListener('pointerleave', () => { jeu.souris = null; });
ecran.addEventListener('contextmenu', e => e.preventDefault());
ecran.addEventListener('pointerdown', e => {
  e.preventDefault(); Son.reveiller();
  if (e.pointerType !== 'mouse') jeu.souris = null;
  toucher(...position(e), e.button === 2);
});
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') && jeu.parole) { e.preventDefault(); finParole(); } else if (e.key === 'Escape') { jeu.coin = null; jeu.objetEnMain = null; if (jeu.code) jeu.code.fin(false); } });

const PASSER = [L - 60, HS + 4, 56, 19];
function toucher(x, y, droit = false) {
  if (jeu.mode === 'titre') return toucherTitre(x, y);
  if (jeu.mode === 'fin' && f('fini4')) return toucherFin();
  if (jeu.mode === 'fin') { if (jeu.t - jeu.finT0 > 2) f('fini3') ? acte4() : f('fini2') ? acte3() : acte2(); return; }
  if (jeu.mode !== 'jeu') return;
  if (dans(x, y, BOUTONS.son)) { Son.basculer(); return; }
  if (jeu.scene && jeu.scene.passer && dans(x, y, PASSER)) { Son.taire(); Son.clic(); jeu.passe = true; jeu.noirCible = 1; if (jeu.parole) finParole(); return; }
  if (jeu.code) return toucherCode(x, y);
  if (jeu.choix) {
    const i = ligneChoix(x, y); if (i < 0) return;
    const c = jeu.choix; jeu.choix = null; Son.clic(); c.fin(i); return;
  }
  if (jeu.parole) { if (jeu.t - jeu.parole.t0 > 0.15) finParole(); return; }
  if (jeu.occupe) return;
  if (dans(x, y, BOUTONS.menu)) { Son.clic(); jeu.coin = null; jeu.objetEnMain = null; return void ouvrirMenu(); }
  if (dans(x, y, BOUTONS.aide)) { jeu.revele = jeu.t + 4; jeu.coin = null; Son.clic(); return; }
  if (y >= HS) {                                         // inventaire
    const id = etat.inv[Math.floor((x - 2) / TC)]; jeu.coin = null;
    if (!id) { jeu.objetEnMain = null; return; }
    Son.clic();
    if (droit || jeu.objetEnMain === id) { jeu.objetEnMain = null; lancer(() => OBJETS[id].utiliser && !droit ? OBJETS[id].utiliser() : alb(OBJETS[id].texte)); }
    else if (jeu.objetEnMain) {
      const b = jeu.objetEnMain, r = (OBJETS[b].avec || {})[id] || (OBJETS[id].avec || {})[b]; jeu.objetEnMain = null;
      lancer(() => typeof r === 'function' ? r() : alb(r || hasard(REFUS.utiliser)));
    } else jeu.objetEnMain = id;
    return;
  }
  if (jeu.coin) {
    const i = jeu.coin.boutons.findIndex(b => Math.hypot(x - b[0], y - b[1]) < 14);
    const o = jeu.coin.o; jeu.coin = null;
    if (i >= 0) { Son.clic(); faire(o, VERBES[i]); return; }
  }
  const [sx, sy] = uiVersScene(x, y), o = objetSous(sx, sy);
  if (o) {
    if (droit) return void faire(o, 'regarder');
    if (jeu.objetEnMain) return void utiliserSur(jeu.objetEnMain, o);
    if (o.sortie) return void faire(o, 'prendre');
    Son.clic();
    const cx = borne(x, 44, L - 44), cy = borne(y - 4, 30, HS - 22);
    jeu.coin = { o, boutons: [[cx - 28, cy], [cx, cy - 10], [cx + 28, cy]], t0: jeu.t };
    return;
  }
  if (jeu.objetEnMain && salle().surSol && salle().surSol[jeu.objetEnMain]) {
    const id = jeu.objetEnMain; jeu.objetEnMain = null;
    lancer(() => salle().surSol[id](sx + jeu.camX, sy)); return;
  }
  jeu.objetEnMain = null;
  allerVers(sx + jeu.camX, sy);
}

// ------------------------------------------------------------------ cadenas à trois chiffres
const CODE = { x: 100, y: 22, roues: [[18, 76, 24, 43], [46, 76, 26, 43], [78, 76, 25, 43]], ouvrir: [100, 172, 119, 18], retour: [100, 192, 119, 16] };
function demanderCode(bon) {
  return new Promise(r => { jeu.code = { c: [0, 0, 0], bon, rate: 0, fin: ok => { jeu.code = null; r(ok); } }; });
}
function toucherCode(x, y) {
  const K = jeu.code;
  CODE.roues.forEach((z, i) => {
    if (x >= CODE.x + z[0] - 2 && x < CODE.x + z[0] + z[2] + 2 && y >= CODE.y + 60 && y < CODE.y + 136) {
      K.c[i] = (K.c[i] + (y < CODE.y + z[1] + z[3] / 2 ? 1 : 9)) % 10; Son.cran();
    }
  });
  if (dans(x, y, CODE.retour)) return K.fin(false);
  if (dans(x, y, CODE.ouvrir)) { if (K.c.join('') === K.bon) { Son.cadenas(); K.fin(true); } else { Son.non(); K.rate = jeu.t; const n = K.c.join(''); if (n === '742') jeu.essai742 = true; K.mot = n === '742' ? '7, 4, 2... Rien. Papa est plus malin que prévu.' : hasard(['Non. Il ne bouge pas d’un millimètre.', 'Raté. Il a presque ri.', 'Toujours fermé.']); } }
}

// ------------------------------------------------------------------ dessin
function texte(g, t, x, y, couleur, { centre = true, k = 1 } = {}) {
  const c = Police.image(t, couleur), w = (c.width - 2) * k;
  g.drawImage(c, Math.round(centre ? x - w / 2 - k : x - k), Math.round(y - 4 * k), c.width * k, c.height * k);
}
function lutin(g, nom, x, y, miroir) {       // x, y : milieu des pieds
  const i = img[nom], w = i.width, X = Math.round(x - jeu.camX), Y = Math.round(y - i.height);
  g.save();
  if (miroir) { g.translate(X, 0); g.scale(-1, 1); g.drawImage(i, -Math.round(w / 2), Y); } else g.drawImage(i, X - Math.round(w / 2), Y);
  g.restore();
}
// Tomber et se relever : l'animal bascule autour de ses sabots, au lieu de changer d'image d'un coup.
// debout, couche : [image, décalage x, décalage y]. Rend false quand le mouvement est fini.
const chutes = {};
function bascule(g, id, tombe, x, y, debout, couche) {
  let c = chutes[id]; if (!c || c.vu > jeu.t || jeu.t - c.vu > 0.3) c = chutes[id] = { tombe, t0: -9 };
  if (c.tombe !== tombe) { c.tombe = tombe; c.t0 = jeu.t; } c.vu = jeu.t; const s = jeu.t - c.t0; if (s >= 0.38) return false;
  const tourne = ([nom, dx, dy], a1, h, cote) => { const i = img[nom]; g.save(); g.translate(Math.round(x + dx + cote - jeu.camX), Math.round(y - h)); g.rotate(Math.round(a1 * 10) / 10); g.drawImage(i, -Math.round(i.width / 2), dy - i.height); g.restore(); };
  ombre(g, x, y, 32);
  if (tombe) { const u = s / 0.22, v = (s - 0.22) / 0.16; if (u < 1) tourne(debout, -1.3 * u * u, 0, 38 * u * u); else tourne(couche, 0, Math.sin(v * Math.PI) * 5, 0); }
  else { const u = s / 0.12, v = (s - 0.12) / 0.26; if (u < 1) tourne(couche, 0.3 * u, 8 * u, 0); else tourne(debout, -0.6 * (1 - v) ** 2, 8 * (1 - v) + Math.sin(v * Math.PI) * 9, 18 * (1 - v)); }
  return true;
}
// Une porte peinte qui s'ouvre : son propre battant se resserre vers les gonds, et on voit la pièce d'à côté.
// porte : { q: coins du battant [haut gauche, haut droite, bas droite, bas gauche], gonds: 'g' ou 'd', vue: ce qu'on voit derrière }. k : 0 fermée, 1 ouverte.
const gonds = p => { const [h, b] = p.gonds === 'g' ? [p.q[0], p.q[3]] : [p.q[1], p.q[2]], m = (b[0] - h[0]) / (b[1] - h[1]); return [h[0] - m * h[1], m]; }, serre = k => 1 - 0.82 * k;
const ouvrant = (s, a1, b) => borne(Math.min((s - a1) / 0.16, (b - s) / 0.1), 0, 1);
function porteOuverte(g, p, k) {
  if (k <= 0) return; const [o, m] = gonds(p), c = serre(k), trace = () => { g.beginPath(); p.q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.save(); g.translate(-Math.round(jeu.camX), 0); trace(); g.clip(); g.fillStyle = '#2a1830'; g.fillRect(p.q[0][0] - 30, 0, 120, HS); p.vue(g);
  g.transform(c, 0, (1 - c) * m, 1, (1 - c) * o, 0); trace(); g.clip(); g.drawImage(img[salle().image], 0, 0); g.fillStyle = `rgba(24,10,34,${0.3 * k})`; g.fillRect(p.q[0][0] - 30, 0, 120, HS); g.restore();
}
// Celui qui passe la porte : devant le premier montant, puis caché par le battant.
function parLaPorte(g, p, k, dessin) {
  const [o, m] = gonds(p), c = serre(k), libre = p.gonds === 'g' ? [p.q[1], p.q[2]] : [p.q[0], p.q[3]], X = Math.round(jeu.camX), s = p.gonds === 'g' ? 1 : -1;
  const bord = ([x, y]) => [Math.round(o + m * y + c * (x - o - m * y)) - X, y], [h, b] = libre.map(bord), pente = (b[0] - h[0]) / (b[1] - h[1]), a1 = y => h[0] + pente * (y - h[1]);
  g.save(); g.beginPath(); g.moveTo(a1(0), 0); g.lineTo(a1(HS), HS); g.lineTo(a1(HS) + s * 700, HS); g.lineTo(a1(0) + s * 700, 0); g.closePath(); g.clip(); dessin(); g.restore();
}
// Pose d'un personnage, calée sur son point d'appui (milieu des pieds). Les retouches (bouche, paupières) suivent.
function pose(g, nom, x, y, { mir = false, souffle = 0, rects = [], rot = 0 } = {}) {
  const i = img[nom], [ax, ay] = APPUIS[nom], h = i.height;
  g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y)); if (mir) g.scale(-1, 1);
  if (rot) g.rotate(rot);
  g.translate(-ax, -ay);
  if (souffle) { const c = Math.round(h * 0.62); g.drawImage(i, 0, c, i.width, h - c, 0, c, i.width, h - c); g.drawImage(i, 0, 0, i.width, c, 0, 1, i.width, c); g.translate(0, 1); }
  else g.drawImage(i, 0, 0);
  for (const [c, a1, b, w, h1] of rects) { g.fillStyle = c; g.fillRect(a1, b, w, h1); }
  g.restore();
}
const respire = d => (jeu.t * 0.42 + d) % 1 > 0.55 ? 1 : 0;
const ombre = (g, x, y, r) => { if (g === cA) g = S;       // les ombres restent sur le sol, hors de la lumière des personnages
  g.fillStyle = 'rgba(30,8,40,0.28)'; const X = Math.round(x - jeu.camX); for (let i = -2; i <= 2; i++) { const w = Math.round(r * Math.sqrt(1 - (i / 2.6) ** 2)); g.fillRect(X - w, Math.round(y) + i - 1, w * 2, 1); } };
// 0 : bouche fermée, 1 : entrouverte, 2 : grande ouverte. Suit le débit de la voix, sans rythme mécanique.
function bouche(qui) {
  const p = jeu.parole; if (!p || p.qui !== qui || jeu.t - p.t0 > p.duree - 0.5) return 0;
  const n = Math.floor((jeu.t - p.t0) * 11), l = p.texte[Math.floor(n * 1.5) % p.texte.length];
  return /[ .,!?…:]/.test(l) ? 0 : /[aoàâôAOÀÉEe]/.test(l) ? 2 : n % 3 ? 1 : 0;
}
const clin = d => { const u = (jeu.t + d) % 4.3; return u < 0.13 || (u > 0.3 && u < 0.4 && Math.floor((jeu.t + d) / 4.3) % 3 === 0); };

const VISAGES = { face: [0, 0], explique: [1, 0], hausse: [9, 0], croise: [3, 1], pense: [0, 0, 1] };
function dessinHero(g) {
  if (jeu.scene && jeu.scene.cachee) return;
  if (chat()) return dessinHeroChat(g);
  const tour = hero.pose === 'face' && hero.repos > 16 && (hero.repos - 7) % 13 > 10 && (hero.repos - 7) % 13 < 11.6;      // elle regarde derrière elle
  const mir = hero.dir < 0 !== tour, v = (jeu.scene && jeu.scene.vol || 0) + VIE.bond();
  ombre(g, hero.x, hero.y, hero.pose === 'marche' ? 21 : 19);
  if (hero.pose === 'marche') return pose(g, 'albane-marche' + (1 + Math.floor(hero.dist / PAS) % 8), hero.x, hero.y, { mir });
  let p = hero.pose;
  // Quand on ne touche à rien, elle s'ennuie : elle réfléchit, croise les bras...
  if (p === 'face' && hero.repos > 7) { const u = (hero.repos - 7) % 13; if (u < 2.6) p = 'pense'; else if (u > 6 && u < 8.6) p = 'croise'; }
  const o = VISAGES[p], rects = [], tremble = p === 'surprise' && jeu.secousse > 0 ? Math.round(Math.sin(jeu.t * 50)) : 0;
  if (o) {
    const peau = '#feb389', m = o[2] ? 0 : bouche('albane'), [x, y] = o;
    if (m === 1) rects.push([peau, 22 + x, 24 + y, 9, 4], ['#3a0f16', 24 + x, 25 + y, 4, 2]);
    if (m === 2) rects.push([peau, 22 + x, 24 + y, 9, 4], ['#3a0f16', 23 + x, 24 + y, 6, 4], ['#e8566a', 24 + x, 26 + y, 4, 2]);
    if (clin(0)) rects.push([peau, 15 + x, 18 + y, 9, 6], ['#2a1014', 15 + x, 21 + y, 8, 1], [peau, 26 + x, 15 + y, 7, 6], ['#2a1014', 26 + x, 19 + y, 7, 1]);
    if (jeu.moustache || salle().moustache && salle().moustache()) for (const [a1, b, w, h] of [[19, 24, 14, 2], [21, 23, 4, 1], [27, 23, 4, 1], [18, 22, 2, 2], [32, 22, 2, 2]]) rects.push(['#4a2412', a1 + x, b + y, w, h]);
  }
  const secoue = p === 'secoue' && Math.floor(jeu.t * 14) % 2 ? !mir : mir;
  pose(g, 'albane-' + p, hero.x + tremble, hero.y - v, { mir: secoue, souffle: o ? respire(0) : 0, rects, rot: jeu.scene && jeu.scene.rot || 0 }); dessinMain(g);
}
function poseChat(id, d) {              // petites manies, chacune à son rythme
  const u = (jeu.t + d) % 11, q = (a, b) => u > a && u < b;
  if (jeu.t < jeu.peur) return id === 'bagheera' ? 'bagheera-peur' : 'cacahouete-queue';
  const parle = jeu.parole && jeu.parole.qui === id;
  if (id === 'bagheera') {
    if (q(1, 1.25) || q(1.8, 2.05) || q(6, 6.25) || q(6.8, 7.05)) return 'bagheera-queue1';
    if (q(1.25, 1.8) || q(6.25, 6.8)) return 'bagheera-queue2';
    if (!parle && q(8.6, 9.8)) return 'bagheera-chapeau';
    if (!parle && q(3.2, 4.8) && hero.x > 200) return 'bagheera-profil';
    return 'bagheera';
  }
  if (etat && f('canardDonne') && !parle && jeu.mode === 'jeu' && etat.salle === 'couloir') return 'cacahouete-canard';
  if (q(0.6, 1) || q(1.4, 1.8) || q(5, 5.4)) return 'cacahouete-queue';
  if (!parle && u > 7.2 && u < 10) return 'cacahouete-leche';
  return 'cacahouete';
}
function dessinChat(g, id, x, y) {
  if (id === 'cacahouete' && f('cacaGonfle') && !dehors()) {        // frotté au ballon : un pompon électrique
    ombre(g, x, y, 34); lutin(g, 'cacahouete-gonfle' + (bouche(id) || (jeu.t + 2) % 6 > 4 ? 2 : 1), x, y + 2 - (jeu.t < jeu.peur ? Math.round(Math.abs(Math.sin((jeu.peur - jeu.t) * 5)) * 16) : 0)); return etincelles(g, x, y - 34, 38, 5);
  }
  const b = id === 'bagheera', p = poseChat(id, b ? 0 : 4.4), rects = [], m = bouche(id), dx = { 'bagheera-queue1': 5, 'cacahouete-queue': -1 }[p] || 0;
  const droit = p === id || p.includes('queue'), saut = jeu.t < jeu.peur ? Math.round(Math.abs(Math.sin((jeu.peur - jeu.t) * 5)) * 16) : p === 'cacahouete-leche' || p === 'cacahouete-canard' ? Math.floor(jeu.t * 5) % 2 : 0;
  if (droit && b) {
    if (m) rects.push(['#1a0f26', 15 + dx, 23, 5, m + 1], ['#c8536f', 16 + dx, 24, 3, m - 1]);
    if (clin(1.7)) rects.push(['#3f2d66', 11 + dx, 17, 6, 4], ['#1a0f26', 11 + dx, 19, 6, 1], ['#3f2d66', 19 + dx, 17, 7, 4], ['#1a0f26', 19 + dx, 19, 7, 1]);
  } else if (droit) {
    if (m) rects.push(['#4a1410', 20 + dx, 21, 6, 3 + m * 2], ['#f4605e', 21 + dx, 22 + m, 4, 1 + m]);
    if (clin(2.9)) rects.push(['#ff8a21', 18 + dx, 12, 7, 5], ['#5a2408', 18 + dx, 15, 7, 1], ['#ff8a21', 27 + dx, 14, 7, 6], ['#5a2408', 27 + dx, 17, 7, 1]);
  }
  ombre(g, x, y, b ? 14 : 27); pose(g, p, x, y - saut, { souffle: droit ? respire(b ? 0.3 : 0.6) : 0, rects });
  if (p === 'cacahouete-canard') for (let i = 0; i < 4; i++) {      // ça fait des bulles
    const u = (jeu.t * 0.35 + i / 4) % 1, X = Math.round(x - 14 + Math.sin(u * 7 + i * 2) * 5 - jeu.camX), Y = Math.round(y - 40 - u * 45), r = 1 + (i + Math.floor(u * 3)) % 3;
    g.fillStyle = '#8fd3ea'; g.fillRect(X - r, Y - r + 1, 2 * r + 1, 2 * r - 1); g.fillRect(X - r + 1, Y - r, 2 * r - 1, 2 * r + 1); g.fillStyle = '#e9fbff'; g.fillRect(X - r + 1, Y - r + 1, 1, 1);
  }
}
// Une lampe pendue au plafond reste d'aplomb quand la maison penche.
function dessinLampe(g, nom, x) { const i = img[nom]; g.save(); g.translate(Math.round(x - jeu.camX), 1); g.rotate(jeu.lampes.a); g.drawImage(i, -Math.round(i.width / 2), 0); g.restore(); }
function poussiere(n = 46) {            // le plafond tombe un peu
  for (let i = 0; i < n; i++) {
    const x = jeu.camX + Math.random() * L, d = Math.random() * 0.9, v = 60 + Math.random() * 90, k = 1 + Math.floor(Math.random() * 2);
    jeu.effets.push({ type: 'poussiere', t0: jeu.t, duree: 3, dessin: (g, t) => { const y = 22 + Math.max(0, t - d) * v; if (t > d && y < 200) { g.fillStyle = i % 3 ? '#f3dcc0' : '#c9a78c'; g.fillRect(Math.round(x + Math.sin(t * 5 + i) * 3 - jeu.camX), Math.round(y), k, k); } } });
  }
}
function boumGeneral(pente) {
  Son.bascule(); jeu.secousse = 6; jeu.tiltCible = pente; jeu.lampes.v += 5; jeu.peur = jeu.t + 1.2; poussiere(); jeu.glisse = { t0: jeu.t, s: Math.sign(pente - jeu.tilt) };
}

// Une flèche jaune sur chaque passage ouvert. fleche: [x, y, sens] dans l'objet ; ouvert() dit si on peut vraiment passer.
function fleche(g, x, y, sens) {
  const d = Math.round(Math.sin(jeu.t * 4) * 2), s = sens === 'droite' || sens === 'bas' ? 1 : -1, cote = sens === 'droite' || sens === 'gauche';
  const trait = (i, l, k, e) => { const p = s * (i - 3 + d); g.fillStyle = k; if (cote) g.fillRect(x + p - e, y - (l >> 1), 1 + 2 * e, l); else g.fillRect(x - (l >> 1), y + p - e, l, 1 + 2 * e); };
  for (let i = 0; i < 8; i++) trait(i, 17 - 2 * i, '#12091c', 1);
  for (let i = 0; i < 7; i++) trait(i, 13 - 2 * i, '#fff27a', 0);
}
const passages = () => jeu.scene ? [] : salle().objets.filter(o => o.fleche && present(o) && o.sortie && (!o.ouvert || o.ouvert()));
// Un bout de décor qui reste clair dans la pénombre (une fenêtre), mais derrière les personnages : on y découpe leur silhouette.
const cLueur = document.createElement('canvas');
function lueurDerriere(g, m, im, x, y, w, h) {
  cLueur.width = L; cLueur.height = HS; const c = cLueur.getContext('2d'), s = salle(); c.imageSmoothingEnabled = false;
  c.drawImage(im, x, y, w, h, x - Math.round(jeu.camX), y, w, h); c.globalCompositeOperation = 'destination-out';
  for (const a1 of s.acteurs ? s.acteurs() : []) a1.d(c);
  dessinHero(c); g.globalAlpha = m; g.drawImage(cLueur, 0, 0); g.globalAlpha = 1;
}
// La lumière de la pièce sur les personnages : on les dessine à part, on leur donne la teinte du décor, puis un liseré clair du côté de la lampe.
const tA = toile(L, HS), cA = tA.getContext('2d'), tB = toile(L, HS), cB = tB.getContext('2d');
const LAMPES = { chambre: [[82, '#ffd9a0'], [560, '#ffe0b8']], couloir: [[192, '#ffcf90']], palier: [[60, '#cfe4ff'], [150, '#ffe0b0']], bain: [[108, '#ffdca8'], [210, '#ffdca8']], salon: [[60, '#ffd28a'], [300, '#fff0c0'], [448, '#ff9a48'], [545, '#e8f0ff']],
  jeux: [[230, '#ffe6b8'], [530, '#ffd9a0']], papa: [[70, '#e8f0ff'], [165, '#e8f0ff'], [237, '#ffc860']], terrasse: [[0, '#fff0b8']], pre: [[120, '#ffeeb0']], bureau: [[30, '#fff0a0'], [85, '#ffd060'], [192, '#ff8a3a']] };
function eclairer(lisere) {
  const s = salle(), T = LUMIERES[s.image], pas = s.largeur / T.length, X = x => Math.round(x - jeu.camX), m = etat.salle === 'bureau' && f('feuCoupe') ? LAMPES.bureau.slice(0, 2) : LAMPES[etat.salle];
  cB.globalCompositeOperation = 'copy'; cB.drawImage(tA, 0, 0);
  const d = cB.createLinearGradient(-jeu.camX, 0, s.largeur - jeu.camX, 0); T.forEach((c, i) => d.addColorStop((i + 0.5) * pas / s.largeur, `rgb(${c})`));
  cB.globalCompositeOperation = 'multiply'; cB.fillStyle = d; cB.fillRect(0, 0, L, HS); cB.globalCompositeOperation = 'destination-in'; cB.drawImage(tA, 0, 0); S.drawImage(tB, 0, 0);
  if (!lisere || !m || jeu.nuit > 0.3) return;
  m.forEach(([x, c], i) => {
    const a1 = i ? X((m[i - 1][0] + x) / 2) : 0, b = i < m.length - 1 ? X((m[i + 1][0] + x) / 2) : L;
    for (const [u, v, k] of [[a1, X(x), -1], [X(x), b, 1]]) {            // à gauche de la lampe, c'est leur côté droit qui brille
      const p = Math.max(0, u), w = Math.min(L, v) - p; if (w <= 0) continue;
      cB.globalCompositeOperation = 'copy'; cB.drawImage(tA, 0, 0); cB.globalCompositeOperation = 'destination-out'; cB.drawImage(tA, k, 1);
      cB.globalCompositeOperation = 'source-in'; cB.fillStyle = c; cB.fillRect(0, 0, L, HS); S.globalAlpha = 0.5; S.drawImage(tB, p, 0, w, HS, p, 0, w, HS); S.globalAlpha = 1;
    }
  });
}
function dessinerScene() {
  const s = salle(); S.imageSmoothingEnabled = false;
  S.drawImage(img[s.image], -Math.round(jeu.camX), 0); VIE.fond(S);
  if (s.dessin) s.dessin(S);
  for (const o of passages()) fleche(S, o.fleche[0] - Math.round(jeu.camX), o.fleche[1], o.fleche[2]);
  const l = (s.acteurs ? s.acteurs() : []).concat({ y: hero.y, d: dessinHero }).sort((p, q) => p.y - q.y);
  cA.imageSmoothingEnabled = false; cA.clearRect(0, 0, L, HS); for (const x of l) x.d(cA); eclairer(true);
  VIE.devant(S); if (s.devant) s.devant(S);
  if (jeu.effets.some(e => e.dessin)) { cA.clearRect(0, 0, L, HS); for (const e of jeu.effets) if (e.dessin) e.dessin(cA, jeu.t - e.t0); eclairer(false); }
  if (jeu.nuit > 0.01) {                 // pénombre : tout vire au bleu nuit, sauf ce qui éclaire
    const m = jeu.nuit, c = (a1, b) => Math.round(a1 + (b - a1) * m);
    S.globalCompositeOperation = 'multiply'; S.fillStyle = `rgb(${c(255, 116)},${c(255, 120)},${c(255, 198)})`; S.fillRect(0, 0, L, HS); S.globalCompositeOperation = 'source-over';
    if (s.lueurs) s.lueurs(S, m);
  }
  if (s.dessus) s.dessus(S);
  if (jeu.yeux) {                        // noir complet : il ne reste que les yeux
    S.fillStyle = '#07050d'; S.fillRect(0, 0, L, HS);
    const oeil = (x, y, w, h, px) => { if (clin(x / 7)) return; const X = Math.round(x - jeu.camX); S.fillStyle = '#fffbe8'; S.fillRect(X + 1, y, w - 2, h); S.fillRect(X, y + 1, w, h - 2); S.fillStyle = '#07050d'; S.fillRect(X + px, y + Math.floor(h / 2) - 1, 3, 3); };
    const d = Math.floor(jeu.t / 1.3) % 2 ? 4 : 1; oeil(hero.x - 8, hero.y - 82, 9, 8, d); oeil(hero.x + 4, hero.y - 85, 8, 8, d);
    for (const [x, y, w, h] of s.yeux ? s.yeux() : []) oeil(x, y, w, h, Math.floor(jeu.t / 1.7) % 2 ? 1 : w - 4);
  }
  if (jeu.t < jeu.revele) for (const o of s.objets) if (present(o) && !o.decor) for (const z of zones(o).slice(0, 1)) {
    const x = Math.round(z[0] + z[2] / 2 - jeu.camX), y = Math.round(z[1] + z[3] / 2), r = 2 + Math.round(Math.sin(jeu.t * 8 + x));
    S.fillStyle = '#12091c'; S.fillRect(x - r - 1, y - 1, 2 * r + 3, 3); S.fillRect(x - 1, y - r - 1, 3, 2 * r + 3);
    S.fillStyle = '#fff27a'; S.fillRect(x - r, y, 2 * r + 1, 1); S.fillRect(x, y - r, 1, 2 * r + 1);
  }
}
function boite(g, r, fond, bord) { g.fillStyle = bord; g.fillRect(...r); g.fillStyle = fond; g.fillRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2); }
function dessinerUI() {
  const g = U; g.imageSmoothingEnabled = false; g.clearRect(0, 0, L, H);
  g.fillStyle = '#1b1230'; g.fillRect(0, HS, L, H - HS); g.fillStyle = '#4b3577'; g.fillRect(0, HS, L, 1);
  for (let i = 0; i < (chat() ? 1 : CASES); i++) {
    const id = etat.inv[i], r = [2 + i * TC, HS + 2, 25, 24]; boite(g, r, id && jeu.objetEnMain === id ? '#7a5bd0' : '#2a1d49', id && jeu.objetEnMain === id ? '#fff27a' : '#4b3577');
    if (!id) continue;
    const e = jeu.effets.find(x => x.type === 'gain' && x.id === id), u = e ? jeu.t - e.t0 - (e.main ? 0.4 : 0) : 9; if (u < 1.28) continue;      // il est encore en l'air
    const s = jeu.souris && dans(...jeu.souris, r), saut = u < 1.6 ? Math.round(Math.sin((u - 1.28) / 0.32 * Math.PI) * 5) : jeu.objetEnMain === id || s ? Math.round(Math.abs(Math.sin(jeu.t * 5)) * 2) : 0;
    if (u < 1.6) boite(g, r, '#7a5bd0', '#fff27a');
    g.drawImage(img[id], r[0] + Math.round((25 - img[id].width) / 2), r[1] + Math.round((24 - img[id].height) / 2) - saut);
  }
  if (chat()) texte(g, a('coussin') ? 'Dans sa gueule, il y a un coussin.' : 'Cacahouète n’a pas de poches. Il a une gueule.', 36, HS + 11, '#ffb04a', { centre: false });
  boite(g, BOUTONS.menu, '#2a1d49', '#4b3577');
  g.fillStyle = '#ffb04a'; for (let i = 0; i < 7; i++) g.fillRect(L - 66 - i, HS + 7 + i, 2 * i + 1, 1); g.fillRect(L - 71, HS + 14, 11, 7); g.fillStyle = '#2a1d49'; g.fillRect(L - 67, HS + 16, 3, 5);
  boite(g, BOUTONS.aide, '#2a1d49', '#4b3577'); texte(g, '?', L - 40, HS + 7, '#fff27a', { k: 2 });
  boite(g, BOUTONS.son, '#2a1d49', '#4b3577');
  g.fillStyle = Son.muet ? '#6b5a92' : '#7fe8dc'; g.fillRect(L - 19, HS + 12, 3, 5); g.fillRect(L - 16, HS + 10, 2, 9); g.fillRect(L - 14, HS + 8, 2, 13);
  if (Son.muet) { g.fillStyle = '#ff6b6b'; for (let i = 0; i < 6; i++) { g.fillRect(L - 10 + i, HS + 12 + i, 1, 1); g.fillRect(L - 5 - i, HS + 12 + i, 1, 1); } }
  else { g.fillRect(L - 10, HS + 12, 1, 5); g.fillRect(L - 7, HS + 10, 1, 9); }

  const libre = !jeu.occupe && !jeu.parole && !jeu.choix && !jeu.code;
  let phrase = '';
  if (jeu.coin) {
    let v = -1; const p = Math.min(1, (jeu.t - jeu.coin.t0) / 0.18), el = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, [mx, my] = jeu.coin.boutons[1];      // les boutons jaillissent
    jeu.coin.boutons.forEach((b0, i) => {
      const b = [mx + (b0[0] - mx) * el, my + 10 + (b0[1] - my - 10) * el];
      const s = jeu.souris && Math.hypot(jeu.souris[0] - b0[0], jeu.souris[1] - b0[1]) < 14; if (s) v = i;
      const R = Math.max(1, Math.round(12 * el) + (s && p === 1 ? 1 : 0)); g.fillStyle = '#12091c'; disque(g, b[0], b[1], R + 1); g.fillStyle = s ? '#fff27a' : '#f3e6ff'; disque(g, b[0], b[1], R);
      if (p > 0.55) g.fillStyle = '#2a1d49', ICONES[VERBES[i]].split('|').forEach((l, yy, t) => [...l].forEach((p, xx) => { if (p === '#') g.fillRect(Math.round(b[0]) - 6 + xx, Math.round(b[1]) - Math.floor(t.length / 2) + yy, 1, 1); }));
    });
    phrase = v >= 0 ? NOMS[VERBES[v]] + ' : ' + val(jeu.coin.o.nom) : val(jeu.coin.o.nom);
  } else if (libre) {
    let o = null;
    if (jeu.souris && jeu.souris[1] < HS) { const [x, y] = uiVersScene(...jeu.souris); o = objetSous(x, y); }
    const inv = jeu.souris && jeu.souris[1] >= HS ? etat.inv[Math.floor((jeu.souris[0] - 2) / TC)] : null;
    if (jeu.objetEnMain) phrase = 'Utiliser ' + OBJETS[jeu.objetEnMain].nom + ' sur ' + (o ? val(o.nom) : inv && inv !== jeu.objetEnMain ? OBJETS[inv].nom : '...');
    else if (o) phrase = val(o.nom); else if (inv) phrase = OBJETS[inv].nom;
  }
  if (libre && jeu.objetEnMain && jeu.souris && jeu.souris[1] < HS && a(jeu.objetEnMain)) { const i = img[jeu.objetEnMain]; g.drawImage(i, Math.round(jeu.souris[0] + 7), Math.round(jeu.souris[1] + 6 + Math.sin(jeu.t * 5) * 1.5)); }   // l'objet suit la souris
  if (phrase && !jeu.scene) texte(g, phrase[0].toUpperCase() + phrase.slice(1), L / 2, HS - 11, '#ffffff');

  for (const e of jeu.effets) if (e.type === 'gain') {
    const s = jeu.t - e.t0, i = img[e.id], t = e.main ? s < 1.2 ? 0.1 + (s - 0.56) * 0.5 : 0.45 + (s - 1.2) / 0.48 * 0.55 : s / 1.3; if (t >= 1 || t < 0.1 && e.main) continue;      // tant qu'il est dans sa main, il n'y a que les étincelles
    const k = e.main ? 1 : t < 0.5 ? 2 : Math.max(1, Math.round(2 - (t - 0.5) * 2)), h = e.main ? placeMain() : [hero.x, hero.y - 112];
    const n = etat.inv.indexOf(e.id), [x0, y0] = sceneVersUI(h[0] - jeu.camX, h[1] - (e.main ? i.height / 2 : 0)), u = borne((t - 0.45) / 0.55, 0, 1);
    const x = x0 + (14 + n * TC - x0) * u, y = y0 + (HS + 14 - y0) * u;
    if (t < 0.6) for (let z = 0; z < 8; z++) { const b = z * Math.PI / 4 + jeu.t * 1.5, d = 14 + t * 46 + (z % 2) * 5, c = t > 0.4 ? 1 : 2; g.fillStyle = z % 2 ? '#fff27a' : '#ffffff'; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), c, c); }
    if (!e.main || s >= 1.2) g.drawImage(i, Math.round(x - i.width * k / 2), Math.round(y - i.height * k / 2), i.width * k, i.height * k);
  }
  if (jeu.gros && jeu.gros.dessin) jeu.gros.dessin(g);
  else if (jeu.gros) {                   // gros plan sur le réveil
    const G = jeu.gros, d = G.sonne ? [Math.round(Math.sin(jeu.t * 67) * 3), Math.round(Math.cos(jeu.t * 53) * 2)] : [0, 0], x = 75 + d[0], y = 46 + d[1];
    g.fillStyle = '#171033'; g.fillRect(0, 0, L, HS); g.fillStyle = '#241a4d'; for (let i = 0; i < 7; i++) disque(g, 160, 108, 100 - i * 2);
    g.drawImage(img['reveil-grand'], x, y);
    const h = Math.floor(jeu.t * 2) % 2 && !G.sonne ? G.heure.replace(':', ' ') : G.heure; texteNu(g, G.heure[0], x + 47, y + 44, '#ff4a3d', 7); texteNu(g, h[1], x + 69, y + 44, '#ff4a3d', 7); texteNu(g, G.heure.slice(2), x + 107, y + 44, '#ff4a3d', 7);
    if (G.sonne) ['DRIIIING', 'DRING', 'DRIIING'].forEach((t, i) => texte(g, t, [62, 262, 250][i] + d[1] * 2, [34, 40, 190][i] + d[0] * 2, '#fff27a', { k: 2 }));
  }
  if (jeu.scene && jeu.scene.passer) { g.fillStyle = '#0b0a14'; g.fillRect(0, HS, L, H - HS); boite(g, PASSER, '#2a1d49', '#7a5bd0'); texte(g, 'Passer »', PASSER[0] + PASSER[2] / 2, PASSER[1] + 7, '#f3e6ff'); }
  if (jeu.parole) {
    const p = jeu.parole, q = val(PERSOS[p.qui].tete) || [L / 2 + jeu.camX, 60]; let [x, y] = sceneVersUI(q[0] - jeu.camX, q[1]);
    const w = Math.max(...p.lignes.map(Police.largeur)); x = borne(x, w / 2 + 5, L - w / 2 - 5); y = borne(y - p.lignes.length * 11, 5, HS - p.lignes.length * 11 - 4);
    p.lignes.forEach((l, i) => texte(g, l, x, y + i * 11, p.couleur));
  }
  if (jeu.choix) {
    const o = jeu.choix.options, y0 = HS - o.length * 17 - 4; g.fillStyle = 'rgba(18,9,28,0.86)'; g.fillRect(0, y0 - 2, L, H - y0 + 2);
    o.forEach((t, i) => { const s = jeu.souris && ligneChoix(...jeu.souris) === i; if (s) { g.fillStyle = '#4b3577'; g.fillRect(4, y0 + i * 17, L - 8, 16); } texte(g, t, 12, y0 + 5 + i * 17, s ? '#fff27a' : '#7fe8dc', { centre: false }); });
  }
  if (jeu.code) {
    const K = jeu.code; g.fillStyle = 'rgba(18,9,28,0.8)'; g.fillRect(0, 0, L, H);
    const tr = jeu.t - K.rate < 0.4 ? Math.round(Math.sin(jeu.t * 60) * 3) : 0; g.drawImage(img['cadenas-grand'], CODE.x + tr, CODE.y);
    texte(g, K.mot || 'Touche le haut ou le bas d’un chiffre', L / 2, 10, K.mot ? '#ffd08a' : '#f3e6ff');
    CODE.roues.forEach((z, i) => {
      texteNu(g, String(K.c[i]), CODE.x + z[0] + z[2] / 2 + tr, CODE.y + z[1] + 12, '#2a1014', 3);
      g.fillStyle = '#fff27a'; const m = Math.round(CODE.x + z[0] + z[2] / 2 + tr);
      for (let k = 0; k < 5; k++) { g.fillRect(m - k, CODE.y + 66 + k, 2 * k + 1, 1); g.fillRect(m - k, CODE.y + 128 - k, 2 * k + 1, 1); }
    });
    boite(g, CODE.ouvrir, '#7a5bd0', '#fff27a'); texte(g, 'Ouvrir', L / 2, CODE.ouvrir[1] + 6, '#ffffff');
    boite(g, CODE.retour, '#2a1d49', '#4b3577'); texte(g, 'Laisser tomber', L / 2, CODE.retour[1] + 5, '#d8c8f5');
  }
}
function texteNu(g, t, x, y, c, k) { const i = Police.image(t, c, null), w = (i.width - 2) * k; g.drawImage(i, Math.round(x - w / 2 - k + k / 2), Math.round(y - 4 * k), i.width * k, i.height * k); }
function disque(g, x, y, r) { x = Math.round(x); y = Math.round(y); for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt((r + 0.4) ** 2 - i * i)); g.fillRect(x - w, y + i, 2 * w + 1, 1); } }
function ligneChoix(x, y) { const n = jeu.choix.options.length, y0 = HS - n * 17 - 4, i = Math.floor((y - y0) / 17); return i >= 0 && i < n ? i : -1; }

// Changement de pièce : un rond noir se referme sur Albane, comme à la fin d'un dessin animé.
function iris(k) {
  const [cx, cy] = sceneVersUI(hero.x - jeu.camX, hero.y - 52), R = 300 * (1 - jeu.noir) ** 1.7; E.fillStyle = '#0b0a14';
  for (let y = 0; y < HS; y += 2) { const d = y + 1 - cy, w = Math.abs(d) < R && R > 3 ? Math.round(Math.sqrt(R * R - d * d) / 2) * 2 : 0, a1 = Math.round(cx) - w, b = Math.round(cx) + w; if (!w) E.fillRect(0, y * k, L * k, 2 * k); else { if (a1 > 0) E.fillRect(0, y * k, a1 * k, 2 * k); if (b < L) E.fillRect(b * k, y * k, (L - b) * k, 2 * k); } }
}
function composer() {
  const k = echelle; E.imageSmoothingEnabled = false; E.setTransform(1, 0, 0, 1, 0, 0); E.fillStyle = '#0b0a14'; E.fillRect(0, 0, ecran.width, ecran.height);
  E.save(); E.beginPath(); E.rect(0, 0, L * k, HS * k); E.clip();
  const sx = jeu.secousse > 0 ? Math.sin(jeu.t * 70) * jeu.secousse : 0, sy = jeu.secousse > 0 ? Math.cos(jeu.t * 55) * jeu.secousse : 0;
  E.translate((L / 2 + sx) * k, (HS / 2 + sy) * k); const z = zoom() * k * (1 + 2.3 * jeu.secousse / HS);      // un peu plus gros pendant les secousses : jamais de bord noir
  E.rotate(angle()); E.scale(z, z); E.drawImage(cScene, -L / 2, -HS / 2); E.restore();
  if (jeu.noir > 0 && jeu.iris) iris(k);
  else if (jeu.noir > 0) { E.globalAlpha = Math.ceil(jeu.noir * 6) / 6; E.fillStyle = '#0b0a14'; E.fillRect(0, 0, L * k, HS * k); E.globalAlpha = 1; }
  if (jeu.paupiere > 0) { const h = Math.ceil(HS / 2 * jeu.paupiere); E.fillStyle = '#0b0a14'; E.fillRect(0, 0, L * k, h * k); E.fillRect(0, (HS - h) * k, L * k, h * k); }
  E.drawImage(cUI, 0, 0, L * k, H * k);
}

// ------------------------------------------------------------------ musique
// On dit à chaque image ce qu'on devrait entendre ; son.js s'occupe des fondus.
// jeu.musique impose un morceau pendant une scène ('' pour le silence), sinon c'est celui de la pièce.
function fondSonore() {
  if (jeu.mode === 'titre') { Son.musique('titre'); Son.ambiance(null); return; }
  if (jeu.mode === 'fin') { Son.musique(f('fini4') ? 'fin' : 'dahu'); Son.ambiance(null); return; }
  if (jeu.mode !== 'jeu') return;
  const s = salle(), sombre = f('panne') && !f('courant');
  Son.ambiance(jeu.scene && jeu.scene.lit ? 'nuit' : s.ambiance);
  if (jeu.musique !== null) Son.musique(jeu.musique, { debut: jeu.musique === 'descente', d: jeu.musique ? 0.6 : 0.25 });
  else if (jeu.yeux || !f('penche')) Son.musique(null, { d: 0.15 });        // noir complet, ou matin d'avant la catastrophe : silence
  else Son.musique(sombre ? 'panne' : s.musique);
}

// ------------------------------------------------------------------ boucle
let dernier = 0;
function boucle(ms) {
  requestAnimationFrame(boucle);           // d'abord : une erreur d'affichage ne doit jamais figer le jeu
  const dt = Math.min(0.05, (ms - dernier) / 1000 || 0); dernier = ms; jeu.t += dt;
  jeu.tilt += (jeu.tiltCible - jeu.tilt) * Math.min(1, dt * 2.5); if (Math.abs(jeu.tiltCible - jeu.tilt) < 0.01) jeu.tilt = jeu.tiltCible;
  jeu.secousse = Math.max(0, jeu.secousse - dt * 5);
  jeu.noir += borne(jeu.noirCible - jeu.noir, -dt * 2.8, dt * 2.8);
  const lp = jeu.lampes; lp.v += (-(lp.a + angle()) * 26 - lp.v * 0.9) * dt; lp.a = borne(lp.a + lp.v * dt, -0.7, 0.7);
  if (!jeu.scene || !jeu.scene.passer) jeu.nuitCible = etat && jeu.mode === 'jeu' && f('panne') && !f('courant') ? 0.6 : 0;
  jeu.nuit += borne((jeu.nuitCible || 0) - jeu.nuit, -dt * 0.9, dt * 0.9);
  jeu.effets = jeu.effets.filter(e => jeu.t - e.t0 < e.duree);
  fondSonore();
  if (jeu.mode === 'titre' || jeu.mode === 'fin') dessinerCarton();
  else if (jeu.mode === 'jeu') {
    majHero(dt); SOL.tic(dt); etat.temps = (etat.temps || 0) + dt;
    const cx = borne((jeu.focus !== null ? jeu.focus : hero.x) - L / 2, 0, salle().largeur - L); jeu.camX += (cx - jeu.camX) * Math.min(1, dt * 4);
    if (salle().tic) salle().tic(dt);
    const p = jeu.parole;
    if (p) {
      if (jeu.t - p.t0 > p.blip && jeu.t - p.t0 < p.duree - 0.6) { p.blip += 0.085; const v = PERSOS[p.qui].voix; if (v) Son.voix(v); }
      if (jeu.t - p.t0 > p.duree) finParole();
    }
    dessinerScene(); dessinerUI(); composer();
  }
}
function taille() {
  const dpr = window.devicePixelRatio || 1, k = Math.min(innerWidth / L, innerHeight / H); echelle = Math.max(1, Math.round(k * dpr));
  ecran.width = L * echelle; ecran.height = H * echelle; ecran.style.width = Math.floor(L * k) + 'px'; ecran.style.height = Math.floor(H * k) + 'px';
}
addEventListener('resize', taille);
document.addEventListener('visibilitychange', () => { if (document.hidden) sauver(); });

async function demarrer() {
  taille();
  await Promise.all(IMAGES.map(n => new Promise((r, x) => { const i = new Image(); i.onload = () => { img[n] = i; r(); }; i.onerror = () => x(new Error('image absente : ' + n)); i.src = 'images/' + n + '.png'; })));
  versTitre(); requestAnimationFrame(boucle);
}
