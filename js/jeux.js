'use strict';
// Décor 6 : la salle de jeu, sous les toits. C'est là que commence l'acte 3, et qu'on voit enfin le dahu.
// Le dahu tombe quand la maison penche à gauche, et tient debout quand elle penche à droite. Il s'enferme dans la chambre de papa,
// une chaise sous la poignée. Pour la faire tomber, il faut tout faire trembler : la machine à laver, une chaussure de rando dedans.
// Mais elle n'a plus de hublot. Celui du couloir est rond : il roule tout seul, si on fait pencher la maison du bon côté, trois fois.

OBJETS.chaussure = { nom: 'la chaussure de rando', texte: 'La chaussure de rando de papa. Pointure 43, poids 43 kilos. Il y a encore un bout de montagne dessous.', partout: 'On ne pose pas une chaussure sale là-dessus. Enfin, moi non. Papa, oui.',
  avec: { telecommande: 'Je préfère appuyer avec le doigt.', cocotte: 'Une chaussure à la cocotte. Même en Chartreuse, ça ne se fait pas.' } };
OBJETS.chaussurepropre = { nom: 'la chaussure propre', texte: 'Elle sent la lavande, et elle a RÉTRÉCI. Il faudrait un tout petit pied pour la mettre. Ou un sabot.', partout: 'Non. Elle est propre, maintenant. Je la garde pour quelqu’un.',
  avec: { plan: 'Sur le plan, le dahu a deux pattes trop courtes. Et moi, j’ai une petite chaussure avec une grosse semelle. ... Hmm.' } };

Object.assign(AVEC_BAGHEERA, {
  chaussure: () => conversation(['bagheera', 'Quarante-trois. Boue séchée. Odeur de vache. C’est ton père. L’affaire est close.']),
  chaussurepropre: () => conversation(['bagheera', 'On a lavé les preuves. Du beau travail. Garde-la. Je sens qu’elle attend son pied.']),
});
Object.assign(AVEC_CACAHOUETE, {
  chaussure: () => conversation(['cacahouete', 'Mmmh, ça sent le fromage !'], ['albane', 'C’est l’odeur des pieds de papa.'], ['cacahouete', 'Papa a des pieds en fromage ?!']),
  chaussurepropre: () => conversation(['cacahouete', 'Elle ne sent plus le fromage. Elle est gâchée.']),
});

const DAHU_X = 222, MACHINE = [607, 129], HUBLOT_JEUX = [118, 164];
const dahuCouche = () => jeu.tiltCible < 0;
PERSOS.dahu.tete = (avant => () => jeu.gros ? [jeu.camX + 190, 108] : etat.salle !== 'jeux' ? avant() : f('dahuFui') || jeu.dahuCourt ? [446, 60] : dahuCouche() ? [210, 120] : [DAHU_X, 92])(PERSOS.dahu.tete);
PERSOS.papa.tete = (avant => () => etat.salle === 'jeux' ? [jeu.camX + 120, 150] : avant())(PERSOS.papa.tete);

// La porte de la chambre de papa, avec la chambre derrière.
const PORTE_JEUX = { q: [[425, 37], [466, 42], [466, 154], [425, 154]], gonds: 'd', vue: g => g.drawImage(img['papa-vue'], 112, 22, 60, 165, 424, 36, 43, 118) };
const dahuCourtK = () => jeu.dahuCourt ? ouvrant(jeu.t - jeu.dahuCourt, 0.95, 2.4) : 0;
function dessinDahu(g, x, y) {
  const parle = bouche('dahu'); if (bascule(g, 'dahu', dahuCouche(), x, y, ['dahu', 3, 5], ['dahu-tombe', 1, 8])) return;
  if (dahuCouche()) { ombre(g, x, y, 42); return lutin(g, parle ? 'dahu-crie' : 'dahu-tombe', x + (parle ? 0 : 1), y + 8); }
  ombre(g, x + 4, y, 24); lutin(g, parle ? 'dahu-parle' : 'dahu', x + (parle ? 0 : 3), y + 5);
}

// ------------------------------------------------------------------ le hublot qui roule. Chaque étape : [x, y, durée, hauteur du saut, taille]
async function roulerHublot(chemin, image = 'hublot', bord = 0) {       // bord : là-haut, tout petit, il passe derrière la bibliothèque
  let [x, y, , , k = 1] = chemin[0]; const e = { type: 'hublot', t0: jeu.t, duree: 60, a: 0 }; jeu.hublotRoule = true;
  e.dessin = g => { const i = img[image]; g.save(); if (bord && k < 0.5) { g.beginPath(); g.rect(bord - Math.round(jeu.camX), 0, L, HS); g.clip(); } g.translate(Math.round(x - jeu.camX), Math.round(y)); g.scale(k, k); g.rotate(Math.round(e.a * 4) / 4); g.drawImage(i, -Math.round(i.width / 2), -Math.round(i.height / 2)); g.restore(); };
  jeu.effets.push(e);
  for (const [x1, y1, ms, saut = 0, k1 = 1] of chemin.slice(1)) {
    const x0 = x, y0 = y, k0 = k, t = jeu.t; let u;
    while (!jeu.passe && (u = (jeu.t - t) * 1000 / ms) < 1) {
      const av = x; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * saut; k = k0 + (k1 - k0) * u; e.a += (x - av) / 21; jeu.focus = x; if (!saut) Son.hublot(); await attendre(16);
    }
    x = x1; y = y1; k = k1; if (saut) { Son.toc(); jeu.secousse = 1; }
  }
  jeu.effets = jeu.effets.filter(z => z !== e); jeu.hublotRoule = false; jeu.focus = null;
}
// 1. Le couloir : il descend de la cave à vin et file vers la droite.
async function pousserHublot() {
  if (!f('motMachine')) return alb('Trop lourd pour l’instant. Mais un hublot, ça sert TOUJOURS, dans les histoires.');
  if (!f('hublotVu')) {
    drapeau('hublotVu'); await alb('Rond. Solide. Étanche. Papa cherche un hublot partout, et il dort au-dessus du fromage.', 'surprise');
    await alb('Je le soulève... Hnnnng ! ... Non. Il pèse autant que le bateau.', 'hausse');
  }
  if (f('pente') > 0) { await alb('Mais il est ROND. Et la maison penche vers la droite. Une petite poussée...', 'tend'); return hublotVersPalier(); }
  return alb('Trop lourd à porter. Mais il est ROND. Si la maison penchait vers le palier, il irait tout seul.', 'pense');
}
async function hublotVersPalier() {
  const c = cacaX(); await roulerHublot([[104, 90], [140, 92, 350], [156, 182, 420, 10], [c - 26, 182, 420], [c + 34, 182, 620, 78], [352, 182, 700]]); drapeau('hublotPalier');
  await conversation(['cacahouete', 'UN BEIGNET GÉANT !'], ['albane', 'C’est un hublot !', 'surprise'], ['cacahouete', 'REVIENS, BEIGNET !'], ['albane', 'Il a filé jusqu’au palier. Pour une fois que cette maison travaille à ma place.', 'gagne']);
}
// 2. Le palier : il remonte l'escalier, parce que la maison penche de l'autre côté.
async function hublotVersJeux() {
  await roulerHublot([[250, 180], [204, 172, 650], [190, 150, 330, 16, 0.85], [176, 132, 330, 14, 0.7], [168, 112, 330, 12, 0.55], [176, 88, 330, 10, 0.4], [134, 84, 620, 0, 0.36]], 'hublot', 145); drapeau('hublotHaut'); Son.badaboum(); await attendre(500);
  await conversation(['albane', 'Il a REMONTÉ l’escalier. Tout seul.', 'surprise'], ['albane', 'Je ne suis pas sûre que ce soit possible. Mais c’est fait.', 'hausse']);
}
// 3. La salle de jeu : il traverse la pièce et se visse tout seul.
async function hublotVersMachine() {
  await alb('Le hublot ! Il roule ! Vers la droite ! Vers la MACHINE !', 'surprise');
  await roulerHublot([[...HUBLOT_JEUX], [330, 164, 1100], [556, 164, 1000], [...MACHINE, 420, 24, 0.78]]);
  drapeau('hublotMis'); Son.clonk(); jeu.secousse = 3; jeu.focus = 560; await attendre(700);
  await alb('CLONK. Pile dans le trou. Papa a mis trois mois à ne pas réparer cette machine. Moi, trois coups de télécommande.', 'gagne'); jeu.focus = null;
}

// Le store : une lame sur deux laisse voir la chambre quand la maison penche à gauche.
function grosStore(g) {
  g.drawImage(img['papa-vue'], 0, 0);
  const p = bouche('dahu'), s = jeu.parole && jeu.parole.qui === 'dahu' ? Math.round(Math.sin(jeu.t * 22)) : 0; g.drawImage(img[p ? 'dahu-crie-grand' : 'dahu-tombe-grand'], 64 + (p ? 0 : 1), 102 + s);
  for (let y = 6; y < HS; y += 23) { g.fillStyle = '#1a0d10'; g.fillRect(0, y - 1, L, 7); g.fillStyle = '#7a3f22'; g.fillRect(0, y, L, 5); g.fillStyle = '#a65c30'; g.fillRect(0, y, L, 1); }
  g.fillStyle = '#1a0d10'; for (const x of [70, 250]) g.fillRect(x, 0, 1, HS);
  g.fillStyle = '#3a1a12'; g.fillRect(0, 0, 9, HS); g.fillRect(L - 9, 0, 9, HS); g.fillRect(0, 0, L, 6); g.fillStyle = '#8a4a26'; g.fillRect(2, 0, 5, HS); g.fillRect(L - 7, 0, 5, HS);
}

// Le tourne-disque de papa est peint dans le décor, sur la commode. En marche : le disque tourne, et les notes s'envolent.
function dessinTourneDisque(g) {
  const d = jeu.disque; if (!d) return; const x = Math.round(159 - jeu.camX), s = jeu.t - d.t0, a = s * 7;
  g.fillStyle = '#17111b'; for (let i = -3; i <= 3; i++) { const w = [12, 11, 8, 4][Math.abs(i)]; g.fillRect(x - w, 97 + i, 2 * w + 1, 1); }
  g.fillStyle = '#6a6272'; for (const k of [0.3, 0.6, Math.PI + 0.3, Math.PI + 0.6]) g.fillRect(Math.round(x + Math.cos(a + k) * 8.5), Math.round(97 + Math.sin(a + k) * 2), 2, 1);
  g.fillStyle = '#e0452e'; g.fillRect(x - 3, 97, 7, 1); g.fillRect(x - 2, 96, 5, 3); g.fillStyle = '#ffe2b8'; g.fillRect(x + Math.round(Math.cos(a) * 2), 97, 1, 1);
  const v = d.glisse ? borne((jeu.t - d.glisse) / 0.35, 0, 1) : 0; g.fillStyle = '#e6dcd8'; for (let i = 0; i <= 8; i++) g.fillRect(Math.round(x + 14 - i * (1 + v * 0.8)), 95 + Math.round(i * 0.4), 1, 1);
  if (!d.glisse) for (let i = 0; i < 3; i++) {      // des doubles croches
    const u = (s * 0.5 + i / 3) % 1, X = Math.round(x - 14 + i * 11 + Math.sin(u * 7 + i) * 4), Y = Math.round(82 - u * 40), N = o => { for (const [a, b, w, h] of [[2, -8, 8, 2], [2, -8, 1, 7], [9, -8, 1, 7], [0, -2, 3, 3], [7, -2, 3, 3]]) g.fillRect(X + a - o, Y + b - o, w + 2 * o, h + 2 * o); };
    g.fillStyle = '#171022'; N(1); g.fillStyle = ['#ffe36b', '#8fe0ff', '#ff9ad0'][i]; N(0);
  }
}
// Albane danse. La maison penche : l'aiguille finit toujours par glisser.
async function mettreDisque() {
  await alb('Un disque de papa. Je pose l’aiguille tout doucement...', 'tend');
  const avant = jeu.musique; jeu.musique = ''; jeu.disque = { t0: jeu.t }; Son.disque(); hero.pose = 'attrape'; await attendre(700);
  const penche = !!f('pente'), pas = ['gagne', 'baisse', 'gagne', 'surprise'];
  try {
    for (let i = 0; i < 9 && !jeu.passe; i++) { hero.pose = pas[i % 4]; hero.dir = i % 4 < 2 ? 1 : -1; await attendre(480); }
    if (penche) { jeu.disque.glisse = jeu.t; Son.rayure(); hero.pose = 'surprise'; } await attendre(600);
  } finally { jeu.disque = null; jeu.musique = avant; hero.dir = 1; }
  if (penche) await alb('SCRRRTCH. L’aiguille a glissé. Les disques n’aiment pas les pentes.', 'hausse'); else await alb('Il est allé jusqu’au bout ! Une maison droite, c’est aussi fait pour danser.', 'gagne');
  if (f('dahuFui') && !f('porteLibre')) await conversation(['dahu', hasard(['Remets le début ! ... Enfin, je veux dire : SILENCE !', 'Mon sabot bat la mesure tout seul. C’est un piège ?', 'Je ne danse PAS. C’est la chaise qui bouge.'])]);
}

SALLES.jeux = {
  image: 'jeux', musique: 'jeux', ambiance: 'jeux', largeur: 639, solX: [40, 600],
  sol: x => [x < 95 ? 180 : x < 320 ? 168 : x < 555 ? 164 : 176, 208],
  penche: p => basculeJeux(p),
  acteurs: () => f('dahuFui') || jeu.dahuCourt ? [] : [{ y: 186, d: g => dessinDahu(g, DAHU_X, 186) }],
  dessin: g => {
    const X = x => Math.round(x - jeu.camX); dessinTourneDisque(g);
    if (f('rideauOuvert')) {
      g.drawImage(img['jeux-rideau'], X(558), 0); const v = jeu.machine || 0, dx = v ? Math.round(Math.sin(jeu.t * 47) * v) : 0, dy = v ? -Math.round(Math.abs(Math.sin(jeu.t * 31)) * v) : 0;
      if (v) { g.fillStyle = '#4a2a2a'; g.fillRect(X(586), 97, 40, 62); g.drawImage(img['jeux-rideau'], 29, 97, 39, 61, X(587) + dx, 97 + dy, 39, 61); }
      const mx = X(MACHINE[0]) + dx, my = MACHINE[1] + dy;
      if (f('chaussureMise')) {
        if (f('hublotMis')) { g.fillStyle = '#2b5566'; disque(g, mx, my, 11); }
        g.save(); g.translate(mx, my); if (v) g.rotate(Math.round(jeu.t * 14) * 0.785); g.drawImage(img.chaussure, -8, -7, 17, 16); g.restore();
        if (f('hublotMis')) { g.fillStyle = '#e9fbff'; g.fillRect(mx - 7, my - 7, 4, 2); g.fillRect(mx - 8, my - 5, 2, 3); }
      }
      if (f('hublotMis')) g.drawImage(img['hublot-machine'], mx - 17, my - 17);
      if (!f('hublotMis')) g.drawImage(img['jeux-mot'], X(587), 107);      // le mot de papa
    }
    if (dahuCouche() && !f('porteLibre')) g.drawImage(img['jeux-store'], X(346), 44);
    if (dahuCourtK()) porteOuverte(g, PORTE_JEUX, dahuCourtK());
    if (f('porteLibre') && jeu.t - (jeu.porteT0 || -9) < 0.3) porteOuverte(g, PORTE_JEUX, borne((jeu.t - jeu.porteT0) / 0.3, 0.05, 1));
    else if (f('porteLibre')) {
      g.save(); g.beginPath(); [[425, 37], [466, 42], [466, 154], [425, 154]].forEach(([x, y], i) => i ? g.lineTo(X(x), y) : g.moveTo(X(x), y)); g.closePath(); g.clip();
      g.drawImage(img['papa-vue'], 112, 22, 60, 165, X(424), 36, 43, 118); g.fillStyle = '#12091c'; g.fillRect(X(459), 36, 8, 120); g.fillStyle = '#77806a'; g.fillRect(X(460), 36, 6, 120); g.restore();
    }
    if (f('dahuFui')) { g.drawImage(img['telecommande-cassee'], X(241), 172); for (let i = 0; i < 3; i++) { const u = (jeu.t * 0.35 + i / 3) % 1; g.fillStyle = u < 0.6 ? '#d8cfe0' : '#a89ab8'; g.fillRect(X(253 + Math.sin(u * 7 + i) * 3), Math.round(172 - u * 22), 2, 2); } }
    if (f('hublotHaut') && !f('hublotMis') && !jeu.hublotRoule) { ombre(g, HUBLOT_JEUX[0], 186, 16); g.drawImage(img.hublot, X(HUBLOT_JEUX[0] - 22), HUBLOT_JEUX[1] - 22); }
  },
  entree: async () => {
    if (f('dahuFui')) { if (f('hublotHaut') && !f('hublotHautVu')) { drapeau('hublotHautVu'); await alb('Le hublot m’attendait en haut. Il a écrasé le coin du tapis, et il n’y avait même pas de tapis.', 'hausse'); } return; }
    jeu.musique = 'dahu';
    try {
      await allerVers(124, 190); hero.dir = 1; jeu.focus = 190; await attendre(300);
      await conversation(['dahu', 'Ne regarde pas ! Je suis en position de repos TACTIQUE !'], ['albane', 'C’est vous... C’est VOUS, le dahu ?!', 'surprise'], ['dahu', 'LE dahu. L’unique. Le génial. ... Tu pourrais me relever ?'], ['albane', 'Non.', 'croise'], ['dahu', 'Même un tout petit peu ?'],
        ['albane', 'Vous êtes tombé parce que la maison penche du côté de vos pattes courtes !', 'explique'], ['dahu', 'Elles ne sont PAS courtes ! Elles sont en avance sur la pente !'],
        ['albane', 'Remettez la maison à plat, et je vous aide.', 'face'], ['dahu', 'À PLAT ?! Comme GRENOBLE ?! Plutôt manger des tongs !'], ['dahu', 'Et un génie a toujours une DEUXIÈME télécommande.']);
      Son.cran(); drapeau('pente', 4); await attendre(250); boumGeneral(4); hero.pose = 'surprise'; await attendre(1600);
      await conversation(['dahu', 'Ha ! DEBOUT ! Contemple ! Quel port de tête !'], ['albane', 'Vous avez une clé autour du cou. En forme de sabot...', 'pense'], ['dahu', 'Quelle clé ? Il n’y a pas de clé ! Adieu !']);
      jeu.dahuCourt = jeu.t; Son.fuite();
      jeu.effets.push({ type: 'dahu', t0: jeu.t, duree: 2.1, dessin: (g, s) => {
        const x = DAHU_X + 282 * s / 2.05, v = borne((x - 340) / 100, 0, 1), y = 186 - 29 * v * v * (3 - 2 * v), va = () => { ombre(g, x, y, 24); lutin(g, 'dahu-court', x, y + 4 - Math.round(Math.abs(Math.sin(s * 11)) * 9)); };
        if (x > 400) parLaPorte(g, PORTE_JEUX, dahuCourtK(), va); else va();
      } });
      jeu.focus = 400; await attendre(2050); drapeau('dahuFui'); jeu.dahuCourt = false; Son.porte(); jeu.secousse = 2; await attendre(700);
      await conversation(['dahu', 'Et je bloque la porte ! Avec une CHAISE ! Personne n’a jamais vaincu une chaise !']);
    } finally { jeu.musique = null; }
    jeu.focus = null;
    await conversation(['albane', 'Il s’est enfermé dans la chambre de papa.', 'croise'], ['albane', 'Et cette clé... Sur ma télécommande, la position « À PLAT » est fermée par une serrure en forme de SABOT !', 'surprise'], ['albane', 'Il me faut cette clé. Donc, il faut que j’ouvre cette porte.', 'pense']);
  },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [[0, 0, 400, 44], [0, 44, 160, 44]], regarder: 'Le plafond penchait déjà avant. C’est le seul à ne pas avoir remarqué la différence.', prendre: 'Je l’ai déjà assez pris sur la tête, merci.', parler: 'Tu pourrais te pousser un peu ? ... Je grandis, moi.' },
    { id: 'velux', nom: 'le velux', zone: [[186, 38, 100, 34], [165, 60, 60, 21], [250, 16, 48, 30]], regarder: 'Le velux. Quand il neige, on ne voit plus rien, et c’est le meilleur endroit du monde.', prendre: 'Si je l’ouvre, tous les jouets partent en voyage.', parler: 'Il fait quel temps, là-haut ? ... De travers.' },
    { id: 'bas', fleche: [30, 146, 'gauche'], nom: 'l’escalier vers le palier', zone: [6, 97, 55, 78], pos: [62, 186, -1], sortie: () => changerSalle('palier', 178, 188, 1) },
    { id: 'radiateur', nom: 'le radiateur', zone: [72, 102, 30, 56], pos: [92, 184, 1, 'dos'], regarder: 'Le radiateur. Il fait « glou » la nuit. Maintenant, je me demande si c’était vraiment lui.', prendre: 'Il est vissé au mur. Comme un radiateur, quoi.', parler: 'Le dahu ? Vous êtes aussi dans le chauffage ? ... « Glou. »' },
    { id: 'fauteuilbrun', nom: 'le fauteuil en cuir', zone: [102, 105, 52, 53], pos: [128, 178, 1, 'dos'], regarder: 'Le vieux fauteuil. Il a avalé quatre télécommandes et un dé. Il garde tout.', prendre: async () => { Son.fouille(); await alb('Je plonge la main entre les coussins... Un dé. Il dit « six ». Je le remets, il porte chance à quelqu’un.'); }, parler: 'Rends le dé, et personne ne sera blessé.' },
    { id: 'commode', nom: 'la commode', zone: [134, 104, 62, 46], pos: [166, 176, 1, 'dos'], regarder: 'La commode aux déguisements. Un pirate, deux sorcières et une tortue. La tortue, c’était papa.', prendre: async () => { Son.fouille(); if (f('revueLue') && !f('moustachePrise')) { drapeau('moustachePrise'); await gagner('moustache'); return alb('Une moustache de grand reporter ! Enfin, de pirate. Mais ça ira.', 'gagne'); } await alb(f('moustachePrise') ? 'Il reste une cape et un nez rouge. Un reporter avec un nez rouge, ce serait moins sérieux.' : 'Une moustache, une cape, un nez rouge... Je pourrais entrer déguisée en facteur. Mais il n’ouvrirait pas non plus au facteur.'); }, parler: 'Sors de là, la tortue, je t’ai reconnue.' },
    { id: 'jeuxsociete', nom: 'les jeux de société', zone: [180, 93, 13, 12], petit: true, pos: [166, 176, 1, 'dos'], regarder: 'Des jeux de société. Il manque une pièce dans chaque boîte. C’est une règle de la nature.', prendre: 'Jouer maintenant ? Avec le dahu ? Il tricherait. Et il bouderait en perdant.', parler: 'C’est à qui de jouer ?' },
    { id: 'tournedisque', nom: 'le tourne-disque', zone: [137, 80, 43, 25], petit: true, pos: [200, 180, -1, 'dos'], vivant: true, regarder: 'Le tourne-disque de papa. Un téléphone qui ne fait que la musique, et qui pèse huit kilos.', prendre: () => mettreDisque(), parler: 'Tu connais quelque chose de ce siècle ? ... Il tourne autour de la question.' },
    { id: 'djembe', nom: 'le djembé', zone: [52, 122, 33, 49], pos: [96, 186, -1], vivant: true, regarder: 'Le djembé. Papa en joue très bien. C’est papa qui le dit.', prendre: async () => { Son.djembe(); await attendre(700); if (f('dahuFui') && !f('porteLibre')) await conversation(['dahu', hasard(['C’est une déclaration de guerre ?', 'Moins fort ! Ma chaise est sensible !', 'En rythme, au moins !'])]); else await alb('Poum tac tac. Je me sens déjà plus courageuse.', 'gagne'); }, parler: 'Poum ? ... Poum.' },
    { id: 'garage', nom: 'le garage', zone: [193, 110, 41, 43], pos: [196, 176, 1, 'dos'], regarder: 'Le garage de mon enfance. La rampe jaune descend en rond. Avec la pente, c’est devenu un grand huit.', prendre: 'Le garage de toutes mes voitures. Il affiche complet depuis 2020.', parler: 'Une place pour un dahu ? ... Trop large.' },
    { id: 'briques', nom: 'la caisse de briques', zone: [230, 122, 31, 31], pos: [246, 176, 1, 'dos'], regarder: 'Les briques. Le seul jouet qui se défend tout seul, la nuit, pieds nus.', prendre: async () => { Son.fouille(); await alb('Je pourrais construire une porte. Mais j’en ai déjà une, et elle est fermée.'); }, parler: 'Qui a mordu mon pied dimanche ? ... Personne ne se dénonce.' },
    { id: 'fauteuilgris', nom: 'le fauteuil gris', zone: [256, 106, 56, 57], pos: [290, 180, 1, 'dos'], regarder: 'Le fauteuil gris. On s’assoit pour cinq minutes, et on se relève en cours moyen.', prendre: 'Il n’a pas de bras. Il ne peut pas m’aider à le porter.', parler: 'Tu as tout vu, toi ? ... Il reste de mousse.' },
    { id: 'meuble', nom: 'le meuble blanc', zone: [300, 104, 112, 50], pos: [356, 172, 1, 'dos'], regarder: 'Les vieux disques de papa, et mes bandes dessinées. Ils ont tous glissé du même côté. On dirait qu’ils écoutent à la porte.', prendre: 'Un disque de papa ? La dernière fois, il a dansé. Je ne suis pas prête.', parler: 'Vous entendez ce qu’il fait, à côté ? ... Ils font les sourds. Pour des disques.' },
    { id: 'imprimante', nom: 'l’imprimante', zone: [305, 82, 36, 23], petit: true, pos: [324, 170, 1, 'dos'], regarder: 'L’imprimante du crime. Il reste un poil marron dans le bac à papier.', prendre: async () => { Son.imprimante(); await attendre(1400); await alb('Elle imprime toute seule ! « Plus d’encre bleue. » Même elle, elle est en panne de mer.'); }, parler: 'Tu travailles pour lui ? ... Elle clignote. Elle ment.' },
    { id: 'ukulele', nom: 'le ukulélé', zone: [345, 87, 43, 17], petit: true, pos: [364, 170, 1, 'dos'], vivant: true, regarder: 'Le ukulélé. Quatre cordes, dont deux d’accord. Mais pas entre elles.', prendre: async () => { hero.pose = 'attrape'; Son.ukulele(); await attendre(900); if (f('dahuFui') && !f('porteLibre')) await conversation(['dahu', 'Ma troisième corde est trop basse.'], ['albane', 'VOTRE troisième corde ?', 'hausse'], ['dahu', 'J’ai joué un peu. Hier. Elle m’ennuyait, cette maison.']); else await alb('Dling. Joli. Faux, mais joli.'); }, parler: 'Une chanson ? ... Il n’a pas la tête à ça. Enfin si, justement. Que la tête.' },
    { id: 'tambourin', nom: 'le tambourin', zone: [389, 95, 20, 10], petit: true, pos: [388, 170, 1, 'dos'], regarder: 'Un tambourin. On le secoue, il fait du bruit. C’est un peu le Cacahouète des instruments.', prendre: async () => { Son.tambourin(); await attendre(400); await alb('Tching. Ça tremble un tout petit peu. Il me faudrait la même chose, en ÉNORME.', 'pense'); }, parler: 'Tching ? ... Tching.' },
    { id: 'store', nom: 'la fenêtre de la chambre de papa', zone: [345, 44, 53, 45], pos: [372, 170, 1, 'dos'], vivant: true, regarder: () => espionner(), prendre: () => espionner(), parler: () => f('porteLibre') ? alb('Il ne répond plus. Il se cache.') : conversation(['albane', 'Je sais que vous êtes là !'], ['dahu', 'Non !']),
      avec: { chaussure: 'Jeter une chaussure dans une vitre ? Je veux sauver le goûter, pas en être privée.' } },
    { id: 'porte', fleche: [446, 132, 'haut'], nom: 'la porte de la chambre de papa', zone: [420, 30, 51, 125], pos: [444, 172, 1, 'dos'], vivant: true,
      get sortie() { return f('porteLibre') ? () => changerSalle('papa', 264, 190, -1) : undefined; },
      regarder: () => f('chaiseVue') ? alb('La porte. Juste derrière, il y a une chaise coincée sous la poignée. Si la chaise tombe, la porte s’ouvre.') : alb('La porte de la chambre de papa. Elle est fermée, et elle a un dahu derrière. Ce n’est pas comme ça, d’habitude.'),
      prendre: async () => { Son.toquer(); await attendre(300); await alb('Je pousse... je pousse... Elle bouge d’un millimètre, et elle revient.'); await conversation(['dahu', hasard(['Ma chaise te salue !', 'Occupé !', 'Il n’y a personne ! Surtout pas moi !'])]); if (!f('chaiseVue')) await alb('Je voudrais bien voir ce qu’il fabrique, là-dedans. Il y a une petite fenêtre, au-dessus du meuble.', 'pense'); },
      parler: () => parlerDahuPorte(), avec: { chaussure: 'Je tape avec la chaussure. Toc. Toc. ... « Je n’ai besoin de rien ! » Il croit que je vends des chaussures.' } },
    { id: 'drap', nom: 'les grands tissus', zone: [482, 40, 80, 107], pos: [520, 176, 1, 'dos'], regarder: 'En haut, des vagues noires et blanches. En bas, un soleil avec une étoile. On peut partir en voyage sans mettre de chaussures.', prendre: 'C’est accroché avec l’amour de papa. Et onze punaises.', parler: 'C’est loin, la mer ? ... Il ondule un peu. C’est oui.' },
    { id: 'lampes', nom: 'les lampes', zone: [[487, 28, 22, 13], [536, 28, 22, 13]], petit: true, regarder: 'Deux lampes en demi-lune. À elles deux, elles font une lune entière.', prendre: 'On ne touche pas aux ampoules. C’est chaud, et c’est la lune.', parler: 'Bonsoir. ... Ah non, il fait jour. Pardon.' },
    { id: 'rideau', nom: 'le rideau rouge', zone: [563, 18, 74, 154], si: () => !f('rideauOuvert'), pos: [566, 184, 1], vivant: true,
      regarder: () => alb('Un grand rideau rouge, comme au théâtre. Ici, la pièce s’appelle « Le Linge ». Elle se joue tous les jours.'), prendre: () => ouvrirRideau(), parler: 'Trois coups... Poum. Poum. Poum. Et maintenant, mesdames et messieurs...' },
    { id: 'etagere', nom: 'l’étagère du linge', zone: [569, 46, 19, 108], si: () => f('rideauOuvert'), pos: [566, 184, 1], regarder: 'Des serviettes pliées, un carton et un panier. C’est l’endroit le mieux rangé de la maison. Ça ne durera pas.', prendre: async () => { if (f('dahuReve') && !f('appareilPris')) { Son.fouille(); drapeau('appareilPris'); await gagner('appareil'); return alb('Dans le carton : le vieil appareil photo de papa ! Celui qui crache la photo tout de suite. Il en reste UNE.', 'gagne'); } await alb(f('appareilPris') ? 'Dans le panier, il y a onze chaussettes. Aucune n’a de sœur.' : 'Dans le panier, onze chaussettes. Aucune n’a de sœur. Dans le carton, un vieil appareil photo. Je n’ai personne à photographier.'); }, parler: 'Elles sont où, les autres chaussettes ? ... C’est une affaire pour Bagheera.' },
    { id: 'seche-linge', nom: 'le sèche-linge', zone: [588, 44, 37, 53], si: () => f('rideauOuvert'), pos: [576, 184, 1], regarder: 'Le sèche-linge. On lui confie deux chaussettes, il en rend une. C’est son salaire.', prendre: 'Vide. Enfin, vide et une chaussette. Forcément.', parler: 'Rends les chaussettes.', avec: { chaussure: 'Le sèche-linge, c’est APRÈS. D’abord, la machine à laver.' } },
    { id: 'machine', nom: 'la machine à laver', zone: [586, 97, 40, 61], si: () => f('rideauOuvert'), pos: [572, 184, 1], vivant: true, regarder: () => regarderMachine(), prendre: () => lancerMachine(), parler: 'Tu tournes rond ? ... Plus depuis longtemps.',
      avec: { chaussure: () => mettreChaussure(), chaussurepropre: 'Elle a eu son bain. On va la laisser se remettre.', cocotte: 'Ça, c’est le travail du lave-vaisselle. Chacun son métier.', poele: 'Une poêle en fonte là-dedans ? Je veux faire trembler la maison, pas la démolir.', louche: 'Elle lave le linge. Pas la soupe.', lettre: 'Une lettre de menace, à soixante degrés. Elle deviendrait toute douce. Mais c’est une preuve.', plan: 'Le plan ressortirait en confettis.' } },
    { id: 'mot', nom: 'le mot de papa', zone: [587, 107, 17, 18], petit: true, si: () => f('rideauOuvert') && !f('hublotMis'), pos: [572, 184, 1], regarder: () => lireMot(), prendre: () => lireMot(), parler: 'Papa écrit des mots partout. C’est parce qu’il oublie où il a mis les autres.' },
    { id: 'cassee', nom: 'l’autre télécommande', zone: [239, 170, 22, 21], petit: true, si: () => f('dahuFui'), pos: [226, 192, 1], bas: true, regarder: 'La télécommande de secours du dahu. Elle fume encore. Dessous, c’est écrit : « À usage unique. Comme moi. »', prendre: 'Aïe, c’est chaud ! Elle est fichue. La mienne marche mieux, et elle est plus polie.', parler: 'Repose en paix, petite boîte.' },
    { id: 'hublot', nom: 'le hublot', zone: [HUBLOT_JEUX[0] - 22, 142, 44, 45], si: () => f('hublotHaut') && !f('hublotMis'), pos: [150, 192, -1], vivant: true, regarder: 'Le hublot est arrivé en haut. La machine à laver est à l’autre bout de la pièce, à droite. C’est loin, quand on est en fer.',
      prendre: () => alb('Hnnng... Non. Trop lourd. Mais il est toujours rond. Et la machine est à DROITE.', 'pense'), parler: 'Encore un petit effort. Tu vas avoir un travail.' },
  ],
};

// ------------------------------------------------------------------ la pente change : le dahu tombe ou se relève, le hublot roule
async function basculeJeux(p) {
  if (!f('dahuFui') || f('fini3')) return false;
  if (f('porteLibre')) { if (p > 0) return false; Son.badaboum(); await attendre(1900); await conversation(['dahu', f('ebloui') ? 'Aïe ! Les étoiles ont bougé !' : f('dahuSorti') ? 'Aïe ! Duroc ? DUROC ? Le sol vient encore de monter !' : 'Aïe ! Même dans le placard !']); return true; }
  if (p < 0) {
    Son.badaboum(); jeu.focus = 400; await attendre(2000); const n = (f('chutes') || 0) + 1; drapeau('chutes', n);
    await conversation(['dahu', n === 1 ? 'AÏE ! Ma tête ! Mon dos ! Mon HONNEUR !' : hasard(['Aïe ! Préviens, au moins !', 'Encore ?! C’est du harcèlement de pente !', 'Le parquet et moi, on commence à se connaître.', 'J’avais JUSTE fini de me recoiffer !'])]);
    if (n === 1) await conversation(['albane', 'Pente à gauche : le dahu tombe. Pente à droite : il se relève. C’est noté.', 'gagne'], ['albane', 'Tiens ? Les lames du store se sont ouvertes. On voit à travers, maintenant.', 'surprise']);
    jeu.focus = null; return true;
  }
  if (f('hublotHaut') && !f('hublotMis')) { await hublotVersMachine(); await conversation(['dahu', 'C’était quoi, ce CLONK ?'], ['albane', 'Rien ! Le... le clonk du matin !', 'surprise']); return true; }
  await conversation(['dahu', hasard(['Ah ! Debout ! C’est quand même mieux, pour être génial.', 'Enfin ! Le monde est de nouveau dans le bon sens !', 'Merci ! ... Je n’ai pas dit merci !'])]);
  return true;
}

// ------------------------------------------------------------------ la petite fenêtre
async function espionner() {
  if (f('porteLibre')) return alb(f('fini3') ? 'La chambre de papa. Sans dahu, elle paraît presque rangée.' : f('dahuSorti') ? 'Le dahu attend Jean-Moustache Duroc. Il se recoiffe dans la vitre.' : 'La chambre a l’air vide. Mais il y a une corne qui dépasse du placard.');
  if (!dahuCouche()) {
    await alb('Le store est de l’autre côté, dans la chambre. Les lames sont toutes serrées.');
    await conversation(['dahu', 'Je te vois !'], ['albane', 'Moi aussi !', 'croise'], ['dahu', 'Non, toi, tu ne vois rien ! Les lames pendent de MON côté !']);
    return alb('Elles pendent... Donc, si la maison penchait dans l’autre sens, elles s’ouvriraient.', 'pense');
  }
  await alb('Je monte sur la pointe des pieds, et je regarde entre les lames...', 'attrape');
  jeu.gros = { dessin: grosStore }; Son.clic();
  try {
    await attendre(500);
    if (f('chaiseVue')) return await conversation(['dahu', hasard(['Encore toi ?! Je ne suis pas tombé, je compte les lattes !', 'Ferme ce store ! Je suis en pyjama intérieur !', 'Deux cent douze lattes. Ce parquet est beaucoup trop PLAT.'])], ['albane', 'La chaise est toujours coincée sous la poignée. Il faut que ça TREMBLE.']);
    await conversation(['albane', 'La chambre de papa. C’est un peu en bazar. Donc, tout est normal.'], ['albane', 'Et par terre, il y a un dahu. Ça, c’est moins normal.'], ['dahu', 'QUI EST LÀ ? Je ne suis pas tombé ! J’inspecte le parquet !'],
      ['albane', 'Je vois la porte, au fond. Il a coincé une chaise sous la poignée.'], ['dahu', 'Ma chaise est IMBATTABLE ! Elle ne bougerait que si toute la maison se mettait à trembler !'], ['dahu', '... Je n’aurais pas dû dire ça.']);
    drapeau('chaiseVue');
  } finally { jeu.gros = null; }
  await alb('Faire trembler la maison. Très fort. Juste à côté de cette porte.', 'pense');
}
async function parlerDahuPorte() {
  await conversation(['albane', 'Monsieur le dahu ?'], ['dahu', hasard(['Il est sorti !', 'Professeur dahu !', 'Laissez un message après le bêlement.'])]);
  for (;;) {
    const c = await choisir(['Ouvrez cette porte !', 'Pourquoi vous détestez tant Grenoble ?', 'C’est quoi, cette clé autour de votre cou ?', 'Je reviendrai.']);
    if (c === 0) await conversation(['dahu', 'Jamais ! J’ai une chaise, un lit et un demi-paquet de biscuits. Je peux tenir un siège !'], ['albane', 'Vous tenez une chaise, surtout.', 'hausse']);
    else if (c === 1) await conversation(['dahu', 'J’y suis allé, une fois. Sur du plat, avec mes pattes, on ne va pas tout droit. On tourne.'], ['dahu', 'J’ai tourné en rond place Grenette pendant trois jours. Les gens me jetaient des pièces.'], ['albane', 'Oh. C’est... C’est triste, en fait.', 'face'], ['dahu', 'C’est TRÈS vexant. Alors, si le monde entier penche, c’est vous qui tournerez en rond !']);
    else if (c === 2) await conversation(['dahu', 'Celle qui remet la maison à plat ? Quelle clé ? Je n’ai jamais dit qu’elle remettait la maison à plat !'], ['albane', 'Vous venez de le dire deux fois.', 'croise'], ['dahu', 'Je ne parlerai plus qu’en présence de ma chaise.']);
    else { await conversation(['dahu', 'Apporte un goûter !'], ['albane', 'Même pas en rêve.', 'croise']); return; }
  }
}

// ------------------------------------------------------------------ la machine à laver
async function ouvrirRideau() {
  if (f('rideauOuvert')) return alb('Je le laisse ouvert. Le linge aussi a le droit de voir du monde.');
  hero.pose = 'attrape'; await attendre(300); Son.rideau(); drapeau('rideauOuvert'); jeu.focus = 560; await attendre(700);
  await alb('La machine à laver, et le sèche-linge sur ses épaules. Le duo de l’année.', 'gagne'); await lireMot();
}
async function lireMot() {
  await alb('Papa a collé un mot dessus : « En panne. Hublot cassé. J’en cherche un autre : ROND, solide et étanche. »');
  await alb('« P.-S. : ne PLUS JAMAIS y mettre de chaussure de rando. La dernière fois, toute la maison a tremblé. »'); drapeau('motMachine');
  await alb(f('chaiseVue') ? 'Toute la maison a tremblé... TOUTE LA MAISON A TREMBLÉ !' : 'Toute la maison a tremblé ? Intéressant. Très intéressant.', f('chaiseVue') ? 'surprise' : 'pense');
}
function regarderMachine() {
  if (f('porteLibre')) return alb('Elle a avancé de trente centimètres. Elle a l’air fière.');
  if (!f('hublotMis')) return f('motMachine') ? alb('La machine a un grand trou rond à la place du hublot. Et non, on n’y met JAMAIS un chat. Même s’il insiste.') : lireMot();
  return alb(f('chaussureMise') ? 'Hublot : en place. Chaussure : dedans. Moi : prête. Papa : pas au courant.' : 'Le hublot lui va très bien. On dirait un sous-marin. Il ne manque que quelque chose de très LOURD dedans.');
}
async function mettreChaussure() {
  perdre('chaussure'); drapeau('chaussureMise'); Son.toc();
  await alb('Une chaussure de rando dans la machine. Exactement ce que papa a dit de ne JAMAIS faire.', 'gagne');
  if (!f('hublotMis')) await alb('Il lui faut encore un hublot. Sinon, c’est le salon qui sera lavé.', 'pense');
}
async function lancerMachine() {
  if (f('porteLibre')) return alb('Elle a assez dansé pour aujourd’hui. Moi aussi.');
  if (!f('motMachine')) await lireMot();
  if (!f('hublotMis')) return alb('Sans hublot, toute l’eau descendrait au salon. Il m’en faut un. Rond, solide et étanche. Où est-ce que j’ai vu ça ?', 'pense');
  const c = await choisir(['Programme « laine et doudous »', 'Programme « éco », 4 heures 12', 'Essorage, 1400 TOURS', 'Ne rien lancer']);
  if (c === 3) return alb('Je garde mon doigt au-dessus du bouton. Pour le suspense.');
  if (c === 0) { Son.lavage(); jeu.machine = 0.5; await attendre(1800); jeu.machine = 0; return alb('Elle berce tout doucement. C’est adorable. Et ça ne fait pas trembler un cure-dent.', 'hausse'); }
  if (c === 1) return alb('4 heures 12 ? Le goûter sera froid, et moi, j’aurai onze ans.', 'croise');
  if (!f('chaussureMise')) { Son.lavage(); jeu.machine = 1; await attendre(1800); jeu.machine = 0; return alb('Elle tourne à toute vitesse... et elle ne bouge presque pas. Normal, elle est vide. Il lui faut quelque chose de LOURD.', 'pense'); }
  await alb('Essorage. 1400 tours. Une chaussure. Pardon, papa.', 'gagne');
  hero.fige = true; hero.pose = 'surprise'; Son.essorage(); jeu.musique = ''; jeu.focus = 520;
  try {
    for (const v of [1, 2, 3, 4]) { jeu.machine = v; for (let i = 0; i < 4; i++) { jeu.secousse = v + 1; jeu.lampes.v += 0.4; await attendre(340); } }
    if (!dahuCouche()) {
      await conversation(['dahu', 'TREMBLEMENT DE TERRE ! ... Ma chaise ! Je la tiens ! J’ai quatre pattes, et je la TIENS !']); jeu.machine = 0; drapeau('dahuTient'); hero.fige = false;
      return await alb('Tant qu’il est debout, il remet la chaise en place. Il faudrait le lancer... pendant qu’il est PAR TERRE.', 'pense');
    }
    await conversation(['dahu', 'Ma chaise ! Elle GLISSE ! Et je ne peux pas me releveeeer !']); jeu.focus = 446; poussiere(60); await attendre(500);
    Son.chaise(); jeu.secousse = 6; jeu.machine = 0; await attendre(900); jeu.porteT0 = jeu.t; drapeau('porteLibre'); Son.porte(); await attendre(700); hero.fige = false;
    Son.gagne(); await conversation(['albane', 'La porte est OUVERTE !', 'gagne'], ['dahu', 'Ma chaise ! TRAÎTRESSE !'], ['dahu', 'N’entre pas ! C’est... c’est en désordre !'], ['albane', 'C’est la chambre de papa. C’est TOUJOURS en désordre.', 'croise'],
      ['papa', 'Albane ? C’était quoi, ce bruit ?'], ['albane', 'Rien, papa ! Je fais une lessive !', 'surprise'], ['papa', 'Une LESSIVE ? ... Niccolo, je te rappelle. Ma fille fait une lessive. Je crois que j’ai de la fièvre.']);
  } finally { jeu.machine = 0; jeu.musique = null; hero.fige = false; jeu.focus = null; }
  await allerVers(572, 184); hero.dir = 1; hero.pose = 'baisse'; await attendre(350); drapeau('chaussureMise', false); await gagner('chaussurepropre');
  await alb('La chaussure est propre. Et toute petite. 1400 tours, ça fait maigrir.', 'surprise'); await alb('Je la garde. Je connais quelqu’un qui a des problèmes de pattes.', 'pense');
}
