'use strict';
// Bruitages, ambiances et musiques. Les vrais sons sont dans jeu/sons, fabriqués par outils/sons.mjs.
// S'il en manque un, le navigateur en fabrique un de secours : le jeu marche toujours, même sans aucun fichier.
const Son = (() => {
  let ctx = null, maitre, busBruit, busFond, coupe = false;
  try { coupe = localStorage.getItem('dahu-muet') === '1'; } catch (e) {}
  const index = typeof SONS === 'undefined' ? {} : SONS;
  const bruts = {}, prets = {}, dernier = {}; let feule = 0;
  const enCours = new Set(), tenus = {};

  // ---------------------------------------------------------------- démarrage (le navigateur exige un premier toucher)
  function ouvrir() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A();
      const g = (v, vers) => { const n = ctx.createGain(); n.gain.value = v; n.connect(vers); return n; };
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.18; lim.connect(ctx.destination);   // rien ne sature quand tout sonne à la fois
      maitre = g(coupe ? 0 : 0.75, lim); busBruit = g(1, maitre); busFond = g(1, maitre);
      for (const id in bruts) if (!long(id)) decoder(id);
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume();
    return ctx;
  }
  const passe = () => typeof jeu !== 'undefined' && jeu.passe;       // scène sautée : on ne joue pas tout d'un coup
  const pret = () => coupe || passe() ? null : ouvrir();
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  // ---------------------------------------------------------------- fichiers
  const long = id => /^[am]_/.test(id);                              // ambiances et musiques : décodées seulement au besoin
  function recevoir(id, b64) {
    const s = atob(b64), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
    bruts[id] = o.buffer; if (ctx && !long(id)) decoder(id);
  }
  function decoder(id) {
    if (!prets[id]) prets[id] = ctx.decodeAudioData(bruts[id].slice(0)).then(b => { prets[id].son = b; return b; }).catch(e => { console.warn('son illisible : ' + id, e); });
    return prets[id];
  }
  function charger() {                                               // les petits d'abord, sans bloquer le jeu
    const l = Object.values(index).flatMap(s => s.f).sort((a, b) => long(a) - long(b));
    const suivant = () => { const id = l.shift(); if (!id) return; const s = document.createElement('script'); s.src = 'sons/' + id + '.js'; s.onload = s.onerror = () => { s.remove(); suivant(); }; document.head.append(s); };
    suivant(); suivant();
  }
  addEventListener('load', charger);

  // ---------------------------------------------------------------- jouer un bruitage
  function tirer(nom) {
    const l = (index[nom] ? index[nom].f : []).filter(id => prets[id] && prets[id].son); if (!l.length) return null;
    const c = l.length > 1 ? l.filter(id => id !== dernier[nom]) : l, id = c[Math.floor(Math.random() * c.length)]; dernier[nom] = id; return prets[id].son;
  }
  function joue(nom, secours, { vol = 1, duree = 0 } = {}) {
    const c = pret(); if (!c) return; const b = tirer(nom); if (!b) { if (secours) secours(); return; }
    const i = index[nom], s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = b;
    if (i.hauteur) s.playbackRate.value = 1 + (Math.random() * 2 - 1) * i.hauteur;
    g.gain.value = i.vol * vol; s.connect(g).connect(busBruit);
    if (i.boucle) { s.loop = true; [s.loopStart, s.loopEnd] = i.boucle; }
    if (duree) { g.gain.setValueAtTime(i.vol * vol, t + Math.max(0, duree - 0.12)); g.gain.linearRampToValueAtTime(0, t + duree); }
    const e = { s, g }; enCours.add(e); s.onended = () => enCours.delete(e); s.start(t); if (duree) s.stop(t + duree + 0.02);
  }
  // Un roulement : il dure tant que le jeu le redemande, puis s'éteint tout seul.
  function tenir(nom, secours) {
    const c = pret(); if (!c) return; if (!tirer(nom)) { secours(); return; }
    const t = c.currentTime, i = index[nom]; let k = tenus[nom];
    if (!k || t > k.fin) {
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = tirer(nom); s.loop = true; if (i.boucle) [s.loopStart, s.loopEnd] = i.boucle;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i.vol, t + 0.08); s.connect(g).connect(busBruit); s.start(t, i.boucle ? i.boucle[0] : 0); k = tenus[nom] = { s, g }; enCours.add(k); s.onended = () => enCours.delete(k);
    } else { k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(i.vol, t + 0.05); }
    k.g.gain.setValueAtTime(i.vol, t + 0.22); k.g.gain.linearRampToValueAtTime(0, t + 0.34); k.fin = t + 0.36; k.s.stop(k.fin);
  }
  function taire() { if (ctx) for (const e of enCours) { const t = ctx.currentTime; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.03); try { e.s.stop(t + 0.2); } catch (x) {} } for (const n in tenus) delete tenus[n]; }

  // ---------------------------------------------------------------- fonds sonores : musique et ambiance, en boucle et en fondu
  function piste(prefixe, fondu) {
    let joueur = null, attend = null; const reprise = {}, gardes = [];
    const place = j => { const i = index[j.nom].boucle, p = j.de + ctx.currentTime - j.t0; return i && p > i[1] ? i[0] + (p - i[0]) % (i[1] - i[0]) : p; };
    function arreter(d) { if (!joueur) return; const j = joueur, t = ctx.currentTime; reprise[j.nom] = place(j); j.g.gain.cancelScheduledValues(t); j.g.gain.setValueAtTime(j.g.gain.value, t); j.g.gain.linearRampToValueAtTime(0, t + d); j.s.stop(t + d + 0.05); joueur = null; }
    // Appelée à chaque image avec ce qu'on devrait entendre ; ne fait quelque chose que si ça change.
    const p = (nom, { debut = false, d = fondu } = {}) => {
      if (!ctx || ctx.state !== 'running') return;
      const cle = nom && index[prefixe + nom] ? prefixe + nom : null;
      if (cle === (joueur ? joueur.nom : null)) { attend = null; return; }
      if (!cle) { attend = null; arreter(d); return; }
      const id = index[cle].f[0]; if (!bruts[id] || attend === cle) return;
      attend = cle;
      decoder(id).then(b => {
        if (!b || attend !== cle) return; attend = null; arreter(d);
        const i = index[cle], s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime, de = debut ? 0 : reprise[cle] || 0; s.buffer = b;
        if (i.boucle) { s.loop = true; [s.loopStart, s.loopEnd] = i.boucle; }
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i.vol, t + (debut ? 0.05 : d)); s.connect(g).connect(busFond); s.start(t, de); joueur = { nom: cle, s, g, t0: t, de };
        if (gardes.includes(id)) gardes.splice(gardes.indexOf(id), 1); gardes.push(id); if (gardes.length > 2) delete prets[gardes.shift()];      // deux morceaux en mémoire au plus
      });
    };
    Object.defineProperty(p, 'titre', { get: () => joueur && joueur.nom }); return p;
  }

  // ---------------------------------------------------------------- sons de secours, fabriqués par le navigateur
  function note(f, d = 0.1, { type = 'square', vol = 0.05, vers = f, dans = 0 } = {}) {
    const c = pret(); if (!c) return;
    const t = c.currentTime + dans, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, vers), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(busBruit); o.start(t); o.stop(t + d + 0.02);
  }
  function bruit(d = 0.3, { vol = 0.1, f = 800, vers = f, dans = 0 } = {}) {
    const c = pret(); if (!c) return;
    const t = c.currentTime + dans, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(Math.max(30, vers), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(q).connect(g).connect(busBruit); s.start(t);
  }
  const roule = () => bruit(0.14, { vol: 0.07, f: 250 });
  const clac = () => { bruit(0.12, { vol: 0.4, f: 2200, vers: 200 }); note(220, 0.12, { vol: 0.12, vers: 60 }); };
  const toc = () => { note(900, 0.06, { type: 'triangle', vol: 0.2 }); note(700, 0.08, { type: 'triangle', vol: 0.15, dans: 0.07 }); };
  const pas = () => bruit(0.05, { vol: 0.05, f: 500 });
  const boum = () => { bruit(0.9, { vol: 0.5, f: 300, vers: 40 }); note(80, 0.8, { type: 'sine', vol: 0.3, vers: 30 }); };
  const clic = () => note(520, 0.05, { vol: 0.03 });
  const gagne = () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.16, { dans: i * 0.12, vol: 0.06 }));
  const souffle = d => bruit(d, { vol: 0.09, f: 1500, vers: 1300 });

  const bruitages = {
    reveiller: ouvrir, recevoir, taire,
    musique: piste('m_', 0.9), ambiance: piste('a_', 1.2),
    get muet() { return coupe; },
    basculer() {
      coupe = !coupe; try { localStorage.setItem('dahu-muet', coupe ? '1' : '0'); } catch (e) {}
      if (ouvrir()) maitre.gain.setTargetAtTime(coupe ? 0 : 0.75, ctx.currentTime, 0.03); if (coupe) taire(); else this.clic();
    },
    pas: ou => joue(ou ? 'pas_' + ou : 'pas', pas),
    clic: () => joue('clic', clic),
    prendre: () => joue('prendre', () => { note(440, 0.08); note(660, 0.08, { dans: 0.08 }); note(880, 0.14, { dans: 0.16 }); }),
    non: () => joue('non', () => { note(200, 0.12); note(150, 0.2, { dans: 0.12 }); }),
    gagne: () => joue('gagne', gagne),
    cran: () => joue('cran', clic),
    cadenas: () => joue('cadenas', gagne),
    fouille: () => joue('fouille', roule),
    tic: n => joue('tic', () => note(n ? 1100 : 1400, 0.03, { type: 'triangle', vol: 0.12 })),
    reveil: () => joue('reveil', () => { for (let i = 0; i < 6; i++) note(1900, 0.07, { dans: i * 0.13 + (i > 2 ? 0.25 : 0), vol: 0.03 }); }),
    table: () => joue('table', toc),
    claque: () => joue('claque', clac),
    pile: () => joue('pile', toc),
    baille: () => joue('baille', () => { note(300, 0.7, { type: 'triangle', vol: 0.09, vers: 520 }); note(520, 0.8, { type: 'triangle', vol: 0.09, vers: 190, dans: 0.65 }); }),
    ebroue: () => joue('ebroue', () => souffle(0.7)),
    bascule: () => { joue('bascule', boum); joue('gemit', () => note(180, 0.9, { type: 'sawtooth', vol: 0.02, vers: 320 })); },
    porte: () => joue('porte', () => { note(140, 0.25, { type: 'sawtooth', vol: 0.025, vers: 220 }); bruit(0.08, { vol: 0.15, f: 400, dans: 0.25 }); }),
    toquer: () => joue('toquer', toc),
    toc: () => joue('toc', toc),
    disjoncteur: () => joue('disjoncteur', clac),
    courant: () => joue('courant', clac),
    bille: () => tenir('bille', roule),
    skate: () => tenir('skate', roule),
    planche: () => joue('planche', roule),
    saut: () => joue('saut', () => note(260, 0.3, { type: 'triangle', vol: 0.12, vers: 900 })),
    atterri: () => joue('atterri', toc),
    crash: () => joue('crash', boum),
    souffle: d => joue('souffle', () => souffle(d), { duree: d }),
    ronfle: () => joue('ronfle', () => { bruit(0.8, { vol: 0.05, f: 120, vers: 320 }); bruit(0.7, { vol: 0.02, f: 2500, vers: 900, dans: 1.0 }); }),
    canard: () => joue('canard', () => { note(500, 0.12, { vol: 0.06, vers: 900 }); note(800, 0.16, { vol: 0.06, vers: 380, dans: 0.13 }); }),
    fuite: () => joue('fuite', () => { for (let i = 0; i < 12; i++) bruit(0.05, { vol: 0.05, f: 500, dans: i * 0.13 }); }),
    imprimante: () => joue('imprimante', () => { for (let i = 0; i < 8; i++) note(i % 2 ? 340 : 300, 0.12, { type: 'sawtooth', vol: 0.02, dans: i * 0.16 }); }),
    feuille: () => joue('feuille', () => souffle(0.4)),
    livre: () => joue('livre', () => bruit(0.35, { vol: 0.12, f: 900, vers: 300 })),
    marchepied: () => joue('marchepied', toc),
    verrou: () => joue('verrou', () => { toc(); bruit(0.1, { vol: 0.15, f: 600, dans: 0.2 }); }),
    robinet: () => joue('robinet', () => bruit(0.9, { vol: 0.08, f: 2200 })),
    vapeur: () => joue('vapeur', () => bruit(1.6, { vol: 0.05, f: 3500, vers: 1200 })),
    schlop: () => joue('schlop', () => { note(160, 0.12, { type: 'sine', vol: 0.25, vers: 700 }); bruit(0.06, { vol: 0.2, f: 900, dans: 0.1 }); }),
    savon: () => joue('savon', () => { souffle(0.15); bruit(0.15, { vol: 0.09, f: 1500, dans: 0.35 }); }),
    glouglou: () => joue('glouglou', () => { for (let i = 0; i < 9; i++) note(110 + (i % 3) * 40, 0.14, { type: 'sine', vol: 0.2, vers: 260, dans: i * 0.2 }); }),
    geyser: () => joue('geyser', () => bruit(1.6, { vol: 0.2, f: 400, vers: 2600 })),
    bong: () => joue('bong', () => { note(140, 1.2, { type: 'triangle', vol: 0.35, vers: 120 }); note(417, 0.9, { type: 'sine', vol: 0.15 }); bruit(0.05, { vol: 0.2, f: 1200 }); }),
    miettes: () => joue('miettes', () => { for (let i = 0; i < 6; i++) bruit(0.04, { vol: 0.12, f: 2500, dans: i * 0.06 }); }),
    beler: () => joue('beler', () => { for (let i = 0; i < 7; i++) note(i % 2 ? 560 : 510, 0.07, { type: 'square', vol: 0.04, dans: i * 0.06 }); }),
    atchoum: () => joue('atchoum', () => bruit(0.3, { vol: 0.2, f: 3000, vers: 700, dans: 0.3 })),
    feulement: () => { feule = Date.now(); joue('feulement', () => bruit(0.6, { vol: 0.15, f: 3200, vers: 2200 })); },
    rita: () => { if (Date.now() - feule > 3000) joue('rita_rale'); },
    dahu: rit => joue(rit ? 'dahu_rit' : 'dahu_rale', () => { for (let i = 0; i < 5; i++) note(i % 2 ? 190 : 165, 0.09, { type: 'sawtooth', vol: 0.03, dans: i * 0.08 }); }),
    ronron: () => joue('ronron', () => { for (let i = 0; i < 8; i++) bruit(0.2, { vol: 0.06, f: 130, dans: i * 0.25 }); }),
    marches: () => joue('marches', () => { for (let i = 0; i < 5; i++) bruit(0.07, { vol: 0.12, f: 400 + i * 40, dans: i * 0.16 }); }),
    balade: () => { for (let i = 0; i < 4; i++) setTimeout(() => bruitages.pas('herbe'), i * 190); },
    coulisse: () => joue('coulisse', () => bruit(0.6, { vol: 0.1, f: 500, vers: 900 })),
    tissu: () => joue('tissu', () => bruit(0.25, { vol: 0.07, f: 1800, vers: 700 })),
    bois: () => joue('bois', toc),
    metal: () => joue('metal', () => { note(1500, 0.2, { type: 'triangle', vol: 0.08 }); note(1500, 0.25, { type: 'triangle', vol: 0.06, dans: 0.16 }); }),
    verre: () => joue('verre', () => note(2100, 0.12, { type: 'sine', vol: 0.09 })),
    plante: () => joue('plante', () => bruit(0.35, { vol: 0.07, f: 4200, vers: 2000 })),
    pierre: () => joue('pierre', () => bruit(0.3, { vol: 0.12, f: 700, vers: 300 })),
    plastique: () => joue('plastique', roule),
    balancoire: () => joue('balancoire', () => note(420, 0.5, { type: 'triangle', vol: 0.04, vers: 300 })),
    ploc: () => joue('ploc', () => note(900, 0.08, { type: 'sine', vol: 0.03, vers: 1500 })),
    ballon: () => joue('ballon', () => { for (let i = 0; i < 3; i++) note(600, 0.15, { type: 'square', vol: 0.04, vers: 900, dans: i * 0.25 }); }),
    statique: () => joue('statique', () => { for (let i = 0; i < 10; i++) bruit(0.02, { vol: 0.12, f: 5000, dans: i * 0.07 * (1 + i % 3) }); }),
    assemblage: () => joue('assemblage', () => { for (let i = 0; i < 4; i++) bruit(0.05, { vol: 0.15, f: 1500, dans: i * 0.25 }); note(90, 1, { type: 'sawtooth', vol: 0.06, vers: 220, dans: 1 }); }),
    radio: () => joue('radio', () => { bruit(0.4, { vol: 0.08, f: 2600 }); note(880, 0.15, { type: 'square', vol: 0.04, dans: 0.45 }); }),
    badaboum: () => joue('badaboum', () => { for (let i = 0; i < 9; i++) bruit(0.12, { vol: 0.2, f: 300 + (i % 3) * 250, dans: i * 0.22 }); }),
    macher: () => joue('macher'),
    rideau: () => joue('rideau', () => bruit(0.6, { vol: 0.12, f: 2600, vers: 900 })),
    essorage: () => joue('essorage', () => { for (let i = 0; i < 22; i++) { bruit(0.12, { vol: 0.25, f: 260, vers: 80, dans: i * 0.25 }); note(70 + i * 3, 0.2, { type: 'sawtooth', vol: 0.04, dans: i * 0.25 }); } }),
    lavage: () => joue('lavage', () => note(90, 1.8, { type: 'sawtooth', vol: 0.03, vers: 100 })),
    hublot: () => tenir('hublot', roule),
    clonk: () => joue('clonk', clac),
    chaise: () => joue('chaise', () => { toc(); boum(); }),
    djembe: () => joue('djembe', () => [0, 0.18, 0.3].forEach((d, i) => note(i ? 190 : 90, 0.15, { type: 'sine', vol: 0.3, vers: 60, dans: d }))),
    ukulele: () => joue('ukulele', () => [392, 523, 659, 880].forEach((x, i) => note(x, 0.5, { type: 'triangle', vol: 0.07, dans: i * 0.03 }))),
    photo: () => joue('photo', () => { bruit(0.15, { vol: 0.3, f: 5000 }); bruit(0.8, { vol: 0.05, f: 900, dans: 0.4 }); }),
    toupie: () => joue('toupie', () => note(200, 2.6, { type: 'triangle', vol: 0.12, vers: 1400 })),
    penchotron: () => joue('penchotron', () => { for (let i = 0; i < 12; i++) { bruit(0.15, { vol: 0.2, f: 300, vers: 90, dans: i * 0.4 }); bruit(0.2, { vol: 0.06, f: 4000, dans: i * 0.4 + 0.2 }); } }),
    levier: () => joue('levier', () => { clac(); boum(); }),
    tambourin: () => joue('tambourin', () => bruit(0.25, { vol: 0.08, f: 7000 })),
    aboie: ou => joue(ou ? 'aboie_' + ou : 'aboie', () => { for (const d of [0, 0.25]) { note(ou ? 210 : 420, 0.1, { type: 'square', vol: 0.05, vers: ou ? 130 : 240, dans: d }); bruit(0.07, { vol: 0.08, f: 900, dans: d }); } }),
    rateau: () => joue('rateau', () => { for (let i = 0; i < 3; i++) bruit(0.35, { vol: 0.1, f: 3200, vers: 1800, dans: i * 0.5 }); }),
    carillon: () => joue('carillon', () => [392, 523, 440, 659, 349, 587].forEach((f, i) => { note(f, 2, { type: 'triangle', vol: 0.12, dans: i * 0.16 }); note(f * 2.76, 1, { type: 'sine', vol: 0.05, dans: i * 0.16 }); })),
    pof: () => joue('pof', toc),
    roulade: () => joue('roulade', () => { for (let i = 0; i < 9; i++) note(180 + i * 25, 0.12, { type: 'triangle', vol: 0.14, vers: 320 + i * 30, dans: i * 0.17 }); }),
    feuilles: () => joue('feuilles', () => { bruit(0.25, { vol: 0.3, f: 700, vers: 250 }); bruit(1.1, { vol: 0.08, f: 3500, vers: 1800, dans: 0.15 }); }),
    arret: () => joue('arret', () => { note(700, 2.4, { type: 'triangle', vol: 0.1, vers: 70 }); bruit(2, { vol: 0.08, f: 3000, vers: 400 }); }),
    miaou: qui => joue('miaou_' + qui),
    loir: () => joue('loir'),
    // La boîte à musique de la chambre : une lamelle de métal qui vibre, une note à la fois.
    lamelle: (f, dans) => [[1, 0.09, 1.6], [2, 0.03, 0.9], [5.4, 0.018, 0.25]].forEach(([k, vol, d]) => note(f * k, d, { type: 'sine', vol, dans })),
    // Le disque de papa : un petit air disco fait maison, avec les craquements. Puis l'aiguille qui glisse.
    disque: () => {
      const T = 0.24, basse = [110, 220, 110, 220, 87, 175, 98, 196], air = [659, 0, 587, 523, 0, 587, 659, 0, 523, 0, 440, 523, 587, 0, 494, 0];
      for (let i = 0; i < 24; i++) bruit(0.012, { vol: 0.05 + Math.random() * 0.05, f: 6000, dans: Math.random() * 5 });
      for (let i = 0; i < 18; i++) {
        const q = 0.6 + i * T, f = basse[(Math.floor(i / 4) % 4) * 2 + i % 2]; note(f, 0.2, { type: 'sawtooth', vol: 0.06, dans: q }); bruit(0.04, { vol: i % 2 ? 0.07 : 0.03, f: 9000, dans: q });
        if (i % 2 === 0) note(120, 0.13, { type: 'sine', vol: 0.28, vers: 45, dans: q }); else [2, 2.4, 3].forEach(k => note(basse[(Math.floor(i / 4) % 4) * 2 + 1] * k, 0.1, { type: 'triangle', vol: 0.035, dans: q }));
        if (air[i % 16]) note(air[i % 16], 0.2, { type: 'triangle', vol: 0.09, dans: q });
      }
    },
    lancer: () => bruit(0.28, { vol: 0.09, f: 500, vers: 2600 }),
    splotch: () => { bruit(0.16, { vol: 0.45, f: 1800, vers: 220 }); note(190, 0.14, { type: 'sine', vol: 0.3, vers: 60 }); bruit(0.4, { vol: 0.07, f: 3000, vers: 700, dans: 0.12 }); },
    rayure: () => { note(900, 0.16, { type: 'sawtooth', vol: 0.07, vers: 160 }); bruit(0.4, { vol: 0.22, f: 5200, vers: 700 }); note(240, 0.14, { type: 'sawtooth', vol: 0.05, vers: 1100, dans: 0.16 }); },
    voix: (f, v) => note(f * (0.88 + Math.random() * 0.24), 0.045, { type: 'triangle', vol: v || 0.035 }),
  };
  // Un son raté ne doit jamais arrêter une scène : l'erreur est notée, et le jeu continue.
  for (const n of Object.keys(bruitages)) {
    const d = Object.getOwnPropertyDescriptor(bruitages, n), v = d.value; if (typeof v !== 'function' || n === 'musique' || n === 'ambiance') continue;
    bruitages[n] = function (...x) { try { return v.apply(bruitages, x); } catch (e) { console.warn('son « ' + n + ' »', e); } };
  }
  return bruitages;
})();
