'use strict';
// Tout ce qui bouge tout seul : rideaux, feuillages, poussière dans la lumière, feuilles qui tombent, lueur du feu, oiseaux...
// Rien ici ne change l'histoire. Pour tout couper : VIE.active = false.
// Une zone vivante = [x, y, largeur, hauteur, façon, force]. Elle redessine son bout de décor, décalé d'un pixel ou deux, bande par bande.
//   pend : accroché en haut (rideau, guirlande)   pousse : planté en bas (buisson)   libre : tenu tout autour (feuillage)
const VIE = (() => {
  const part = x => x - Math.floor(x), alea = (i, k = 1) => part(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const X = x => Math.round(x - jeu.camX);

  function onduler(g, im, [x, y, w, h, facon, force = 1.3], vite = 1) {
    if (x + w < jeu.camX || x > jeu.camX + L) return;
    const col = facon === 'libre' ? 9 : 11, rang = 3;
    for (let cx = 0; cx < w; cx += col) {
      const lw = Math.min(col, w - cx), n = (x + cx) * 0.21, vent = 0.65 + 0.35 * Math.sin(jeu.t * 0.43 * vite + n * 0.5);
      for (let r = 0; r < h; r += rang) {
        const lh = Math.min(rang, h - r), u = (r + rang / 2) / h, k = facon === 'pend' ? u : facon === 'pousse' ? 1 - u : Math.sin(Math.PI * Math.min(1, u));
        const dx = Math.round(force * k * vent * Math.sin(jeu.t * 1.5 * vite + n + u * 1.8)); if (!dx) continue;
        const sx = x + cx - dx; g.drawImage(im, sx, y + r, lw, lh, X(x + cx), y + r, lw, lh);
      }
    }
  }
  // Grains de poussière dans un rayon de soleil. pente : de combien le rayon part sur le côté en descendant.
  function grains(g, [x, y, w, h, pente = 0], n) {
    for (let i = 0; i < n; i++) {
      const v = part(alea(i, 2) + jeu.t * (0.008 + 0.008 * alea(i, 3))), px = x + part(alea(i) + jeu.t * 0.004 * (i % 3 - 1)) * w + pente * v * h + Math.sin(jeu.t * 0.6 + i) * 3;
      const a1 = Math.sin(Math.PI * v) * (0.4 + 0.35 * Math.sin(jeu.t * 1.7 + i * 2.1)); if (a1 < 0.08) continue;
      g.globalAlpha = a1; g.fillStyle = i % 4 ? '#fff3d6' : '#ffffff'; g.fillRect(X(px), Math.round(y + v * h), 1, 1);
    }
    g.globalAlpha = 1;
  }
  function rayon(g, points, a1) {
    g.fillStyle = `rgba(255,238,190,${(a1 * (0.75 + 0.25 * Math.sin(jeu.t * 0.5))).toFixed(3)})`;
    g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(X(x), y) : g.moveTo(X(x), y)); g.closePath(); g.fill();
  }
  const ROUX = ['#f6a821', '#e2661c', '#ffce45', '#d8871a', '#c9531b'];
  function feuilles(g, n, [x, w, haut], [sol1, sol2], k = 0, cam = true) {
    for (let i = 0; i < n; i++) {
      const j = i + k, T = 9 + alea(j, 5) * 6, p = jeu.t / T + alea(j, 6), tour = Math.floor(p), u = part(p), s = alea(j + tour * 17, 7), y1 = sol1 + (sol2 - sol1) * alea(j + tour * 13, 8);
      const v = Math.min(1, u / 0.78), y = haut + (y1 - haut) * v, px = x + s * w + Math.sin(v * 9 + j) * 9 * (1 - v * 0.4) - v * 14;
      if (u > 0.93 && Math.floor(jeu.t * 9) % 2) continue;                         // posée, puis elle s'efface
      const f1 = v < 1 ? Math.floor(v * 16 + j) % 4 : 0, a1 = cam ? X(px) : Math.round(px), b = Math.round(y); g.fillStyle = ROUX[j % ROUX.length];
      if (f1 === 0) g.fillRect(a1 - 1, b, 4, 2); else if (f1 === 2) g.fillRect(a1, b - 1, 2, 4); else { g.fillRect(a1, b, 3, 2); g.fillRect(a1 + (f1 === 1 ? -1 : 2), b + (f1 === 1 ? 1 : -1), 2, 2); }
      g.fillStyle = 'rgba(90,40,10,0.55)'; g.fillRect(a1 + 1, b, 1, 1);
    }
  }
  // Trois oiseaux qui traversent un bout de ciel, de temps en temps.
  function oiseaux(g, [x, y, w, h], tous = 24, cam = true) {
    const p = jeu.t / tous + 0.75, u = part(p) / 0.32; if (u > 1) return; const s = Math.floor(p) % 2 ? 1 : -1, x0 = cam ? X(x) : x;
    g.save(); g.beginPath(); g.rect(x0, y, w, h); g.clip(); g.fillStyle = '#3d3a66';
    for (let i = 0; i < 3; i++) {
      const bx = Math.round(x0 + (s > 0 ? u : 1 - u) * (w + 40) - 20 - s * i * 8), by = Math.round(y + h * (0.65 - 0.4 * u) + (i ? i * 3 - 1 : 0) + Math.sin(jeu.t * 2 + i) * 1.5), a1 = Math.floor(jeu.t * 7 + i * 1.3) % 3;
      g.fillRect(bx, by, 1, 1); for (const c of [-1, 1]) { g.fillRect(bx + c, by - (a1 === 0 ? 1 : 0), 1, 1); g.fillRect(bx + 2 * c, by + [-2, 0, 1][a1], 1, 1); }
    }
    g.restore();
  }
  const fumee = (g, x, y, n, h, a1 = 0.5) => { for (let i = 0; i < n; i++) { const u = part(jeu.t * 0.28 + i / n); g.fillStyle = `rgba(255,246,236,${(a1 * (1 - u)).toFixed(2)})`; const r = 1 + Math.round(u * 2.4); g.fillRect(X(x + Math.sin(u * 5 + i * 2) * 3) - r, Math.round(y - u * h) - r, 2 * r, 2 * r); } };
  const halo = (g, x, y, r, c, a1) => { const d = g.createRadialGradient(X(x), y, 2, X(x), y, r); d.addColorStop(0, `rgba(${c},${a1.toFixed(3)})`); d.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.fillRect(X(x - r), y - r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over'; };

  const AMPOULES = [[596, 21], [596, 27], [596, 34], [596, 41], [597, 47], [597, 54], [601, 25], [606, 26], [611, 26], [616, 26], [621, 24], [627, 22], [632, 19], [636, 15]];
  const CIRCUIT = [[227, 117], [215, 121], [201, 123], [201, 127], [212, 130], [212, 134], [200, 137], [201, 141], [211, 144], [209, 149], [222, 152], [232, 153]];
  function bille(g) {                       // une bille fait un tour de toboggan, dans le garage jaune
    const u = (jeu.t % 11) / 3.2; if (u >= 1) return; const p = u ** 1.2 * (CIRCUIT.length - 1), i = Math.floor(p), v = p - i, A = CIRCUIT[i], B = CIRCUIT[i + 1] || A;
    const x = X(A[0] + (B[0] - A[0]) * v), y = Math.round(A[1] + (B[1] - A[1]) * v); g.fillStyle = '#7a1f2a'; g.fillRect(x, y, 3, 3); g.fillStyle = '#ff5a6a'; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffe9ec'; g.fillRect(x, y, 1, 1);
  }
  let vieilleGoutte = 0;
  function gouttes(g) {                     // le robinet de la baignoire fuit un peu
    const T = 4.3, n = Math.floor(jeu.t / T), s = jeu.t - n * T; if (f('antennePrise') && s > 9) return;
    g.fillStyle = '#bfe9ff'; if (s < 0.9) g.fillRect(198, 128, 1, 1 + Math.round(s)); else if (s < 1.25) g.fillRect(198, Math.round(129 + ((s - 0.9) / 0.35) ** 2 * 9), 1, 2);
    else if (s < 1.6) { const r = 1 + Math.round((s - 1.25) * 12); g.fillRect(198 - r, 137, 1, 1); g.fillRect(198 + r, 137, 1, 1); if (vieilleGoutte !== n) { vieilleGoutte = n; if (!jeu.occupe) Son.ploc(); } }
  }
  const yAraignee = () => { const p = part(jeu.t / 19); return Math.round(p < 0.2 ? 0 : p < 0.45 ? (p - 0.2) / 0.25 * 34 : p < 0.75 ? 34 + Math.sin(jeu.t * 1.5) * 2 : p < 0.85 ? 34 * (1 - (p - 0.75) / 0.1) : 0) - (jeu.t < (jeu.araignee || 0) ? 40 : 0); };
  function araignee(g) {
    const y = yAraignee(); if (y < 3) return; const x = 238 + Math.round(Math.sin(jeu.t * 1.1) * 1.5), b = 33 + y, p = Math.floor(jeu.t * 5) % 2;
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(238, 33, 1, Math.round(y / 2)); g.fillRect(Math.round((238 + x) / 2), 33 + Math.round(y / 2), 1, Math.ceil(y / 2));
    g.fillStyle = '#2a1430'; g.fillRect(x - 2, b, 5, 4); g.fillRect(x - 1, b - 1, 3, 6); for (const c of [-1, 1]) { g.fillRect(x + c * 3, b - 1 + p, 1, 2); g.fillRect(x + c * 4, b + p, 1, 3); g.fillRect(x + c * 3, b + 3, 1, 2); }
    g.fillStyle = '#ffffff'; g.fillRect(x - 1, b + 2, 1, 1); g.fillRect(x + 1, b + 2, 1, 1);
  }

  // ---------------------------------------------------------------- ce qui vit dans chaque pièce
  const PIECES = {
    chambre: { zones: [[4, 40, 41, 138, 'pend', 1.5], [130, 46, 19, 70, 'pend', 1.3], [150, 66, 22, 44, 'pend', 1.6], [305, 79, 62, 23, 'pend', 1.3], [518, 43, 90, 19, 'pend', 1.2], [608, 33, 31, 20, 'pend', 1.2]],
      devant: g => grains(g, [40, 60, 100, 120, 0.5], 16) },
    couloir: { zones: [], fond: araignee, devant: g => grains(g, [150, 24, 90, 130, 0], 8) },
    palier: { zones: [[2, 44, 17, 112, 'pend', 1.3], [224, 50, 46, 46, 'pend', 1.1]],
      devant: g => { rayon(g, [[134, 43], [167, 25], [214, 150], [150, 164]], 0.07); grains(g, [140, 45, 36, 110, 0.3], 14); } },
    bain: { zones: [[19, 44, 15, 42, 'pend', 1.2], [15, 94, 17, 42, 'pend', 1.2], [194, 86, 9, 20, 'pend', 1.3]], fond: gouttes },
    salon: { zones: [[160, 106, 17, 18, 'pend', 1.3], [278, 48, 41, 46, 'libre', 1.3], [242, 34, 13, 100, 'pend', 1], [368, 66, 35, 20, 'libre', 1.2], [473, 90, 32, 26, 'pousse', 1.2], [506, 102, 26, 16, 'pousse', 1.2], [544, 94, 20, 14, 'pousse', 1.2], [492, 57, 20, 12, 'pend', 1.2], [602, 31, 36, 9, 'pend', 1.2]],
      fond: g => { fumee(g, 56, 85, 4, 20, 0.4); AMPOULES.forEach(([x, y], i) => { const a1 = Math.sin(jeu.t * 2.1 + i * 1.9); if (a1 > 0.1) { g.fillStyle = '#fff8c4'; g.fillRect(X(x) - 1, y - 1, 2, 2); g.fillStyle = 'rgba(255,226,120,0.3)'; g.fillRect(X(x) - 3, y - 2, 6, 4); g.fillRect(X(x) - 2, y - 3, 4, 6); } else if (a1 < -0.7) { g.fillStyle = '#c98a35'; g.fillRect(X(x) - 1, y - 1, 2, 2); } }); },
      devant: g => { halo(g, 448, 108, 78, '255,140,50', 0.16 + 0.05 * Math.sin(jeu.t * 7.3) + 0.04 * Math.sin(jeu.t * 12.7)); rayon(g, [[492, 60], [575, 52], [540, 150], [440, 150]], 0.05); grains(g, [490, 56, 80, 96, -0.45], 16); grains(g, [270, 50, 60, 104, 0.6], 10); } },
    jeux: { zones: [[565, 20, 69, 134, 'pend', 1.3]], si: () => !f('rideauOuvert'), fond: bille,
      devant: g => { rayon(g, [[187, 59], [276, 25], [246, 154], [154, 160]], 0.08); grains(g, [180, 48, 80, 108, -0.1], 20); } },
    papa: { zones: [[131, 50, 14, 46, 'pend', 1.2], [190, 50, 12, 44, 'pend', 1.2], [96, 70, 22, 16, 'libre', 1.2], [2, 92, 62, 48, 'pend', 1.2]],
      devant: g => { rayon(g, [[40, 70], [80, 50], [128, 168], [66, 176]], 0.06); grains(g, [50, 60, 50, 110, 0.3], 12); grains(g, [150, 60, 36, 60, 0.3], 7); } },
    terrasse: { zones: [[0, 0, 52, 22, 'libre'], [14, 38, 33, 27, 'libre'], [76, 26, 20, 23, 'libre'], [92, 0, 28, 24, 'libre'], [131, 44, 30, 17, 'libre'], [150, 23, 22, 22, 'libre'], [198, 20, 14, 10, 'libre'], [220, 32, 37, 17, 'libre'], [222, 0, 88, 14, 'libre'], [262, 13, 35, 16, 'libre'],
        [586, 0, 53, 22, 'libre'], [16, 100, 46, 34, 'pousse'], [258, 88, 27, 18, 'libre'], [219, 105, 25, 30, 'pousse'], [239, 130, 17, 14, 'pousse'], [91, 136, 24, 13, 'pousse'], [0, 138, 16, 30, 'pousse'], [328, 109, 35, 46, 'pousse', 1.4], [532, 103, 70, 38, 'pousse', 1.4], [603, 121, 36, 20, 'pousse'], [529, 144, 18, 24, 'pend'], [578, 142, 38, 30, 'pend'], [589, 94, 24, 9, 'pousse']],
      fond: g => { if (!f('taoLibre') && !jeu.ritaPerchee) onduler(g, img.terrasse, [172, 17, 44, 48, 'pend', elan('trapeze')], 1.2); oiseaux(g, [342, 2, 126, 27]); feuilles(g, 4, [20, 290, 30], [172, 182], 40); },
      devant: g => feuilles(g, 5, [0, 300, 22], [186, 210]) },
    bureau: { zones: [], devant: g => { rayon(g, [[22, 128], [42, 128], [70, 166], [22, 168]], 0.09); grains(g, [30, 60, 90, 100, 0.3], 14); } },
    pre: { zones: [[0, 0, 26, 46, 'libre'], [34, 0, 22, 16, 'libre'], [66, 0, 38, 18, 'libre'], [112, 0, 88, 26, 'libre'], [131, 28, 28, 16, 'libre'], [266, 6, 40, 40, 'libre'], [330, 0, 66, 44, 'libre'], [480, 0, 62, 20, 'libre'], [502, 22, 36, 26, 'libre'], [556, 0, 32, 17, 'libre'], [588, 22, 14, 14, 'libre'], [600, 54, 24, 78, 'libre', 1.1], [624, 0, 15, 20, 'libre']],
      fond: g => { onduler(g, img.pre, [330, 58, 34, 72, 'pend', elan('balancoire')], 1.1); if (f('chaussettesPrises') && !(jeu.t - jeu.carillon < 3)) onduler(g, img.pre, [513, 76, 31, 40, 'pend', 1.2]); oiseaux(g, [200, 1, 64, 15], 31); feuilles(g, 5, [290, 330, 24], [152, 166], 60); },
      devant: g => { feuilles(g, 6, [300, 340, 20], [176, 211]); feuilles(g, 2, [20, 160, 24], [170, 206], 90); } },
  };
  const elan = id => { const r = jeu.remue, u = r && r.id === id ? jeu.t - r.t0 : 9; return u < 4 ? 1.8 + 4 * (1 - u / 4) : 1.8; };

  // ---------------------------------------------------------------- chaque chose qu'on touche répond par un petit bruit, et bouge un peu
  const MATIERES = {
    chambre: { rideaux: 'tissu', bureau: 'bois', niveau: 'verre', chaise: 'metal', grues: 'feuille', vitre: 'verre', fenetre: 'verre', pompons: 'tissu', lit: 'tissu', licorne: 'tissu', ourson: 'tissu', chevet: 'bois', etagere: 'bois', jouets: 'plastique', fanions: 'tissu', affiche: 'feuille', cable: 'metal', bagheera: 'ronron', cacahouete: 'ronron' },
    couloir: { mur: 'pierre', gommettes: 'feuille', cacahouete: 'ronron' },
    palier: { velux: 'verre', casque: 'plastique', rollers: 'plastique' },
    bain: { serviettes: 'tissu', 'serviette-rose': 'tissu', fenetre: 'verre', brosses: 'plastique' },
    salon: { poutres: 'bois', hotte: 'metal', cocottebleue: 'metal', pommes: 'bois', evier: 'metal', lavevaisselle: 'metal', four: 'metal', aimants: 'plastique', poubelle: 'metal', planteilot: 'plante', radiateur: 'metal', table: 'bois', fleurs: 'plante', etagere: 'bois', nounours: 'tissu', buches: 'bois', poeleabois: 'metal', baie: 'verre', plantes: 'plante', cactus: 'plante', guirlande: 'verre', coussin: 'tissu', tablebasse: 'bois', puzzle: 'plastique' },
    jeux: { velux: 'verre', radiateur: 'metal', jeuxsociete: 'plastique', garage: 'plastique', fauteuilgris: 'tissu', meuble: 'bois', drap: 'tissu', lampes: 'verre', cassee: 'plastique', 'seche-linge': 'metal' },
    papa: { velux: 'verre', plante: 'plante', lit: 'tissu', tableau: 'bois', chaussette: 'tissu', chausson: 'tissu' },
    terrasse: { tilleul: 'plante', trapeze: 'balancoire', barbecue: 'metal', table: 'bois', chaises: 'plastique', geranium: 'plante', olivier: 'plante', lavande: 'plante', poubelle: 'metal', arbuste: 'plante', chatiere: 'bois', entree: 'verrou', volets: 'bois', romarin: 'plante', muret: 'pierre' },
    bureau: { caisse: 'bois', tableau: 'feuille', porte: 'bois', buches: 'bois', gamelle: 'metal', loupe: 'verre' },
    pre: { cabane: 'bois', planche: 'bois', rocher: 'pierre', bache: 'tissu', balancoire: 'balancoire', arbre: 'plante', devidoir: 'metal', chaufferie: 'bois', conduit: 'metal', tuyaux: 'plastique', lierre: 'plante', feuilles: 'plante', tas: 'plante' },
  };
  const matiere = o => (MATIERES[etat.salle] || {})[o.id];
  function toucherObjet(o) { const m = matiere(o); if (!m) return; Son[m](); jeu.remue = { id: o.id, m, t0: jeu.t, z: zones(o)[0] }; }
  // Trop haut : elle saute sur place, deux fois, la main en l'air.
  const HAUT = /^(plafond|lampe[12s]?|lampes|fanions|velux|poutres|guirlande|toit|volets|cheminee|conduit|appliques)$/, CRIS = { loir: 'loir', tao: 'aboie' }; let saut0 = -9;
  const bond = () => { const s = jeu.t - saut0; return s >= 0 && s < 0.84 ? Math.round(Math.abs(Math.sin(s / 0.42 * Math.PI)) * 13) : 0; };
  async function essayer(o) {
    if (jeu.passe || chat()) return;
    if (CRIS[o.id]) return Son[CRIS[o.id]]();
    if (val(o.pos) && matiere(o)) { await tendreMain(o); toucherObjet(o); return attendre(260); }
    if (val(o.pos)) return;
    if (HAUT.test(o.id)) { hero.pose = 'attrape'; saut0 = jeu.t; Son.saut(); await attendre(840); return Son.atterri(); }
  }
  function remuer(g, im) {
    const r = jeu.remue; if (!r || r.m === 'balancoire' || r.m === 'ronron') return; const u = jeu.t - r.t0, souple = /tissu|plante|feuille/.test(r.m); if (u > (souple ? 1.1 : 0.28) || r.z[2] * r.z[3] > 9000) return;      // un mur entier ne bouge pas
    const [x, y, w, h] = r.z.map(Math.round);
    if (souple) return onduler(g, im, [x, y, w, h, r.m === 'plante' ? 'pousse' : 'pend', 2.6 * (1 - u / 1.1)], 7);
    const dx = Math.floor(jeu.t * 30) % 2 ? 1 : -1; g.drawImage(im, x, y, w, h, X(x) + dx, y, w, h);
  }

  return {
    active: true, essayer, bond, yAraignee,
    fond(g) {                               // juste après le décor, avant les objets et les personnages
      const p = PIECES[etat.salle]; if (!this.active || !p) return; const im = img[salle().image];
      if (!p.si || p.si()) for (const z of p.zones) onduler(g, im, z);
      remuer(g, im); if (p.fond) p.fond(g);
    },
    devant(g) { const p = PIECES[etat.salle]; if (this.active && p && p.devant && jeu.nuit < 0.3) p.devant(g); },
    titre(g) {                              // derrière le titre et le générique
      if (!this.active) return; jeu.camX = 0;
      for (const z of [[0, 138, 62, 40, 'libre'], [262, 78, 58, 44, 'libre'], [60, 152, 56, 24, 'libre'], [120, 152, 60, 24, 'libre'], [216, 160, 34, 22, 'libre'], [130, 184, 80, 24, 'libre']]) onduler(g, img['vue-titre'], z);
      oiseaux(g, [92, 88, 140, 30], 17, false); feuilles(g, 16, [0, 350, -8], [196, 211], 20, false);
    },
    pas() {                                 // dehors, on soulève quelques brins en marchant
      if (!this.active || !dehors() || chat()) return; const x = hero.x - hero.dir * 4, y = hero.y, d = hero.dir;
      for (let i = 0; i < 3; i++) { const v = 8 + Math.random() * 16, c = hasard(['#b9b52f', '#8f9a24', ...ROUX]); jeu.effets.push({ type: 'brin', t0: jeu.t, duree: 0.45, dessin: (g, s) => { g.fillStyle = c; g.fillRect(X(x - d * v * s * 1.4 + i * 2), Math.round(y - v * s * 1.6 + 60 * s * s), 2, 1); } }); }
    },
  };
})();

// Une araignée descend parfois du plafond de l'escalier. Elle ne sert à rien, elle est contente.
SALLES.couloir.objets.unshift({ id: 'araignee', nom: 'une toute petite araignée', zone: () => [230, 30 + VIE.yAraignee() - 4, 18, 14], si: () => VIE.yAraignee() > 24, pos: [244, 190, 1], vivant: true,
  regarder: ['Une toute petite araignée. Elle descend voir, puis elle remonte. Comme papa avec les vis qui lui restent.', 'Elle est la seule, ici, à se déplacer bien à la verticale.'],
  prendre: async () => { jeu.araignee = jeu.t + 12; await alb('Elle remonte à toute vitesse. Je la comprends : moi aussi, des fois, on me dérange.', 'hausse'); }, parler: 'Bonjour, vous avez un très beau fil. ... Elle est timide.' });
