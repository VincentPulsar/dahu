'use strict';
// La fin de l'histoire : le dahu redresse le monde, le goûter, la photo de groupe, le mot de papa au dos, et le générique.

async function redresserLeMonde() {
  await attendre(400); const d = { x: TAS, bouge: false, mir: false, t0: jeu.t }; Son.feuilles(); feuillesVolent(TAS, 172, 26); jeu.dahuDroit = d; jeu.musique = ''; jeu.focus = TAS - 20; await attendre(1100);
  await conversation(['dahu', 'Je suis debout.'], ['dahu', 'Je suis debout des DEUX côtés.'], ['albane', 'Essayez de marcher. Droit devant vous.', 'explique'], ['dahu', 'Je vais tourner. Je tourne TOUJOURS.'], ['albane', 'On verra bien.', 'hausse']);
  jeu.musique = 'fin'; d.bouge = true;
  const marche = async (x1, v) => { const s = Math.sign(x1 - d.x); while ((x1 - d.x) * s > 0 && !jeu.passe) { const t0 = jeu.t; await attendre(16); d.x += s * v * (jeu.t - t0); jeu.focus = d.x - 30; } d.x = x1; };
  const suivre = allerVers(340, 196); await marche(350, 26); d.bouge = false;
  await conversation(['dahu', 'Trois pas. J’ai fait trois pas. Et je n’ai PAS tourné.']); d.bouge = true; await marche(246, 34); d.bouge = false; await suivre; await allerVers(306, 194); hero.dir = -1; jeu.focus = 240;
  await conversation(['dahu', 'TOUT DROIT ! Tu as vu ?! Je marche TOUT DROIT !'], ['albane', 'J’ai marché à côté de vous. Tout du long.', 'gagne'], ['dahu', '... C’est vrai. C’était donc ça, de marcher à côté de quelqu’un.']);
  await conversation(['albane', 'Le levier, c’est à vous.', 'explique'], ['dahu', 'Si le monde redevient plat, je pourrai encore marcher à côté de toi ?'], ['albane', 'C’est l’idée.', 'gagne'], ['dahu', 'Alors, pousse-toi un peu, petite h... Comment tu t’appelles, en fait ?'], ['albane', 'Albane.', 'face'], ['dahu', 'Pousse-toi un peu, Albane.']);
  d.bouge = true; await marche(236, 30); d.bouge = false; Son.levier(); jeu.secousse = 4; await attendre(500); drapeau('plat'); jeu.platT0 = jeu.t; Son.arret(); jeu.tiltCible = 0; for (let i = 0; i < 4; i++) { jeu.secousse = 3 - i * 0.6; await attendre(450); }
  await attendre(900); Son.gagne();
  await conversation(['albane', 'Le monde est PLAT !', 'gagne'], ['bagheera', 'Il est rond, petite. Mais il est droit.'], ['dahu', 'Et moi aussi. Je suis droit. Sur du plat.'], ['tao', 'TOUT LE MONDE EST DEBOUT ! C’EST LE PLUS BEAU JOUR DE MA VIE ! ENCORE !']);
  Son.porte(); await conversation(['papa', 'Ça y est ! J’ai FINI ma visio ! Mise à jour 47 sur 47 !'], ['papa', 'J’ai raté quelque chose ?'], ['albane', 'Non, non. Rien de spécial.', 'hausse']);
  Son.miaou('roux'); jeu.focus = CACA_P; await conversation(['cacahouete', 'LE GOÛTER ! C’EST L’HEURE DU GOÛTER !']);
  await fondu(true); return gouter();
}

async function gouter() {
  jeu.dahuDroit = null; jeu.gouter = true; jeu.effets = []; etat.salle = 'terrasse'; jeu.musique = 'fin'; jeu.tilt = jeu.tiltCible = 0; Object.assign(hero, { x: 314, y: 190, dir: -1, pose: 'face', cible: null }); jeu.focus = 222; jeu.camX = 62; await attendre(300); await fondu(false); await attendre(600);
  await conversation(['albane', 'Une table plate. Sous un ciel plat. Enfin.', 'gagne'], ['cacahouete', 'Il manque le gâteau.'], ['albane', 'Je m’en occupe. TAO ! Va chercher... le RÂTEAU !', 'explique'], ['tao', 'J’Y VAIS !']);
  Son.aboie(); jeu.taoLoin = true; let t0 = jeu.t; const course = sens => jeu.effets.push({ type: 'tao', t0: jeu.t, duree: 1, dessin: (g, s) => { const x = 92 - (sens ? s : 1 - s) * 90; ombre(g, x, 188, 20); lutin(g, 'tao-court', x, 201 - Math.round(Math.abs(Math.sin(s * 14)) * 5), sens); } });
  course(true); await attendre(1800); course(false); await attendre(1000); jeu.taoLoin = false; jeu.gateau = true; Son.table();
  await conversation(['tao', 'VOILÀ LE RÂTEAU !'], ['albane', 'Le GÂTEAU. Bon chien.', 'gagne'], ['dahu', 'Et... il y aurait une petite part pour moi ?'], ['albane', 'La plus droite de toutes.', 'explique'], ['rita', 'Et MOI ? Je meurs de faim, là-haut !'], ['albane', 'Descends, il y en a pour tout le monde.', 'hausse'], ['tao', 'OUI ! DESCENDS ! DESCENDS !'], ['rita', '... Lancez-la-moi.']);
  await conversation(['papa', 'Attendez. Il y a un DAHU à table. Avec MA chaussure.'], ['dahu', 'Monsieur, votre fille m’a redressé.'], ['papa', 'Ah. Elle fait ça avec tout le monde. Ne bougez plus, je prends une photo !'], ['albane', 'Vite, avant que Cacahouète mange le décor !', 'explique'], ['papa', 'Tout le monde dit : FONDUE !'], ['cacahouete', 'OÙ ÇA ?!']);
  Son.photo(); jeu.flashFin = jeu.t; await attendre(180); drapeau('fini4'); jeu.occupe = false; sauver();
  jeu.gouter = jeu.gateau = false; jeu.mode = 'fin'; jeu.finEtape = 'photo'; jeu.finT0 = jeu.t; jeu.tilt = jeu.tiltCible = 0; jeu.focus = null;
}
function eclairPhoto(g) { const u = jeu.flashFin ? 1 - (jeu.t - jeu.flashFin) / 0.9 : 0; if (u > 0) { g.globalAlpha = Math.ceil(u * 5) / 5; g.fillStyle = '#ffffff'; g.fillRect(0, 0, L, HS); g.globalAlpha = 1; } }

// Une partie terminée rouvre sur la photo.
function rouvrirFin() { jeu.mode = 'fin'; jeu.finEtape = 'photo'; jeu.finT0 = jeu.t; jeu.flashFin = 0; jeu.tilt = jeu.tiltCible = 0; jeu.gouter = jeu.gateau = false; }

// ------------------------------------------------------------------ après la photo : on la retourne, puis le générique
const LIGNES_PAGE = 15;
function pagesMot() {
  if (pagesMot.p) return pagesMot.p;
  const l = MOT_DE_PAPA.trim().split('\n').flatMap(p => p.trim() ? Police.lignes(p.trim(), 262) : ['']), p = [];
  while (l.length) { const c = l.splice(0, LIGNES_PAGE); while (c.length && !c[0]) c.shift(); if (c.length) p.push(c); }
  return pagesMot.p = p;
}
const TOUR = 0.7;
function dessinerFin(g) {
  const s = jeu.t - jeu.finT0, e = jeu.finEtape;
  if (e === 'generique') return dessinerGenerique(g, s);
  g.fillStyle = '#1b1230'; g.fillRect(0, 0, L, H);
  const u = e === 'mot' && !jeu.finPage ? Math.min(1, s / TOUR) : 1, dos = e === 'mot' && u >= 0.5, k = e === 'mot' ? Math.abs(Math.cos(u * Math.PI)) : 1;
  const w = Math.max(2, Math.round(312 * k)), x = Math.round((L - w) / 2); g.fillStyle = '#0b0714'; g.fillRect(x + 3, 7, w, 222); g.fillStyle = dos ? '#f4e6c4' : '#fffaf0'; g.fillRect(x, 4, w, 222);
  if (!dos) {
    const i = img.photofin; g.drawImage(i, 0, 0, i.width, 200, x + Math.round(4 * k), 8, Math.round(304 * k), 200);
    if (k > 0.95) encre(g, 'La première photo de dahu qui n’est pas floue.', L / 2, 211, '#5a3a66');
    const v = jeu.flashFin ? 1 - s / 1.6 : 0; if (e === 'photo' && v > 0) { g.globalAlpha = Math.ceil(v * 8) / 8; g.fillStyle = '#ffffff'; g.fillRect(0, 0, L, H); g.globalAlpha = 1; }
  } else if (k > 0.95) {
    const p = pagesMot()[jeu.finPage || 0], h = Math.max(13, Math.min(16, Math.floor(208 / p.length))), y0 = 4 + Math.round((222 - p.length * h) / 2);
    p.forEach((l, n) => { const v = s - (jeu.finPage ? 0.1 : TOUR) - n * 0.35; if (v > 0) encre(g, l.slice(0, Math.ceil(v * 60)), 28, y0 + n * h + 3, '#2c3f8f', false); });
  }
  if (s > (e === 'photo' ? 3 : finMotEcrit()) && Math.floor(jeu.t * 2) % 2) texte(g, e === 'photo' ? 'Touche la photo pour la retourner' : jeu.finPage + 1 < pagesMot().length ? 'Touche pour lire la suite' : 'Touche pour le générique', L / 2, 230, '#fff27a');
}
const finMotEcrit = () => TOUR + pagesMot()[jeu.finPage || 0].length * 0.35 + 1;
function encre(g, t, x, y, c, centre = true) { const i = Police.image(t, c, null); g.drawImage(i, Math.round(centre ? x - i.width / 2 : x - 1), Math.round(y - 4)); }
function lignesGenerique() { return lignesGenerique.l || (lignesGenerique.l = (GENERIQUE.trim() + '\n\nTemps de jeu : {TEMPS}').split('\n').map(l => l.startsWith('#') ? [l.slice(1).trim(), 2] : [l.trim(), 1])); }
function dessinerGenerique(g, s) {
  const l = lignesGenerique(), total = l.reduce((t, x) => t + (x[1] === 2 ? 24 : 15), 0), course = total + 14, y0 = 158 - Math.min(s * 22, course);
  g.drawImage(img['vue-titre'], 0, 0); VIE.titre(g); g.fillStyle = 'rgba(18,9,28,0.62)'; g.fillRect(0, 0, L, H); let y = y0; g.save(); g.beginPath(); g.rect(0, 0, L, 152); g.clip();
  for (const [t, k] of l) { if (t && y > -30 && y < H + 10) texte(g, t.replace('{TEMPS}', duree(etat && etat.temps)), L / 2, y, k === 2 ? '#ffd23f' : '#ffffff', { k: k === 2 && Police.largeur(t) * 2 < L - 10 ? 2 : 1 }); y += k === 2 ? 24 : 15; }
  g.restore(); jeu.finGenerique = s * 22 >= course;
  // Le dahu traverse l'écran. Tout droit.
  const x = (s * 24) % 460 - 70, i = img['dahu-droit']; g.save(); g.translate(Math.round(x), H - 84 - Math.round(Math.abs(Math.sin(jeu.t * 8)) * 3)); g.scale(-1, 1); g.globalAlpha = jeu.finGenerique ? 1 : 0.95; g.drawImage(i, -45, 0); g.restore(); g.globalAlpha = 1;
  if (jeu.finGenerique && Math.floor(jeu.t * 2) % 2) texte(g, 'Touche l’écran', L / 2, 230, '#b9a6e0');
}
function toucherFin() {
  const s = jeu.t - jeu.finT0, e = jeu.finEtape;
  if (e === 'photo') { if (s < 2) return; Son.feuille(); jeu.finEtape = 'mot'; jeu.finPage = 0; jeu.finT0 = jeu.t; return; }
  if (e === 'mot') {
    if (s < finMotEcrit() - 0.8) { if (s > TOUR) jeu.finT0 = jeu.t - finMotEcrit(); return; }      // un premier toucher affiche tout le texte
    Son.clic(); jeu.finT0 = jeu.t; if (jeu.finPage + 1 < pagesMot().length) jeu.finPage++; else jeu.finEtape = 'generique'; return;
  }
  if (s > 2 && jeu.finGenerique) { Son.clic(); jeu.finGenerique = false; versTitre(); }
}
