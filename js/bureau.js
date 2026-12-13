'use strict';
// Décor 10 : le bureau secret des chats, derrière la chatière de la chaufferie. Ici, on joue Cacahouète.
// Le carillon ne fait que « ting » : il faut le gros maillet, que le dahu a poussé par la chatière. Albane n'y passe pas. Cacahouète, si.
// Mais il se laisse distraire par tout : un coussin chaud, un point rouge, des croquettes. Chaque distraction enlevée sert à vaincre la suivante :
// la roue coupe le chauffage (le coussin refroidit, mais la chaudière fait clignoter un voyant rouge), et le coussin froid se pose sur le voyant.
// Pendant ce temps, les poches d'Albane sont rangées dans etat.invAlb, et le drapeau « chat » est levé.

OBJETS.coussin = { nom: 'le coussin', texte: 'Dans ma gueule, il y a un coussin. Il a goût de sieste.', partout: 'Mmmh mmh. ... Non, il ne tient pas là.' };
const REFUS_CHAT = {
  regarder: ['Je regarde. Ça ne se mange pas. J’arrête de regarder.', 'Très joli. C’est à manger ?'],
  prendre: ['J’ai mis la patte dessus. Maintenant, c’est à moi.', 'Je l’ai reniflé. C’est non.', 'Je pousse... Ça ne tombe pas. Aucun intérêt.'],
  parler: ['Miaou ? ... Il ne parle pas chat.', 'Je lui ai fait mes grands yeux. Rien.'],
  utiliser: ['Mmmh mmh ! ... Ça ne va pas ensemble.', 'J’ai essayé. J’ai oublié pourquoi.'],
};
const FLAP = [429, 150], besoinMaillet = () => f('mailletVu') && !f('mailletPris') && !f('dahuFeuilles');
PERSOS.cacahouete.tete = (avant => () => chat() ? [hero.x, hero.y - (jeu.chatPose === 'dort' ? 48 : 64)] : jeu.cacaCoince ? [FLAP[0], 100] : avant())(PERSOS.cacahouete.tete);
PERSOS.albane.tete = (avant => () => chat() ? [44, 112] : avant())(PERSOS.albane.tete);
PERSOS.papa.tete = (avant => () => chat() ? [190, 20] : avant())(PERSOS.papa.tete);

// ------------------------------------------------------------------ Cacahouète, héros malgré lui
const dureeSaut = () => jeu.chatHaut > 40 ? 0.7 : 0.45;
function dessinHeroChat(g) {
  const marche = hero.pose === 'marche', saut = jeu.chatSaut && jeu.t - jeu.chatSaut < dureeSaut() ? Math.round(Math.sin((jeu.t - jeu.chatSaut) / dureeSaut() * Math.PI) * (jeu.chatHaut || 14)) : Math.round(jeu.scene && jeu.scene.vol || 0), mir = hero.dir > 0, x = hero.x, y = hero.y;
  let p = jeu.chatPose;
  if (p === 'court') p = 'court' + (1 + Math.floor(jeu.t * 11) % 2); else if (!p && marche) p = 'marche' + (1 + Math.floor(hero.dist / PAS) % 4);
  if (!p && !f('croqMangees')) dessinChat(g, 'cacahouete', x, y - saut);
  else {
    p = p || 'ventre'; ombre(g, x, y, 25); const remue = p === 'chasse' ? Math.round(Math.sin(jeu.t * 22)) : 0, dodo = p === 'dort' || p === 'ventre' ? respire(0.2) : 0;
    pose(g, 'cacahouete-' + p, x + remue, y - saut, { mir: mir && /marche|court|chasse/.test(p), souffle: dodo });
  }
  if (a('coussin') && !jeu.chatPose) { const i = img.coussin, d = marche ? hero.dir * 27 : 0; g.drawImage(i, Math.round(x + d - i.width / 2 - jeu.camX), Math.round(y - saut - (marche ? 33 : 36))); }
  if (jeu.chatPose === 'dort') for (let k = 0; k < 3; k++) { const u = (jeu.t * 0.4 + k / 3) % 1; texte(S, 'z', x - jeu.camX + 24 + u * 26 + Math.sin(u * 6) * 4, y - 40 - u * 48, '#f3e6ff'); }
}
const sursaut = (h = 14) => { jeu.chatSaut = jeu.t; jeu.chatHaut = h; return attendre(460); };
async function filer(x, y, v = 250) {        // il court, sans réfléchir
  const x0 = hero.x, y0 = hero.y, D = Math.max(0.12, Math.hypot(x - x0, y - y0) / v), t0 = jeu.t; hero.dir = x > x0 ? 1 : -1; jeu.chatPose = 'court';
  while (jeu.t - t0 < D && !jeu.passe) { const u = (jeu.t - t0) / D; hero.x = x0 + (x - x0) * u; hero.y = y0 + (y - y0) * u; await attendre(16); }
  hero.x = x; hero.y = y;
}

// ------------------------------------------------------------------ le bureau
const voyantLibre = () => f('feuCoupe') && !f('coussinPose');
SALLES.bureau = {
  image: 'bureau', musique: 'couloir', get ambiance() { return 'couloir'; }, pas: 'bois', largeur: 320, solX: [40, 272], sol: x => [x < 60 ? 172 : 170, 206],
  acteurs: () => [],
  dessin: g => {
    const pose1 = (n, x, y) => g.drawImage(img['bureau-' + n], x, y);
    if (!f('feuCoupe')) { pose1('feu', 174, 66); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,120,30,${(0.1 + 0.05 * Math.sin(jeu.t * 9) + 0.04 * Math.sin(jeu.t * 14.3)).toFixed(3)})`; disque(g, 192, 84, 14); g.globalCompositeOperation = 'source-over'; }
    if (!f('coussinPris')) pose1('coussin', 152, 150);
    if (f('coussinPose')) pose1('voyant', 206, 33);
    if (!f('croqMangees')) pose1('croquettes', 228, 123);
    if (!jeu.mailletGueule) pose1('maillet', 265, 104);
    pose1('oeil', 19, 128); if (jeu.t % 4.7 < 0.14) { g.fillStyle = '#e0986c'; g.fillRect(22, 145, 8, 5); g.fillRect(32, 144, 8, 5); }
    if (voyantLibre() && jeu.t % 1.1 < 0.7) { g.fillStyle = '#ff3b2e'; disque(g, 221, 46, 5); g.fillStyle = '#ffd0b8'; g.fillRect(219, 43, 2, 2); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,50,30,0.16)'; disque(g, 221, 46, 10); g.globalCompositeOperation = 'source-over'; }
  },
  devant: g => {                                     // le point rouge se promène
    if (!voyantLibre()) return; const [x, y] = jeu.point || [166 + Math.sin(jeu.t * 0.9) * 72, 188 + Math.sin(jeu.t * 1.7) * 10];
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,40,30,0.35)'; disque(g, x, y, 4); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ff3b2e'; disque(g, x, y, 2); g.fillStyle = '#ffd9cc'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1);
  },
  entree: async () => {
    if (f('bureauVu')) return dire('cacahouete', hasard(['Me revoilà ! Pourquoi je suis là, déjà ?', 'Re-bonjour, la maison des coussins.'])); drapeau('bureauVu');
    await conversation(['cacahouete', 'Ça y est ! Je suis dedans !'], ['cacahouete', '... Dedans quoi, déjà ?'], ['albane', 'Le MAILLET, Cacahouète ! Tout au fond, contre les bûches !'], ['cacahouete', 'Ah oui. Le maillet. Facile. Je vais tout droit, et je ne regarde RIEN.'],
      ['cacahouete', 'Oh, un coussin.'], ['albane', 'CACAHOUÈTE !'], ['cacahouete', 'Oui, oui. Dis-moi quoi faire. J’ai quatre pattes et zéro idée.']);
  },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [60, 0, 80, 20], regarder: 'Des poutres. On doit bien dormir, là-haut.', prendre: 'Je sauterais bien. Mais il y a moi, dans mes pattes.', parler: 'Miaou ! ... Il fait le fier.' },
    { id: 'porte', nom: 'la porte', zone: [4, 14, 54, 94], pos: [44, 180, -1], regarder: 'Une porte. Elle est fermée. Ça me rend FOU. Je veux être de l’autre côté.', prendre: 'Je gratte. Je gratte. Personne n’ouvre. C’est comme ça tous les matins.', parler: 'MIAOU ! MIAOU ! ... D’habitude, ça marche. À quatre heures du matin.' },
    { id: 'tableau', nom: 'le tableau d’enquête', zone: [66, 20, 80, 68], pos: [106, 178, 1], regarder: () => conversation(['cacahouete', 'La patte, c’est moi. L’arête, c’est moi. La souris, c’est moi qui l’ai laissée partir.'], ['cacahouete', 'Et le monsieur à cornes... Pas moi ! Pour une fois !']),
      prendre: () => conversation(['cacahouete', 'Un fil rouge ! Un FIL. Rouge !'], ['albane', 'Cacahouète. On ne touche pas aux enquêtes.'], ['cacahouete', 'Juste le bout ?'], ['albane', 'Non.']), parler: 'Je dis bonjour au monsieur à cornes. Il fait peur. Même en punaise.' },
    { id: 'caisse', nom: 'le bureau de Bagheera', zone: [60, 112, 76, 42], pos: [98, 178, 1], regarder: 'Le bureau de Bagheera. Pas un poil dessus. C’est louche, pour un chat.', prendre: () => conversation(['cacahouete', 'Je me couche dessus, et... Il y a un mot : « Interdit de s’asseoir. Surtout toi. »'], ['cacahouete', 'Comment il a su ?']), parler: 'Monsieur le bureau, je viens pour une réclamation. Ma gamelle est toujours trop petite.' },
    { id: 'lampebureau', nom: 'la lampe', zone: [66, 72, 32, 42], petit: true, pos: [84, 178, 1], regarder: 'Une lampe toute chaude. Je garde ça dans un coin de ma tête. C’est vide, il y a de la place.', prendre: 'Aïe ! Ça brûle la truffe. ... Aïe ! ... Encore une fois, pour être sûr. ... Aïe !', parler: 'Elle éclaire. Elle n’écoute pas.' },
    { id: 'loupe', nom: 'la loupe', zone: [95, 100, 34, 14], petit: true, pos: [112, 178, 1], regarder: 'À travers la loupe, ma patte est ÉNORME. Je me fais un peu peur.', prendre: 'Je regarde une croquette à travers. Elle devient géante. C’est la plus belle invention du monde.', parler: 'Bonjour, le gros œil.' },
    { id: 'chaudiere', nom: 'la chaudière', zone: [146, 38, 82, 112], pos: [170, 178, 1], regarder: () => dire('cacahouete', f('feuCoupe') ? 'La grosse dame ronde. Elle est froide, maintenant. Je crois qu’elle m’en veut.' : 'Une grosse dame toute ronde et toute chaude, qui fait « broum ». Je l’aime.'), prendre: 'Je lui fais un câlin. Elle est trop grosse. Je comprends ce que ressent Albane.', parler: () => dire('cacahouete', f('feuCoupe') ? '... Elle ne me parle plus.' : 'Broum ! ... BROUM. On est pareils, elle et moi.') },
    { id: 'roue', nom: 'la roue jaune', zone: [140, 100, 32, 30], petit: true, pos: [146, 178, 1], vivant: true, regarder: () => dire('cacahouete', f('feuCoupe') ? 'La roue. Je l’ai vaincue.' : 'Une roue jaune, juste à ma hauteur. Il y a un petit dessin : une flamme, et une flamme barrée.'), prendre: () => tournerRoue(), parler: 'Tourne ! ... Ah. C’est à moi de le faire.' },
    { id: 'voyant', nom: 'l’œil rouge', zone: [210, 35, 22, 22], petit: true, pos: [222, 176, 1], vivant: true, si: () => !f('coussinPose'), regarder: () => voyantLibre() ? poursuite() : dire('cacahouete', 'Un gros œil rouge, tout en haut. Il est fermé. Il dort. Je respecte.'), prendre: () => voyantLibre() ? poursuite() : dire('cacahouete', 'Il dort. On ne réveille pas quelqu’un qui dort. C’est la seule loi que je connais.'), parler: () => voyantLibre() ? poursuite() : dire('cacahouete', 'Chut. Il dort.'),
      avec: { coussin: () => cacherVoyant() } },
    { id: 'coussinpose', nom: 'le coussin sur l’œil rouge', zone: [208, 36, 32, 38], petit: true, si: () => f('coussinPose'), regarder: 'Bonne nuit, l’œil rouge. Fais de beaux rêves. Ne reviens pas.', prendre: 'Ah non ! Si je l’enlève, le point revient. Et si le point revient, je ne réponds plus de moi.', parler: 'Dodo.' },
    { id: 'buches', nom: 'les bûches', zone: [276, 36, 44, 96], pos: [262, 180, 1], regarder: 'Des bûches. J’en ai goûté une. Trop cuit.', prendre: 'J’y fais mes griffes... Voilà. C’est signé.', parler: 'Vous êtes toutes du même avis, vous.' },
    { id: 'croquettes', nom: 'les croquettes', zone: [229, 122, 42, 36], pos: [218, 180, 1], vivant: true, si: () => !f('croqMangees'), regarder: 'Une MONTAGNE de croquettes. En forme de poisson. Avec un mot : « Pièces à conviction. Compter avant, compter après. »', prendre: () => manger(), parler: 'Je vous aime.' },
    { id: 'gamelle', nom: 'la gamelle vide', zone: [229, 134, 36, 20], si: () => f('croqMangees'), pos: [218, 180, 1], regarder: 'Elle est vide. Je ne comprends pas. Elle était pleine. Il y a un voleur dans cette maison.', prendre: 'Je lèche le fond. On ne sait jamais. ... On ne savait pas. Il en restait une !', parler: 'Reviens-moi.' },
    { id: 'coussin', nom: 'le coussin', zone: [154, 151, 68, 27], pos: [188, 184, 1], vivant: true, si: () => !f('coussinPris'), regarder: () => dire('cacahouete', f('feuCoupe') ? 'Le coussin est froid. Il a perdu tout son charme. C’est juste un sac avec des étoiles.' : 'Un coussin CHAUD. Moelleux. Avec des étoiles. Il m’appelle par mon prénom.'), prendre: () => prendreCoussin(), parler: () => dire('cacahouete', f('feuCoupe') ? 'C’est fini entre nous.' : 'J’arrive, mon amour.') },
    { id: 'maillet', nom: 'le maillet', zone: [264, 106, 44, 64], pos: () => [f('coussinPose') && f('croqMangees') ? 252 : 130, 182, 1], vivant: true, regarder: () => dire('cacahouete', 'Le maillet ! Il est loin. Entre lui et moi, il y a ' + (!f('feuCoupe') ? 'un coussin chaud. Je suis perdu.' : voyantLibre() ? 'un point rouge qui BOUGE.' : !f('croqMangees') ? 'des croquettes.' : 'rien. C’est vertigineux.')), prendre: () => prendreMaillet(), parler: 'Viens ! Viens, petit, petit ! ... Il n’est pas dressé.' },
    { id: 'albane', nom: 'Albane', zone: [16, 124, 28, 34], pos: [58, 180, -1], vivant: true, regarder: 'C’est Albane ! Juste un morceau. Le morceau qui surveille.', prendre: () => conversation(['cacahouete', 'Je lui lèche le nez.'], ['albane', 'Beurk ! Cacahouète ! Concentre-toi !'], ['cacahouete', 'C’est fait avec amour.']), parler: () => conseilAlbane() },
    { id: 'sortir', fleche: [12, 178, 'gauche'], nom: 'la sortie', zone: [0, 160, 30, 46], pos: [44, 186, -1], sortie: () => sortirBureau() },
  ],
};

async function conseilAlbane() {
  const l = !f('feuCoupe') ? ['Ne t’endors pas ! Ce coussin est chaud à cause de la chaudière. Il y a sûrement de quoi l’éteindre.', 'La roue jaune, Cacahouète ! Tourne la roue jaune !']
    : voyantLibre() ? [a('coussin') ? 'Cache cet œil rouge ! Tu as un coussin dans la gueule, non ?' : 'Ce point rouge vient du voyant de la chaudière. Il faut le cacher avec quelque chose.', a('coussin') ? 'Pose le coussin sur l’œil rouge, tout en haut !' : 'Le coussin est froid, maintenant ! Prends-le, et cache l’œil rouge avec !']
    : !f('croqMangees') ? ['Plus de coussin, plus de point rouge. Va chercher le maillet ! Vite, avant de trouver autre chose !'] : ['Le maillet ! Il n’y a plus RIEN entre toi et lui !'];
  const k = 'alb' + l[0].slice(0, 9), n = (jeu.conseils = jeu.conseils || {})[k] || 0; jeu.conseils[k] = n + 1;
  await conversation(['cacahouete', hasard(['Je suis perdu.', 'Je fais quoi, déjà ?', 'Aide-moi. J’ai faim et j’ai chaud.'])], ['albane', l[Math.min(n, l.length - 1)]], ['cacahouete', hasard(['Compris ! ... Presque.', 'D’accord ! Répète ?', 'Facile !'])]);
}
// Distraction 1 : le coussin chaud
async function sieste() {
  await allerVers(188, 178); await conversation(['cacahouete', 'Je vais juste... Oh. Il est CHAUD.'], ['cacahouete', 'Une minute. Une toute petite min...']);
  hero.y = 173; jeu.chatPose = 'dort'; Son.ronron(); await attendre(1300); Son.ronfle(); await attendre(1700);
  await conversation(['albane', 'CACAHOUÈTE !!!']); jeu.chatPose = null; hero.y = 182; Son.miaou('roux'); await sursaut(26);
  await conversation(['cacahouete', 'JE NE DORMAIS PAS ! Je réfléchissais les yeux fermés !']);
  await filer(96, 184); jeu.chatPose = null;
  await conversation(['albane', f('siesteVue') ? 'Tant que ce coussin sera chaud, on n’y arrivera pas.' : 'Tu es passé devant un coussin chaud. Évidemment. Il faudrait qu’il soit FROID.'], ['cacahouete', 'Quelle horreur.']); drapeau('siesteVue');
}
async function tournerRoue() {
  if (f('feuCoupe')) return alb('Elle ne tourne plus. J’ai gagné. Contre une ROUE.');
  Son.cran(); await conversation(['cacahouete', 'Je mets la patte, et... OH ! Elle tourne !']);
  const x0 = hero.x, y0 = hero.y, H = y0 - 150; jeu.scene = { vol: 0 }; jeu.chatPose = 'court';
  try {
    hero.dir = 1; Son.saut(); await voler(165, y0, 8, 240, H); Son.toupie(); const t0 = jeu.t;      // il saute sur la roue, et court dedans
    while (jeu.t - t0 < 1.5 && !jeu.passe) { const b = (jeu.t - t0) * 9; hero.x = 153 + Math.cos(b) * 12; jeu.scene.vol = H - Math.sin(b) * 10; hero.dir = Math.sin(b) > 0 ? -1 : 1; await attendre(16); }
    hero.dir = -1; await voler(x0, y0, 10, 280);
  } finally { jeu.scene = null; hero.x = x0; hero.y = y0; } jeu.chatPose = null; Son.atterri(); jeu.secousse = 1.5; Son.arret(); drapeau('feuCoupe'); await attendre(900);
  await conversation(['cacahouete', 'La pièce tourne encore. J’adore cette pièce.'], ['papa', 'QUI A TOUCHÉ AU CHAUFFAGE ?!'], ['albane', 'Personne, papa !'], ['cacahouete', 'C’est moi, Personne.'],
    ['cacahouete', 'Le coussin devient froid. Et la grosse dame a ouvert un œil. Un œil ROUGE.']);
}
async function prendreCoussin() {
  if (!f('feuCoupe')) return sieste();
  await conversation(['cacahouete', 'Il est froid. Il ne me fait plus rien.'], ['cacahouete', 'Alors je le MORDS.']); drapeau('coussinPris'); if (!a('coussin')) etat.inv.push('coussin'); Son.tissu(); await sursaut();
}
// Distraction 2 : le point rouge
async function poursuite() {
  try {
    jeu.point = [hero.x + 46 * (hero.x > 160 ? -1 : 1), 196]; hero.dir = jeu.point[0] > hero.x ? 1 : -1; await conversation(['cacahouete', hasard(['Le point. Le POINT ROUGE.', 'Il est revenu. Il me CHERCHE.', 'Ne bouge pas, petit point. Ne. Bouge. Pas.'])]);
    if (a('coussin')) await conversation(['cacahouete', 'Mmmh mmmh mmmh !']);
    for (const [x, y] of [[226, 190], [92, 200], [250, 198], [70, 184], [150, 202]]) {
      jeu.chatPose = 'chasse'; await attendre(360); const p = jeu.point; await filer(p[0], Math.min(204, p[1] + 4), 330); Son.pof(); jeu.point = [x, y];
    }
    await filer(92, 188); jeu.chatPose = null; await conversation(['cacahouete', 'Je l’ai eu ! ... Non. ... Si ! ... Non.'], ['albane', 'C’est juste le voyant de la chaudière, Cacahouète !'], ['cacahouete', 'Il me NARGUE.']);
  } finally { jeu.chatPose = null; jeu.point = null; }
}
async function cacherVoyant() {
  if (!voyantLibre()) return alb('Pourquoi faire ? Il dort.');
  await conversation(['cacahouete', 'Mmmh. MMMH. (Ça veut dire : « je saute ».)']); hero.dir = 1; Son.saut(); jeu.chatSaut = jeu.t; jeu.chatHaut = 84; await attendre(350); perdre('coussin'); drapeau('coussinPose'); Son.tissu(); await attendre(360); Son.atterri(); jeu.secousse = 2;
  await conversation(['cacahouete', 'Bonne nuit, l’œil rouge.'], ['albane', 'Cacahouète... C’était BRILLANT !'], ['cacahouete', 'Ah bon ? Je voulais juste le coucher.']);
}
// Distraction 3 : les croquettes. Celle-là, on ne peut pas l'enlever. Il faut la manger.
async function manger() {
  try {
    await allerVers(218, 180); hero.dir = 1; await conversation(['cacahouete', 'Des croquettes. En forme de POISSON.'], ['albane', 'Non. Non, non, non. Le MAILLET.'], ['cacahouete', 'Elles sont SUR LA ROUTE, Albane.']);
    await filer(226, 172, 90); jeu.chatPose = 'leche'; for (let i = 0; i < 4; i++) { Son.macher(); for (let k = 0; k < 7; k++) { const x = 240 + Math.random() * 20, v = Math.random() * 50 - 25; jeu.effets.push({ type: 'miette', t0: jeu.t, duree: 0.6, dessin: (g, s) => { g.fillStyle = k % 2 ? '#c98a3a' : '#8a5420'; g.fillRect(Math.round(x + v * s), Math.round(136 - 50 * s + 160 * s * s), 2, 2); } }); } await attendre(520); }
    drapeau('croqMangees'); jeu.chatPose = 'ventre'; Son.schlop(); jeu.scene = { vol: 0 }; await voler(206, 182, 12, 320); jeu.scene = null; jeu.chatPose = null; Son.atterri(); jeu.secousse = 2; await attendre(600);
    await conversation(['cacahouete', 'BURP.'], ['cacahouete', 'Voilà. Plus rien ne peut me distraire.'], ['albane', 'Tu as TOUT mangé ?!'], ['cacahouete', 'C’était des preuves. Maintenant, c’est un crime parfait.']);
  } finally { jeu.chatPose = null; jeu.scene = null; }
}
async function prendreMaillet() {
  if (!f('feuCoupe')) return sieste();
  if (voyantLibre()) return poursuite();
  if (!f('croqMangees')) return manger();
  await allerVers(252, 182); await conversation(['cacahouete', 'Le maillet. Je le vois. Je le veux. Je l’ATTRAPE.']);
  jeu.mailletGueule = true; jeu.chatPose = 'maillet'; Son.bois(); await sursaut();
  try {
    await conversation(['cacahouete', 'Mmmh mmmh MMMH !'], ['albane', 'TU L’AS ! Bravo ! Reviens ! Tout droit ! Ne regarde RIEN !'], ['cacahouete', 'Mmmh !']);
    jeu.chatPose = null; await allerVers(46, 184); await fondu(true); await cacaCoince();
  } finally { jeu.mailletGueule = false; jeu.chatPose = null; jeu.cacaCoince = false; jeu.taoLoin = false; }
}

// ------------------------------------------------------------------ entrer et sortir
async function entrerBureau() {
  jeu.iris = true; Son.planche(); await fondu(true); etat.invAlb = etat.inv; etat.inv = etat.invChat || []; drapeau('chat'); jeu.objetEnMain = null; await changerSalle('bureau', 52, 184, 1);
}
function redevenirAlbane() { etat.invChat = etat.inv; etat.inv = etat.invAlb || []; delete etat.invAlb; drapeau('chat', false); jeu.objetEnMain = null; }
async function sortirBureau() {
  await dire('cacahouete', hasard(['Je sors ! J’ai oublié pourquoi je suis entré !', 'Pause. J’ai beaucoup travaillé.'])); jeu.iris = true; Son.planche(); await fondu(true); redevenirAlbane(); await changerSalle('pre', 394, 188, 1);
  await conversation(['albane', 'Et le maillet ?'], ['cacahouete', 'Quel maillet ?'], ['albane', 'Je vais devenir folle.', 'croise']);
}
// Entré mince, sorti rond : il reste coincé. Heureusement, Tao connaît bien ce problème.
async function cacaCoince() {
  redevenirAlbane(); delete etat.invChat; jeu.cacaCoince = true; jeu.chatPose = null; await changerSalle('pre', 384, 190, 1); jeu.focus = 440; Son.schlop(); await attendre(500);
  await conversation(['cacahouete', 'Mmmh... Je fuis coinfé.'], ['albane', 'Tu es entré sans problème ! Tu as mangé QUOI, là-dedans ?', 'surprise'], ['cacahouete', 'Vien. Des pveuves.'], ['bagheera', 'Mes PIÈCES À CONVICTION.'],
    ['tao', 'UN COPAIN COINCÉ ! JE CONNAIS ÇA ! BOUGE PAS !'], ['cacahouete', 'Oh non. Pas la langue. PAS LA LANG...']);
  Son.aboie(); jeu.taoLoin = true; const t0 = jeu.t;
  jeu.effets.push({ type: 'tao', t0, duree: 60, dessin: (g, s) => {      // il court vers la chatière, lèche, puis revient à sa place
    const u = borne(s / 0.4, 0, 1) - borne((s - 3) / 0.4, 0, 1), x = TAO_P - 42 * u; ombre(g, x, 184, 20);
    if (u < 1 && s < 3.4) lutin(g, 'tao-court', x, 197 - Math.round(Math.abs(Math.sin(s * 14)) * 4), s < 1); else lutin(g, 'tao-parle', x, 190 - (s < 1.8 ? Math.floor(s * 8) % 2 * 3 : 0), s < 3);
  } });
  await attendre(700); Son.schlop(); await attendre(500); Son.schlop(); await attendre(500); Son.splotch(); jeu.secousse = 3; jeu.cacaVole = true;
  jeu.effets.push({ type: 'caca', t0: jeu.t, duree: 0.85, dessin: (g, s) => { const u = s / 0.85, x = FLAP[0] + (CACA_P - FLAP[0]) * u, y = 130 + 24 * u - Math.sin(u * Math.PI) * 74, i = img['cacahouete-court1']; g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y)); g.rotate(-Math.round(u * 10) / 8 * Math.PI * 1.6); g.drawImage(i, -Math.round(i.width / 2), -Math.round(i.height / 2)); g.restore(); } });
  await attendre(840); jeu.cacaVole = false; jeu.cacaCoince = false; Son.atterri(); feuillesVolent(CACA_P, 168, 14); await attendre(900); jeu.taoLoin = false; jeu.effets = jeu.effets.filter(z => z.type !== 'tao');
  await conversation(['cacahouete', 'Je suis TREMPÉ. Et LIBRE.'], ['tao', 'ENCORE ?'], ['cacahouete', 'NON.']);
  jeu.focus = null; jeu.main = { id: 'maillet', pose: 'explique' }; Son.prendre(); await alb('Le maillet ! Il est un peu baveux. Des deux côtés.', 'explique'); jeu.main = { id: 'maillet', pose: 'gagne' }; hero.pose = 'gagne'; Son.gagne(); await attendre(700); jeu.main = null; drapeau('mailletPris');
  await alb('Je le pose au pied du carillon. Là où il aurait toujours dû être.');
}

// ------------------------------------------------------------------ dans le pré : le carillon trop timide, la chatière, et Cacahouète qui veut bien aider
async function ting() {
  hero.pose = 'attrape'; await attendre(300); Son.lamelle(1568, 0); await attendre(900);
  await conversation(['albane', '« Ting. » ... C’est TOUT ?', 'hausse'], ['tao', 'C’EST TOUT QUOI ? J’AI RIEN ENTENDU !']);
  await alb(f('mailletVu') ? 'Il faut taper fort dessus. Avec le maillet. Celui qui est au fond du bureau des chats.' : 'Papa tape dessus avec un énorme maillet en bois. Il pendait juste là. Et il a disparu.', 'pense');
  if (!f('mailletVu')) await alb('Des traces de sabots. Elles vont jusqu’à la petite chatière de la chaufferie.', 'pense');
}
async function regarderChatiere() {
  if (f('mailletPris')) return alb('La chatière. Elle a gardé la forme de Cacahouète.');
  if (f('dahuFeuilles')) return alb('La chatière de la chaufferie. Il en sort un petit air chaud, et une odeur de croquettes.');
  hero.pose = 'baisse'; await attendre(400);
  if (f('mailletVu')) return alb('Le maillet est toujours au fond. Moi, je ne passe pas. Il me faut quelqu’un de plus petit. Et de beaucoup plus mou.', 'pense');
  drapeau('mailletVu'); await alb('Je colle mon œil à la chatière... Une lampe. Une chaudière. Et tout au fond, l’énorme maillet de papa !', 'baisse');
  await conversation(['bagheera', 'Le suspect l’a poussé là cette nuit. Avec les cornes. J’ai tout noté.'], ['albane', 'C’est avec ça que papa fait sonner le carillon ! Tu peux aller le chercher ?', 'explique'], ['bagheera', 'Je ne porte pas les pièces à conviction. Question de principe. Et de dos.'], ['albane', 'Il me faudrait donc un chat SANS principes.', 'pense']);
}
async function essayerChatiere() {
  if (!besoinMaillet()) return regarderChatiere();
  hero.pose = 'baisse'; await attendre(400); Son.planche(); await alb('Un bras. Une épaule. Le bout du nez. ... Et c’est tout. Je suis trop grande. Depuis quand je suis GRANDE ?', 'baisse'); await alb('Il me faudrait un chat. De préférence, un qui dit toujours oui.', 'pense');
}
async function demanderCacahouete() {
  const c = await choisir([f('bureauVu') ? 'On retourne chercher le maillet ?' : 'Tu passes par la chatière, toi ?', 'Je veux te parler d’autre chose.']); if (c) return parlerCacahouete();
  if (f('bureauVu')) await conversation(['cacahouete', 'Le QUOI ? ... Ah oui ! J’y retourne ! Cette fois, je me concentre !']);
  else await conversation(['cacahouete', 'Je passe PARTOUT. Je suis liquide.'], ['bagheera', 'Il est interdit de bureau. Depuis l’affaire du coussin.'], ['cacahouete', 'Quel coussin ?'], ['albane', 'Tu entres, tu prends le maillet, tu ressors. C’est tout. Trois choses.', 'explique'], ['cacahouete', 'Facile ! ... C’était quoi, la première ?']);
  await entrerBureau();
}
SALLES.pre.objets.splice(SALLES.pre.objets.findIndex(o => o.id === 'tuyaux'), 0,
  { id: 'chatiere', nom: 'la chatière', zone: [417, 125, 24, 24], petit: true, pos: [398, 182, 1], bas: true, vivant: true, regarder: () => regarderChatiere(), prendre: () => essayerChatiere(), parler: () => conversation(['albane', 'Il y a quelqu’un ?'], ['bagheera', 'Je suis là, petite. Derrière toi.']), avec: { '*': () => alb('Si je pousse ça là-dedans, je ne le reverrai jamais. Les chats ne rendent rien.') } });
SALLES.pre.objets.push({ id: 'maillet', nom: 'le maillet', zone: [536, 122, 24, 40], petit: true, si: () => f('mailletPris') && !f('dahuFeuilles'), pos: [514, 190, 1], vivant: true, regarder: 'Le maillet de papa. Avec ça, le carillon va s’entendre jusqu’en Suisse.', prendre: () => secouerCarillon(), parler: 'Tu es prêt ? Un seul coup. Mais un GRAND.' });
{
  const c = SALLES.pre.objets.find(o => o.id === 'cacahouete'), avant = SALLES.pre.acteurs; c.parler = () => besoinMaillet() ? demanderCacahouete() : parlerCacahouete();
  const pren = c.prendre; c.prendre = () => besoinMaillet() ? demanderCacahouete() : pren();
  SALLES.pre.acteurs = () => avant().concat(f('mailletPris') ? [{ y: 160, d: g => { if (jeu.main && jeu.main.id === 'maillet') return; ombre(g, 546, 161, 11); lutin(g, 'maillet', 548, 162); } }] : [], jeu.cacaCoince && !jeu.cacaVole ? [{ y: 188.5, d: g => pose(g, 'cacahouete-coince', FLAP[0] + Math.round(Math.sin(jeu.t * 16) * 0.8), FLAP[1], {}) }] : []);
}
