'use strict';
// Décor 3 : le palier, le carrefour de la maison. C'est là que commence l'acte 2.
// Énigme sur place : le livre qui penche à l'envers, tout en haut, et le tabouret de la salle de jeu.

const MORCEAUX = ['rouagePris', 'antennePrise', 'boitierPris'];   // les morceaux de la télécommande déjà trouvés (trois en tout)
const nbMorceaux = () => MORCEAUX.filter(m => f(m)).length;
function annoncerMorceaux() {
  const reste = [!f('rouagePris') && 'les livres', !f('antennePrise') && 'l’eau', !f('boitierPris') && 'la poussière'].filter(Boolean);
  if (!reste.length) return alb('TROIS morceaux sur trois ! Il n’y a plus qu’à les assembler.', 'gagne');
  return alb(reste.length > 1 ? 'Un morceau sur trois ! Restent ' + reste.join(' et ') + '.' : 'Deux morceaux sur trois ! Il ne reste que ' + reste[0] + '.', 'gagne');
}

OBJETS.lettre = { nom: 'la lettre du dahu', get texte() { const n = nbMorceaux(); return '« Un dans les livres. Un dans l’eau. Un dans la poussière. » Signé d’un sabot. J’ai trouvé ' + n + ' morceau' + (n > 1 ? 'x' : '') + ' sur trois.'; } };
OBJETS.tabouret = { nom: 'le tabouret', texte: 'Le petit tabouret de la salle de jeu. Il me fait gagner une tête. Une petite tête, mais quand même.', partout: 'Je le pose où ? Il faut un endroit trop haut pour moi.' };
OBJETS.rouage = { nom: 'le rouage tordu', texte: 'Un morceau de la télécommande du Penchotron. Deux dents courtes, deux longues. Comme certaines pattes.', avec: { plan: 'Sur le plan, il y a un dessin pareil. Avec une flèche qui dit : « morceau 1 sur 3 ».', lettre: '« Un dans les livres. » Celui-là, c’est fait.' } };
OBJETS.biscuit = { nom: 'le vieux biscuit', texte: 'Un biscuit à moitié mangé, dur comme du bois. Il était dans la poche de papa depuis... je préfère ne pas savoir.', avec: { lettre: 'Je ne vais pas manger la lettre. Ni le biscuit. Les deux sont trop vieux.' } };
Object.assign(OBJETS.plan.avec = OBJETS.plan.avec || {}, { lettre: 'Le plan et la lettre ont le même sabot. C’est bien lui.' });

Object.assign(AVEC_BAGHEERA, {
  lettre: () => conversation(['bagheera', 'Une lettre anonyme. Signée. C’est le genre de criminel que je préfère : il se vante.']),
  tabouret: () => conversation(['bagheera', 'Un tabouret. Je ne monte jamais dessus. Je saute directement là où il faut.']),
  rouage: () => conversation(['bagheera', 'Un morceau de la machine. Garde-le contre toi, petite. Ce genre de chose attire les sabots.']),
  biscuit: () => conversation(['bagheera', 'Une pièce à conviction. Rassis. Comme toutes les vraies pistes.']),
});
Object.assign(AVEC_CACAHOUETE, {
  lettre: () => conversation(['cacahouete', 'C’est une recette ?'], ['albane', 'C’est une menace.'], ['cacahouete', 'Ah. Il y a des ingrédients, au moins ?']),
  tabouret: () => conversation(['cacahouete', 'Moi, je m’en sers pour atteindre le plan de travail.'], ['albane', 'Tu n’as pas le droit de monter sur le plan de travail.'], ['cacahouete', 'C’est pour ça que j’ai un tabouret.']),
  rouage: () => conversation(['cacahouete', 'Ça a l’air croquant.'], ['albane', 'C’est en métal.'], ['cacahouete', 'Très croquant, alors.']),
  biscuit: () => conversation(['cacahouete', 'DONNE.'], ['albane', 'Non. Il va peut-être servir.'], ['cacahouete', 'Pourquoi tu me montres de la nourriture si c’est pour la reprendre ? C’est cruel.']),
});

// Le livre violet, sur la rangée du haut : il penche dans l'autre sens que tous les autres. Mêmes tailles et couleurs sourdes que ses voisins.
function livreViolet(g, X, sens) {
  const c = Math.round(jeu.camX), px = (x, y, w, k) => { g.fillStyle = k; g.fillRect(x - c, y, w, 1); };
  for (let r = 0; r < 18; r++) {
    const x = Math.round(X + r * 0.24 * sens), y = 62 - r, bande = r === 3 || r === 13;
    if (sens > 0 && r < 15 && x > X) px(X, y, x - X, r < 6 ? '#4a2a20' : '#5c3526');      // le creux laissé à sa gauche
    if (sens > 0 && r < 9) px(x + 5, y, Math.round((9 - r) * 0.2), '#4a2a20');                                       // et à son pied, à droite
    if (r === 17) { px(x, y, 5, '#3a2030'); continue; }
    px(x - 1, y, 1, '#3a2030'); px(x, y, 1, bande ? '#d09a44' : '#8d5f93'); px(x + 1, y, 3, bande ? '#b87c30' : '#6b4277'); px(x + 4, y, 1, bande ? '#8a5526' : '#4a2c55');
    if (r === 8) px(x + 1, y, 3, '#b87c30'); if (r === 7 || r === 6) { px(x + 1, y, 1, '#b87c30'); px(x + 3, y, 1, '#b87c30'); }       // le fer à cheval
  }
}
function feuilleVolante(g, x, y, k) {
  const w = Math.max(1, Math.round(Math.abs(k) * 7)), X = Math.round(x - w / 2 - jeu.camX), Y = Math.round(y);
  g.fillStyle = '#12091c'; g.fillRect(X - 1, Y - 1, w + 2, 7); g.fillStyle = '#fbf6e8'; g.fillRect(X, Y, w, 5);
  if (w > 3) { g.fillStyle = '#7a6f9a'; g.fillRect(X + 1, Y + 1, w - 2, 1); g.fillRect(X + 1, Y + 3, w - 3, 1); }
}

SALLES.palier = {
  image: 'palier', musique: 'palier', ambiance: 'palier', pas: 'dalle', largeur: 320, solX: [16, 304],
  sol: x => [x < 92 ? 182 : 178, 208],
  penche: async p => { if (p > 0 || !f('hublotPalier') || f('hublotHaut')) return false; await alb('Le hublot repart ! Dans l’autre sens !', 'surprise'); await hublotVersJeux(); return true; },
  dessin: g => {
    if (f('fini2') && !f('chaussurePrise')) ombre(g, 217, 179, 12), g.drawImage(img.chaussure, 206, 160);
    if (f('hublotPalier') && !f('hublotHaut') && !jeu.hublotRoule) { ombre(g, 250, 202, 17); g.drawImage(img.hublot, 228, 157); }
    if (!f('tabouretPris')) g.drawImage(img['tabouret-loin'], 175, 95);
    if (f('tabouretPose')) ombre(g, 100, 188, 12), g.drawImage(img['tabouret-sol'], 90, 172);
    if (!f('livreSorti')) livreViolet(g, 118, 1); else if (f('livreRange')) livreViolet(g, 121, -1);
    if (jeu.t - (jeu.imprime || -9) < 3.4 && Math.floor(jeu.t * 6) % 2) { g.fillStyle = '#7dff8a'; g.fillRect(176, 57, 2, 1); }
    if (jeu.feuilleSol) feuilleVolante(g, 214, 190, 1);
  },
  entree: async () => {
    etat.piste = 'palier'; if (f('lettreLue')) return;
    await alb('Le palier. D’ici, on va partout : en bas, en haut, et même dehors.');
    await attendre(300); Son.imprimante(); jeu.imprime = jeu.t; jeu.focus = 176; await attendre(1900);
    await alb('L’imprimante de la salle de jeu s’allume toute seule ?', 'surprise');
    Son.feuille();
    jeu.effets.push({ type: 'feuille', t0: jeu.t, duree: 1.7, dessin: (g, s) => { const u = Math.min(1, s / 1.7); feuilleVolante(g, 178 + 36 * u + Math.sin(u * 11) * 9, 62 + 128 * u * u, Math.cos(u * 14)); } });
    await attendre(1700); jeu.feuilleSol = true; jeu.focus = null;
    await allerVers(226, 194); hero.dir = -1; hero.pose = 'baisse'; await attendre(350); jeu.feuilleSol = false;
    await gagner('lettre'); drapeau('lettreLue');
    await lireLettre();
  },
  objets: [
    { id: 'porte', nom: 'la porte d’entrée', zone: [[18, 64, 28, 96], [2, 40, 18, 125]], pos: [44, 186, -1, 'dos'],
      regarder: 'La porte d’entrée. Dehors, il y a Rita, la chatte des voisins. Elle travaille pour le dahu, j’en suis sûre.',
      prendre: async () => { Son.verrou(); await alb('Fermée à clé. Tant mieux : je ne sors pas tant que la maison penche. Et Rita ne rentre pas.'); },
      parler: 'Rita ? Tu es derrière ? ... Je sais que tu écoutes.' },
    { id: 'bas', fleche: [34, 160, 'gauche'], nom: 'l’escalier vers le salon', zone: [12, 150, 80, 24], pos: [34, 192, -1], sortie: () => changerSalle('salon', 212, 164, -1) },
    { id: 'biblio', nom: 'la bibliothèque', zone: [[56, 33, 92, 88], [62, 112, 78, 50]], pos: [100, 186, 1, 'dos'],
      regarder: async () => {
        if (f('rouagePris')) return alb('Le livre violet est rangé. Il penche du même côté que les autres, maintenant. Il s’est fait des amis.');
        await alb('La bibliothèque de papa. Avec la pente, tous les livres ont glissé du même côté.');
        await alb('Tous ? Non. Tout en haut, un livre violet penche dans l’AUTRE sens.', 'surprise'); drapeau('livreVu');
        if (!f('tabouretPose')) await alb('Et il est vraiment très haut.', 'pense');
      },
      prendre: () => prendreLivre(), parler: 'Bonjour les livres. ... Cinq cents livres, et pas un qui répond. C’est une bibliothèque, pas une classe.',
      avec: { tabouret: () => poserTabouret(), lettre: '« Un dans les livres. » Il y en a cinq cents. Ça me fait une piste un peu large.', rouage: 'Je ne le remets pas là-dedans. Le dahu viendrait le rechercher.', biscuit: 'Des miettes dans les livres de papa ? Je tiens à rester en vie.' } },
    { id: 'tabouretPose', nom: 'le tabouret', zone: [88, 168, 25, 21], petit: true, si: () => f('tabouretPose'), pos: [118, 192, -1],
      regarder: 'Le tabouret, devant la bibliothèque. Il a trouvé sa vocation.', prendre: () => f('rouagePris') ? alb('Je le laisse là. Si un autre livre se met à pencher à l’envers, je serai prête.') : grimperLivre(), parler: 'Merci, tabouret. Tu es un grand. Enfin, un petit grand.' },
    { id: 'monter', fleche: [172, 140, 'haut'], nom: 'l’escalier de la salle de jeu', zone: [142, 108, 58, 58], pos: [178, 184, 1, 'dos'],
      get sortie() { return f('pente') < 0 ? () => changerSalle('jeux', 66, 188, 1) : f('fini2') ? () => redresserEscalier() : undefined; },
      regarder: () => alb(f('pente') < 0 ? 'L’escalier de la salle de jeu. La maison penche du bon côté : il me porterait presque.' : f('fini2') ? 'L’escalier de la salle de jeu. Il penche du mauvais côté. Un coup de bouton rouge, et il redevient un escalier.' : 'L’escalier de la salle de jeu. Avec la pente, les marches penchent vers l’arrière. C’est un toboggan à l’envers.'),
      prendre: async () => {
        await monteGlisse(); await alb('Je monte... je glisse... je redescends. Cet escalier ne veut plus de moi. La salle de jeu, ce sera pour plus tard.'); },
      parler: 'Allez, l’escalier, un petit effort ! ... Il fait semblant de dormir.' },
    { id: 'velux', nom: 'le velux', zone: [141, 21, 34, 26], regarder: 'Le velux. Le ciel, lui, est encore bien droit. Pour l’instant.', prendre: 'Trop haut. Et je n’ai pas besoin d’un morceau de ciel.', parler: 'Coucou le ciel ! Tiens bon, toi.' },
    { id: 'fauteuil', nom: 'le fauteuil', zone: [143, 66, 30, 28], regarder: 'Le fauteuil gris de la salle de jeu. Parfait pour lire. Impossible pour se relever.', prendre: 'Il pèse trois Cacahouète. Et il est là-haut.', parler: 'Tu as vu passer un dahu ? ... Il a l’air de ne rien avoir vu depuis des années.' },
    { id: 'imprimante', nom: 'l’imprimante', zone: [161, 50, 22, 15], petit: true,
      regarder: () => alb(f('lettreLue') ? 'L’imprimante de la salle de jeu. Elle s’est allumée toute seule pour imprimer la lettre du dahu. Il a le wifi, en plus.' : 'L’imprimante de la salle de jeu. Elle dort.'),
      prendre: 'Elle est là-haut. Et si elle se remet à imprimer dans mes bras ?', parler: 'Imprime-moi un goûter ! ... Rien. Elle n’obéit qu’aux dahus.' },
    { id: 'tabouret', nom: 'le petit tabouret', zone: [170, 91, 24, 18], petit: true, si: () => !f('tabouretPris'), pos: [196, 182, -1, 'dos'],
      regarder: 'Le petit tabouret de la salle de jeu, posé tout au bord. Il sert à attraper les choses trop hautes. Et à se cogner le petit orteil.',
      prendre: () => prendreTabouret(), parler: 'Viens, petit tabouret. On a une mission. ... Il n’a pas bougé, mais je sens qu’il est partant.' },
    { id: 'manteaux', nom: 'les manteaux', zone: [221, 36, 54, 62], pos: [246, 184, 1, 'dos'],
      regarder: 'Les manteaux. Celui de papa, celui de papa, le mien, et... encore celui de papa.',
      prendre: () => fouillerManteaux(), parler: 'Il y a quelqu’un, là-dedans ? ... Non. Juste beaucoup de manches.' },
    { id: 'casque', nom: 'le casque', zone: [219, 99, 19, 15], petit: true, pos: [232, 186, 1, 'dos'], regarder: 'Mon casque de vélo. Pour aujourd’hui, j’ai déjà eu ma dose de cocotte sur la tête.', prendre: 'Non merci. La dernière fois que j’ai mis un casque, j’ai fini contre un mur.', parler: 'Toi, au moins, tu as la tête solide.' },
    { id: 'rollers', nom: 'les rollers', zone: [238, 95, 32, 21], petit: true, pos: [254, 186, 1, 'dos'], regarder: 'Mes rollers. Aujourd’hui, avec la pente, je n’aurais même pas besoin de pousser.', prendre: 'Pas de rollers dans la maison. C’est la règle. Même quand la maison est de travers.', parler: 'Vous roulez pour qui, vous ?' },
    { id: 'vieilleporte', nom: 'la vieille porte', zone: [268, 13, 50, 152], pos: [290, 188, 1, 'dos'],
      regarder: () => alb(f('porteMur') ? 'La porte qui ne mène nulle part. Papa trouvait qu’elle faisait joli. C’est vrai.' : 'Une vieille porte en bois sculpté. Je me suis toujours demandé ce qu’il y avait derrière.'),
      prendre: async () => {
        if (f('porteMur')) return alb('Derrière la porte, il y a toujours le mur. J’ai vérifié. Il a vérifié aussi.');
        await alb('Une porte mystérieuse. Dans une maison ensorcelée. Je l’ouvre d’un coup...', 'tend'); Son.porte(); await attendre(700); drapeau('porteMur');
        await alb('Un mur.', 'face'); await alb('C’est une porte pour DÉCORER. Je suis profondément vexée.', 'croise');
      },
      parler: 'Toc toc ? ... « Toc toc », répond le mur.' },
    { id: 'livre', nom: 'le livre violet', zone: [114, 42, 15, 23], petit: true, si: () => !f('livreSorti'), pos: [100, 186, 1, 'dos'],
      regarder: () => { drapeau('livreVu'); return alb('Un livre violet, avec un fer à cheval sur la couverture. Tous les autres penchent à gauche. Lui, il penche à droite. C’est louche.'); },
      prendre: () => prendreLivre(), parler: 'Psst. Le livre. Pourquoi tu penches à l’envers ? ... Il ne veut rien dire. C’est un livre fermé.',
      avec: { tabouret: () => poserTabouret() } },
    { id: 'chaussure', nom: 'la chaussure de rando', zone: [203, 157, 26, 25], petit: true, bas: true, si: () => f('fini2') && !f('chaussurePrise'), pos: [196, 190, 1],
      regarder: 'La chaussure de rando de papa. Elle a glissé quand la maison a basculé. L’autre doit être en Suisse.', prendre: async () => { drapeau('chaussurePrise'); await gagner('chaussure'); await alb('Ouf ! Elle pèse une tonne. Papa marche avec ÇA aux pieds ? Exprès ?', 'surprise'); }, parler: 'Tu es venue à pied ?' },
    { id: 'hublot', nom: 'le hublot', zone: [228, 158, 44, 45], si: () => f('hublotPalier') && !f('hublotHaut'), pos: [214, 194, 1], vivant: true, regarder: 'Le hublot, appuyé contre le mur. Il attend que la maison se décide.',
      prendre: async () => { if (f('pente') < 0) { await alb('La maison penche vers l’escalier. Une petite poussée...', 'tend'); return hublotVersJeux(); } return alb('Trop lourd pour le monter là-haut. Mais si la maison penchait vers l’escalier, il roulerait peut-être tout seul.', 'pense'); }, parler: 'Tu veux voir la salle de jeu ? ... Il a l’air partant. Il est rond de joie.' },
    { id: 'couloir', fleche: [301, 178, 'bas'], nom: 'vers le couloir', zone: [282, 164, 38, 30], petit: true, pos: [296, 196, 1], sortie: () => changerSalle('couloir', 282, 196, -1) },
  ],
};

// Deux marches, et la pente la ramène en bas.
async function monteGlisse() {
  const x = hero.x, y = hero.y; jeu.scene = { vol: 0 };
  try { hero.pose = 'dos'; Son.saut(); await voler(x + 5, y - 5, 8, 240, 7); Son.pas(); await attendre(90); await voler(x + 8, y - 8, 7, 220, 14); Son.pas(); await attendre(160); hero.pose = 'surprise'; Son.pof(); await voler(x, y, 2, 260); Son.atterri(); jeu.secousse = 1; } finally { jeu.scene = null; hero.x = x; hero.y = y; }
  await attendre(250);
}
// Dès l'acte 3, on n'est jamais bloqué en bas : si la maison penche du mauvais côté, Albane propose elle-même le bouton rouge.
async function redresserEscalier() {
  await monteGlisse(); await alb('Je monte... je glisse... je redescends. Il penche du mauvais côté. Mais ça, maintenant, c’est MOI qui décide.');
  if (await choisir(['Bouton rouge : pencher à gauche, et monter', 'Laisser la maison comme ça'])) return;
  Son.cran(); await attendre(200); if (await basculer(-4)) return;      // quelque chose a roulé : on regarde d'abord
  await alb('Voilà. Un escalier qui coopère.', 'gagne'); return changerSalle('jeux', 66, 188, 1);
}
async function lireLettre() {
  await alb('Une lettre ! Avec une trace de sabot en bas. Deux petites, deux grandes.', 'pense');
  await alb('« Chère petite humaine. Tu as trouvé mon plan. Bravo. Garde-le, je le connais par cœur. »');
  await alb('« Mon Penchotron se pilote avec une télécommande. Je l’ai démontée en trois morceaux, et je les ai cachés chez toi. »');
  await alb('« Un dans les livres. Un dans l’eau. Un dans la poussière. »');
  await alb('« Tu ne les trouveras jamais. Ce soir, je penche le monde entier. Signé : D. »');
  await alb('Il a une imprimante. Le dahu a une IMPRIMANTE.', 'surprise');
  await alb('Trois morceaux de télécommande. Si je les trouve tous, c’est MOI qui pilote la maison.', 'pense');
}
async function prendreTabouret() {
  await alb('Je monte deux marches, je me penche... et hop !');
  drapeau('tabouretPris'); await gagner('tabouret');
  if (f('livreVu')) await alb('Avec ça, le livre violet n’a qu’à bien se tenir.');
}
async function fouillerManteaux() {
  Son.fouille();
  if (f('biscuitPris')) return alb('Plus rien. Juste des miettes et un ticket de caisse de l’an dernier.');
  await alb('Je fouille les poches... Un mouchoir. Un autre mouchoir. Un caillou. Et...');
  drapeau('biscuitPris'); await gagner('biscuit');
  await alb('Un vieux biscuit à moitié mangé. Papa fait des réserves, comme un écureuil.');
}
async function prendreLivre() {
  if (f('rouagePris')) return alb('J’ai déjà ce qu’il y avait dedans. Le reste, ce sont des livres de papa. Des livres sans images.');
  if (f('tabouretPose')) return grimperLivre();
  if (!f('livreVu')) return alb('Lequel ? Il y en a au moins cinq cents. Il faudrait d’abord bien regarder.');
  drapeau('tropHaut'); hero.pose = 'attrape'; await attendre(500);
  await alb('Le livre violet est tout en haut. Même sur la pointe des pieds, il me manque une tête.', 'hausse');
}
async function poserTabouret() {
  if (!await allerVers(126, 190)) return;
  hero.dir = -1; hero.pose = 'baisse'; await attendre(350);
  perdre('tabouret'); drapeau('tabouretPose'); Son.marchepied(); hero.pose = 'face';
  await alb('Et voilà. Une tête de plus.');
  await grimperLivre();
}
// Un petit bond sur le tabouret : la main arrive juste à la hauteur du livre.
const SIEGE = 10;
async function bondLivre() { for (const v of [17, 24, 30, 33, 34]) { jeu.scene.vol = v; await attendre(35); } }
async function retomber() { for (const v of [32, 27, 19, SIEGE]) { jeu.scene.vol = v; await attendre(35); } Son.pas(); }
async function grimperLivre() {
  await allerVers(126, 190); hero.dir = -1;
  try {
    hero.pose = 'baisse'; await attendre(140); jeu.scene = { vol: 0 }; hero.pose = 'face'; Son.saut(); await voler(100, 186, 16, 340, SIEGE); Son.atterri(); hero.dir = 1; await attendre(250);
    if (!f('livreVu')) { drapeau('livreVu'); await alb('D’ici, je vois tout le haut. Un livre violet penche dans l’AUTRE sens !', 'surprise'); }
    hero.pose = 'attrape'; await attendre(450); await bondLivre(); Son.livre(); drapeau('livreSorti'); await attendre(90); await retomber(); await attendre(250);
    await alb('Il est très léger, pour un livre aussi gros...', 'pense');
    await alb('Il est CREUX ! Et dedans, il y a...', 'surprise');
    drapeau('rouagePris'); await gagner('rouage');
    await alb('Un drôle de rouage. Deux dents courtes, deux dents longues. Comme les pattes de quelqu’un que je connais.');
    hero.pose = 'attrape'; await attendre(350); await bondLivre(); Son.livre(); drapeau('livreRange'); await attendre(90); await retomber(); await attendre(150);
    await alb('Je remets le livre. Dans le bon sens, cette fois.');
    Son.saut(); await voler(126, 190, 12, 320); Son.atterri();
  } finally { if (jeu.scene) { jeu.scene = null; hero.x = 126; hero.y = 190; } }
  Son.gagne();
  await annoncerMorceaux();
}
