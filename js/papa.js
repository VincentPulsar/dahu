'use strict';
// Décor 7 : la chambre de papa, et la fin de l'acte 3.
// Le dahu se cache derrière le rideau du placard, la clé au cou. Son point faible : il rêve d'une photo de lui qui ne soit pas floue.
// Il faut donc devenir Jean-Moustache Duroc, grand reporter : moustache et appareil photo (salle de jeu), écharpe (tiroir, qui ne s'ouvre
// que si la maison penche à droite). Pour la photo, il enlève sa clé. Ébloui, puis renversé (pente à gauche), il la perd.
// La clé ouvre la position « À PLAT ». La maison se redresse... et on voit enfin le Penchotron, qui passe sur « MONDE ENTIER ».

OBJETS.moustache = { nom: 'la moustache', texte: 'Une fausse moustache. Avec ça, je fais au moins quarante ans. Et demi.', partout: 'Non. Une moustache, ça se porte avec sérieux.',
  utiliser: async () => { await alb('« Bonjour, je suis Jean-Moustache Duroc, grand reporter. »', 'croise'); await alb(f('dahuReve') ? 'Parfait. Il faut que je montre ça au dahu.' : 'Je suis très crédible.', 'gagne'); },
  avec: { appareil: 'Une moustache et un appareil photo. Me voilà journaliste. Mes études auront duré quatre minutes.', echarpe: 'Trop élégant. Même pour Jean-Moustache Duroc.', photo: 'Non, elle est déjà assez floue comme ça.' } };
OBJETS.appareil = { nom: 'l’appareil photo', texte: 'Le vieil appareil de papa. La photo sort toute seule, par la bouche. Le flash réveille les morts et les marmottes.', partout: 'Il ne reste qu’une seule photo. Je la garde pour quelqu’un de TRÈS prétentieux.',
  avec: { plan: 'Je le photographierai plus tard. Là, je suis en pleine enquête.' } };
OBJETS.echarpe = { nom: 'l’écharpe rayée', texte: 'L’écharpe de papa. Bleue et blanche. Très chic. Elle gratte, mais c’est le prix de la classe.', partout: 'Il n’a pas froid.', avec: { cocotte: 'Une cocotte avec une écharpe. C’est mignon, mais ça va brûler.' } };
OBJETS.photo = { nom: 'la photo du dahu', texte: 'La première photo officielle du dahu. Elle est complètement floue. C’est presque un talent.', partout: 'On ne voit rien. On dirait une tartine qui court.', avec: { lettre: 'La lettre est signée, la photo est floue. Si la police me demande, j’ai la moitié d’un dahu.' } };
OBJETS.clesabot = { nom: 'la clé en forme de sabot', texte: 'La clé de la position « À PLAT ». Elle va dans la petite serrure de ma télécommande.', partout: 'Cette clé n’ouvre qu’une chose : la manivelle de ma télécommande.', avec: { telecommande: () => mettreAPlat(), plan: 'Sur le plan, il y a la même clé. Avec trois points d’exclamation et une tête de mort. Une tête de mort avec des cornes.' } };
Object.assign(OBJETS.plan, { texte: 'Le plan du Penchotron. C’est signé « D. ».', utiliser: () => regarderPlan() });

Object.assign(AVEC_BAGHEERA, {
  moustache: () => conversation(['bagheera', 'Un déguisement. Du travail de professionnel, petite. Il te manque juste le chapeau.']),
  appareil: () => conversation(['bagheera', 'Pas de photo. J’ai des ennemis.']),
  echarpe: () => conversation(['bagheera', 'De la laine. Je pourrais la détruire en quatre minutes. Emporte-la, avant que je faiblisse.']),
  photo: () => conversation(['bagheera', 'Brun. Flou. Coupable.']),
  clesabot: () => conversation(['bagheera', 'La clé. Toute cette affaire tient dans ta main. Va lui rendre le monde bien plat, petite.']),
});
Object.assign(AVEC_CACAHOUETE, {
  moustache: () => conversation(['albane', 'Regarde.', 'croise'], ['cacahouete', 'Bonjour, monsieur. Vous avez vu Albane ?']),
  appareil: () => conversation(['cacahouete', 'Prends mon bon profil ! C’est celui avec le ventre !'], ['albane', 'C’est le même des deux côtés.', 'hausse']),
  echarpe: () => conversation(['cacahouete', 'Oh ! Un très très long poisson.']),
  photo: () => conversation(['cacahouete', 'C’est un poulet rôti ?'], ['albane', 'C’est le dahu.'], ['cacahouete', 'Il a l’air bien cuit.']),
  clesabot: () => conversation(['cacahouete', 'Ça ouvre le placard à croquettes ?'], ['albane', 'Non.'], ['cacahouete', 'Alors, c’est une clé de rien du tout.']),
});

const DAHU_P = 98, SOL_P = 186, BAGH_P = 188;
const dahuLa = () => !f('fini3') && !jeu.dahuParti;
const duroc = () => etat.salle === 'papa' && f('dahuSorti') && !f('clePrise');     // elle garde la moustache pendant tout l'entretien
PERSOS.dahu.tete = (avant => () => etat.salle !== 'papa' ? avant() : jeu.gros ? [100, 48] : jeu.dahuParti ? [160, 60] : !f('dahuSorti') ? [58, 62] : dahuCouche() ? [DAHU_P - 8, 112] : [DAHU_P, 92])(PERSOS.dahu.tete);
PERSOS.albane.tete = (avant => () => jeu.gros && jeu.gros.dessin === grosPlan ? [jeu.camX + L / 2, 230] : jeu.gros && jeu.gros.dessin === grosPenchotron ? [jeu.camX + 186, 34] : avant())(PERSOS.albane.tete);
PERSOS.papa.tete = (avant => () => etat.salle === 'papa' ? [160, 196] : avant())(PERSOS.papa.tete);
PERSOS.bagheera.tete = (avant => () => etat.salle === 'papa' ? [BAGH_P, 72] : typeof avant === 'function' ? avant() : avant)(PERSOS.bagheera.tete);

// ------------------------------------------------------------------ les deux gros plans : le plan, puis la vraie machine
const LEGENDES = [['ROUE AUX DENTS LONGUES', 78, 56], ['MARMITE À VAPEUR', 196, 34], ['CRIC GÉANT', 262, 112], ['ICI, LA MAISON', 280, 34], ['TÉLÉCOMMANDE', 46, 164]];
function grosPlan(g) {
  g.drawImage(img['penchotron-plan'], 0, 0); const n = jeu.gros.n || 0;
  texte(g, 'LE PENCHOTRON', L / 2, 14, '#ffffff', { k: 2 }); LEGENDES.slice(0, n).forEach(([t, x, y]) => texte(g, t, borne(x, Police.largeur(t) / 2 + 6, L - Police.largeur(t) / 2 - 6), y, '#fff27a'));
}
async function regarderPlan(premier) {
  const G = jeu.gros = { dessin: grosPlan, n: 0 }; Son.clic();
  try {
    await attendre(500); for (let i = 1; i <= LEGENDES.length; i++) { G.n = i; if (!jeu.passe) Son.cran(); await attendre(320); }
    await conversation(['albane', premier ? 'Alors c’est ÇA, la machine qui fait pencher la maison ?!' : 'Le Penchotron. La machine qui fait pencher la maison.'], ['albane', 'Une marmite qui chauffe, deux roues qui tournent, et un cric géant qui soulève un coin de la maison.']);
    if (premier) await conversation(['albane', 'En bas, c’est écrit : « À cacher là où personne ne regarde jamais. »']);
    else if (f('fini3')) await conversation(['albane', 'Il est au jardin. Et il est réglé sur « MONDE ENTIER ».']);
    else await conversation(['albane', '« À cacher là où personne ne regarde jamais. » Dans la maison, je l’aurais vu. Alors, où ?']);
  } finally { jeu.gros = null; }
}
function grosPenchotron(g) {
  const G = jeu.gros, u = G.u || 0, v = 1 + u * 2, tr = Math.round(Math.sin(jeu.t * 41) * (0.6 + u)), i = img.penchotron;
  g.drawImage(i, 0, 0); g.drawImage(i, 112, 40, 110, 100, 112 + tr, 40, 110, 100);          // la marmite tremble
  const roue = (cx, cy, r, s) => { g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.translate(cx, cy); g.rotate(Math.round(jeu.t * v * s * 8) / 8); g.drawImage(i, cx - r, cy - r, 2 * r, 2 * r, -r, -r, 2 * r, 2 * r); g.restore(); };
  roue(115, 105, 18, 1); roue(78, 103, 10, -1.7);
  for (let k = 0; k < 7; k++) { const w = (jeu.t * 0.4 * v + k / 7) % 1, R = 2 + Math.round(w * 9); g.fillStyle = w > 0.75 ? 'rgba(255,246,232,0.35)' : 'rgba(255,246,232,0.75)'; disque(g, 139 + Math.sin(w * 6 + k * 2) * 7 * w + w * 10, 6 - w * 12 + (k % 2) * 3, Math.min(R, 8)); }
  g.drawImage(img['levier-' + (u < 0.45 ? 'bas' : u < 0.6 ? 'milieu' : 'haut')], 135 + tr, 84 + (u > 0 && u < 0.45 ? Math.floor(jeu.t * 24) % 2 : 0));      // dur comme de la pierre : il tremble, puis il part d'un coup
  texte(g, 'MONDE ENTIER', 157, 74, u > 0.9 && Math.floor(jeu.t * 5) % 2 ? '#ff6b6b' : '#fff27a'); texte(g, 'MAISON', 157, 160, u < 0.1 ? '#fff27a' : '#b9a6e0');
  if (G.loin) return;
  const p = bouche('dahu'), d = img[p ? 'dahu-pose-parle' : 'dahu-pose']; g.drawImage(d, 14, 106 + (p ? Math.round(Math.sin(jeu.t * 20)) : 0));
}

// ------------------------------------------------------------------ la pièce
// Couché derrière le rideau : le tissu est tendu sur son gros ventre, et trois pattes dépassent. Elles gigotent de temps en temps, et quand il parle.
function dahuSousRideau(g) {
  const i = img['papa-rideau'], p = jeu.parole && jeu.parole.qui === 'dahu', n = p ? Math.floor(jeu.t * 9) % 2 : jeu.t % 3.4 < 0.5 ? Math.floor(jeu.t * 12) % 2 : 0, X = 70;
  g.drawImage(i, 0, 86); if (!n) return;
  for (const [y, h, d] of [[48, 9, 1], [64, 14, 1]]) { g.drawImage(img.papa, X, 86 + y, 26, h, X, 86 + y, 26, h); g.drawImage(i, X, y, 26, h, X, 86 + y - d, 26, h); }
}
// La porte, vue de la chambre : derrière, la salle de jeu. La chaise renversée reste devant.
const PORTE_PAPA = { q: [[269, 31], [303, 22], [303, 143], [269, 136]], gonds: 'd', vue: g => { g.drawImage(img.jeux, 296, 10, 50, 150, 262, 0, 50, 150); g.fillStyle = 'rgba(40,14,50,0.25)'; g.fillRect(260, 0, 60, HS); } };
const toupieK = () => jeu.toupie ? ouvrant(jeu.t - jeu.toupie, 2.45, 3.52) : 0;
// Deux tours et quart à partir de sa place (devant Albane, puis derrière), et il file par-dessus la chaise, par la porte.
function toupie() {
  const s = jeu.toupie ? jeu.t - jeu.toupie : 9; if (s > 3.6) return [];
  const n = Math.PI + s * s * 1.681, v = (s - 2.9) / 0.6, x = v < 0 ? 150 + Math.cos(n) * 52 : 150 + 186 * v, y = v < 0 ? 186 + Math.sin(n) * 11 : 175 - 20 * v, h = v < 0 ? 0 : Math.sin(Math.min(1, v) * Math.PI) * 20;
  return [{ y, d: g => { const va = () => { ombre(g, x, y, 24); lutin(g, 'dahu-toupie', x, y + 12 - h, Math.floor(s * 14) % 2); }; if (v > 0) parLaPorte(g, PORTE_PAPA, toupieK(), va); else va(); } }];
}
function dessinDahuPapa(g) {
  const x = DAHU_P, y = SOL_P, p = bouche('dahu'), nu = !f('echarpeMise'), sort = (jeu.t - (jeu.dahuSaute || -9)) / 0.5;
  if (sort < 1) { const X = 40 + (x - 40) * sort, Y = 158 + (y - 158) * sort; ombre(g, X, Y, 24); return lutin(g, 'dahu-court', X, Y + 4 - Math.round(Math.sin(sort * Math.PI) * 16)); }      // il bondit hors du placard
  if (bascule(g, 'dahu-papa', !!(dahuCouche() && jeu.tiltCible), x, y, nu ? ['dahu', 3, 5] : [f('ebloui') ? 'dahu-ebloui' : 'dahu-pose', 0, 2], nu ? ['dahu-tombe', 1, 8] : [f('ebloui') ? 'dahu-ebloui-tombe' : 'dahu-chic-tombe', 0, 16])) return;
  if (dahuCouche() && jeu.tiltCible) { ombre(g, x, y, 40); return nu ? lutin(g, p ? 'dahu-crie' : 'dahu-tombe', x + (p ? 0 : 1), y + 8) : lutin(g, (f('ebloui') ? 'dahu-ebloui-' : 'dahu-chic-') + (p ? 'crie' : 'tombe'), x, y + 16); }
  ombre(g, x + 3, y, 24); if (nu) return lutin(g, p ? 'dahu-parle' : 'dahu', x + (p ? 0 : 3), y + 5);
  lutin(g, p ? 'dahu-pose-parle' : f('ebloui') ? 'dahu-ebloui' : 'dahu-pose', x, y + 2);
}
SALLES.papa = {
  image: 'papa', musique: 'papa', ambiance: 'papa', largeur: 320, solX: [44, 286],
  sol: x => [x > 236 ? 182 : 168, 208], penche: p => basculePapa(p), moustache: () => duroc(),
  acteurs: () => toupie().concat(dahuLa() && f('dahuSorti') ? [{ y: SOL_P, d: dessinDahuPapa }] : []),
  dessin: g => {
    // L'écharpe : un bout coincé dans le troisième tiroir, puis le tiroir grand ouvert et l'écharpe qui pend.
    if (!f('echarpePrise')) { if (f('tiroirOuvert')) g.drawImage(img['papa-tiroir'], 67, 108); else g.drawImage(img['papa-echarpe'], 79, 111); }
    g.drawImage(img['papa-revue'], 210, 88); porteOuverte(g, PORTE_PAPA, toupieK());
    // Au début, dans le jardin, quelque chose fume. Après la fin de l'acte, c'est tout Grenoble qui penche.
    if (f('fini3') || jeu.mondePenche) for (const [x, w] of [[147, 17], [170, 18]]) { g.save(); g.beginPath(); g.rect(x, 59, w, 36); g.clip(); g.translate(167, 77); g.rotate(0.3 + Math.sin(jeu.t * 1.4) * 0.03); g.drawImage(img.papa, 147, 59, 17, 36, -34, -30, 34, 60); g.drawImage(img.papa, 170, 59, 18, 36, 0, -30, 34, 60); g.restore(); }
    else for (let i = 0; i < 3; i++) { const u = (jeu.t * 0.2 + i / 3) % 1; g.fillStyle = u < 0.6 ? '#f4eefc' : '#cfe0f4'; g.fillRect(Math.round(152 + Math.sin(u * 6 + i) * 2), Math.round(93 - u * 22), u < 0.4 ? 2 : 3, 2); }
    // Bagheera en planque sous la couette : il ne dépasse que la tête et le chapeau
    g.save(); g.beginPath(); g.moveTo(BAGH_P - 30, 60); g.lineTo(BAGH_P + 30, 60); for (let x = 30; x >= -30; x -= 5) g.lineTo(BAGH_P + x, 107 + Math.round(Math.sin(x * 0.4) * 2)); g.closePath(); g.clip(); dessinChat(g, 'bagheera', BAGH_P, 143); g.restore();
    if (dahuLa() && !f('dahuSorti')) {
      if (dahuCouche()) dahuSousRideau(g);
      else { const h = Math.round(Math.max(0, Math.sin(jeu.t * 0.9)) * 4), p = bouche('dahu'); g.save(); g.beginPath(); g.rect(0, 40, 70, 47); g.clip(); lutin(g, p ? 'dahu-parle' : 'dahu', 38 + (p ? 0 : 3), 160 - h); g.restore(); }
    }
    if (f('echarpeMise') && !f('clePrise') && !jeu.cleTombe) { g.drawImage(img['papa-cle'], 232 + Math.round(borne(jeu.lampes.a * 8, -3, 3)), 42); if (jeu.t % 1.6 < 0.4) { g.fillStyle = '#fffbe0'; g.fillRect(240, 54, 1, 5); g.fillRect(238, 56, 5, 1); } }
  },
  dessus: g => { const u = jeu.flash ? 1 - (jeu.t - jeu.flash) / 0.7 : 0; if (u > 0) { g.globalAlpha = Math.ceil(u * 5) / 5; g.fillStyle = '#ffffff'; g.fillRect(0, 0, L, HS); g.globalAlpha = 1; } },
  entree: async () => {
    etat.piste = 'papa'; if (f('papaVu')) return rattraperPente(); drapeau('papaVu');
    await conversation(['albane', 'La chambre de papa. La chaise a perdu. Le bazar a gagné.', 'gagne'], ['albane', 'Monsieur le dahu ? Je sais que vous êtes là.', 'croise'], ['dahu', 'Il n’y a personne ! Il n’y a que des chaussettes !'], ['albane', 'Des chaussettes qui parlent ?', 'hausse'], ['dahu', 'C’est la nouvelle collection !']);
    await conversation(['albane', 'Où est votre machine ? Où est le Penchotron ?', 'explique'], ['dahu', 'Tu ne le trouveras JAMAIS ! Il est beaucoup trop gros pour qu’on le remarque !'], ['dahu', 'Pour l’instant, il penche une maison. Mais à l’heure du goûter, il penchera le MONDE ENTIER !'],
      ['albane', 'Sauf si je remets tout à plat. Avec la clé que vous avez autour du cou.', 'pense'], ['dahu', '... Quel cou ?']);
    await conversation(['bagheera', 'Psst. Petite. Sous la couette.'], ['albane', 'Bagheera ?! Tu n’étais pas dans ma chambre ?', 'surprise'], ['bagheera', 'Je suis en planque. Un chat noir, une couette, un mobile. Viens me parler, si tu sèches.']);
    await rattraperPente();
  },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [[0, 0, 220, 40], [0, 40, 90, 12]], regarder: 'Un plafond en pente. Papa s’y cogne tous les matins. C’est son vrai réveil.', prendre: 'Il est cloué. Heureusement pour nous deux.', parler: 'Tu as mal, toi aussi, quand il se cogne ?' },
    { id: 'velux', nom: 'le velux', zone: [20, 46, 79, 34], regarder: 'Le velux. La nuit, papa regarde les étoiles. Après deux étoiles, il ronfle.', prendre: 'Trop haut. Et le dahu s’échapperait par là. Enfin, il essaierait.', parler: 'Bonjour, le ciel. Vous au moins, vous êtes droit.' },
    { id: 'plante', nom: 'la plante', zone: [94, 68, 27, 30], petit: true, pos: [120, 178, -1, 'dos'], regarder: 'La plante de papa. Il l’arrose quand il y pense. Elle pense plus souvent que lui.', prendre: 'Elle est bien là. C’est la seule chose rangée de la pièce.', parler: 'Tu as vu quelque chose ? ... Elle fait la plante.' },
    { id: 'commode', nom: 'la commode', zone: [70, 88, 45, 50], pos: [130, 180, -1, 'dos'], regarder: () => alb(f('tiroirOuvert') ? 'La commode de papa. Le troisième tiroir s’est ouvert tout seul, quand la maison a penché à droite.' : 'La commode de papa. Le troisième tiroir est coincé. Il y a un bout de laine rayée qui dépasse.'),
      prendre: async () => { if (f('tiroirOuvert')) return f('echarpePrise') ? alb('Le reste, ce sont des caleçons. Une héroïne a ses limites.') : prendreEcharpe(); hero.pose = 'attrape'; Son.non(); await alb('Je tire... Coincé ! La maison penche à gauche, et le tiroir s’accroche. Il lui faudrait l’autre pente.', 'pense'); }, parler: 'Ouvre-toi, tiroir ! ... Papa dit « s’il te plaît ». Ça ne marche pas non plus.' },
    { id: 'echarpe', nom: 'l’écharpe', zone: [73, 108, 17, 37], petit: true, si: () => f('tiroirOuvert') && !f('echarpePrise'), pos: [130, 180, -1, 'dos'], regarder: 'Une écharpe rayée, bleue et blanche. Très chic. C’est papa qui le dit.', prendre: () => prendreEcharpe(), parler: 'Tu grattes toujours autant ?' },
    { id: 'fenetre', nom: 'la fenêtre', zone: [[130, 46, 74, 50]], pos: [160, 178, 1, 'dos'], vivant: true, regarder: () => f('fini3') ? regarderGrenoble() : conversation(['albane', 'Grenoble, tout en bas. Toute plate. D’ici, on comprend que ça agace un dahu.'], ['albane', 'Tiens ? Il y a un petit nuage de fumée, dans notre jardin. Papa fait un barbecue ? En visio ?', 'pense']),
      prendre: () => alb(f('fini3') ? 'Je ne peux pas redresser Grenoble avec les mains. J’ai essayé.' : 'Les rideaux, on dirait la nuit avec des trous pour l’accrocher.'), parler: () => alb(f('fini3') ? 'TENEZ BON, GRENOBLE !' : 'Coucou Grenoble ! ... Elle ne répond pas. Elle est à mille mètres.') },
    { id: 'lit', nom: 'le lit de papa', zone: [118, 100, 128, 42], pos: [200, 178, -1, 'dos'], regarder: 'Le lit de papa. Il dit qu’il le fera « après ». On ne sait pas après quoi.', prendre: 'Faire le lit ? Pendant une enquête ? On ne touche pas à la scène du crime.', parler: 'Debout là-dedans ! ... Ah, non, c’est juste une couette.' },
    { id: 'lampe', nom: () => f('echarpeMise') && !f('clePrise') ? 'la clé, sur la lampe' : 'la lampe', zone: () => f('echarpeMise') && !f('clePrise') ? [224, 32, 28, 36] : [230, 32, 16, 18], petit: true, pos: [232, 186, 1, 'dos'], vivant: true,
      regarder: () => alb(f('echarpeMise') && !f('clePrise') ? 'La clé en forme de sabot pend à la lampe. Elle ne tient que par un petit bout de ficelle.' : 'Elle éclaire en haut et en bas. Au milieu, débrouille-toi.'),
      prendre: async () => { if (!f('echarpeMise') || f('clePrise')) return alb('Aïe ! Chaude. Elle aussi, elle a ses limites.'); hero.pose = 'attrape'; await alb('Hnnng... Trop haut !'); if (f('ebloui')) return alb('Mais elle ne tient que par une ficelle. Une bonne secousse, du côté où il tombe...', 'pense'); await conversation(['dahu', 'Bas les pattes, Duroc ! Je vous surveille !'], ['albane', 'Tant qu’il y voit clair, il ne la quittera pas des yeux.', 'pense']); }, parler: 'Tu as une clé qui pend. Tu le savais ?' },
    { id: 'tableau', nom: 'le tableau', zone: [222, 58, 22, 25], petit: true, pos: [222, 182, 1, 'dos'], regarder: 'Une montagne. Elle est droite, et c’est le tableau qui penche. Ou l’inverse.', prendre: 'Je l’ai redressé. Il s’est repenché. On ne s’est pas mis d’accord.', parler: 'Il fait froid, là-haut ?' },
    { id: 'chaise', nom: 'la chaise', zone: [242, 131, 64, 38], pos: [236, 190, 1], bas: true, vivant: true, regarder: 'La chaise du dahu. La fameuse chaise « imbattable ». Elle a perdu par K.-O.', prendre: async () => { await alb('Je la relève ? ... Non. Elle se repose. Elle a beaucoup donné.'); if (dahuLa()) await conversation(['dahu', 'TRAÎTRESSE !'], ['albane', 'Il lui en veut encore.', 'hausse']); }, parler: 'C’était un beau match.' },
    { id: 'porte', fleche: [286, 100, 'droite'], nom: 'la porte', zone: [262, 8, 46, 122], pos: [272, 186, 1], sortie: () => changerSalle('jeux', 446, 178, -1) },
    { id: 'bagheera', nom: 'Bagheera', vivant: true, zone: [BAGH_P - 17, 76, 34, 32], pos: [214, 182, -1], regarder: 'Une forme noire dans la couette, avec un chapeau. Elle croit que personne ne la voit.', prendre: () => conversation(['albane', 'Viens là, toi.'], ['bagheera', 'Non. Je suis une couette.']), parler: () => parlerBagheera(), avec: AVEC_BAGHEERA },
    { id: 'revue', nom: 'la revue de papa', zone: [210, 88, 18, 20], petit: true, pos: [222, 180, -1, 'dos'], vivant: true, regarder: () => lireRevue(), prendre: () => lireRevue(), parler: 'Lequel d’entre vous empêche papa de dormir ? ... Personne. Il s’endort page deux.' },
    { id: 'chaussette', nom: 'la chaussette', zone: [139, 139, 18, 11], petit: true, pos: [166, 176, -1], bas: true, regarder: 'Une chaussette toute seule. Sa sœur est dans le sèche-linge. C’est une longue histoire.', prendre: 'Je ne touche pas aux chaussettes de papa sans gants. Ni avec.', parler: 'Elle te cherche partout, tu sais.' },
    { id: 'chausson', nom: 'le chausson', zone: [190, 138, 25, 12], petit: true, pos: [222, 176, -1], bas: true, regarder: 'Le chausson de papa. Il en met un seul : en visio, on ne voit pas les pieds.', prendre: 'Il est encore tiède. Papa vient de passer, ou bien c’est Cacahouète.', parler: 'Et l’autre, il est en réunion ?' },
    { id: 'placard', nom: () => dahuLa() && !f('dahuSorti') ? 'le rideau qui a des cornes' : 'le placard bas', zone: () => dahuLa() && !f('dahuSorti') && dahuCouche() ? [[0, 62, 67, 92], [58, 130, 36, 34]] : [[0, 62, 67, 90]], pos: [92, 186, -1], vivant: true,
      regarder: () => !dahuLa() || f('dahuSorti') ? alb('Le placard bas. Il sent la chèvre.') : alb(dahuCouche() ? 'Trois sabots dépassent du rideau. Les chaussettes n’ont pas de sabots.' : 'Deux cornes dépassent du rideau. Pour se cacher, il a choisi le plus petit placard de la maison.'),
      prendre: async () => { if (!dahuLa() || f('dahuSorti')) return alb('Des cartons, une valise et des poils de dahu. Je referme.'); Son.rideau(); await attendre(400); await conversation(['dahu', 'Occupé !'], ['albane', 'Il tient le rideau de l’intérieur. De force, je n’y arriverai pas. Il faut qu’il AIT ENVIE de sortir.', 'pense']); },
      parler: () => dahuLa() ? (f('dahuSorti') ? parlerDuroc() : parlerCachette()) : alb('Il y a quelqu’un ? ... Non. Enfin.'), avec: { moustache: () => entretien(), appareil: () => montrerTropTot(), echarpe: () => montrerTropTot(), clesabot: 'Non : cette clé va dans la télécommande.', chaussurepropre: () => conversation(['dahu', 'C’est quoi, cette chaussure ?'], ['albane', 'Rien. Une idée. Pour plus tard.', 'pense']) } },
    { id: 'dahu', nom: 'le dahu', zone: () => dahuCouche() ? [DAHU_P - 42, 132, 88, 56] : [DAHU_P - 26, 98, 54, 90], si: () => dahuLa() && f('dahuSorti'), pos: [172, 190, -1], vivant: true,
      regarder: () => alb(f('ebloui') ? 'Il voit des étoiles. Il essaie de leur signer des autographes.' : f('echarpeMise') ? 'Le dahu en écharpe. Il faut reconnaître que ça lui va bien. Je ne le lui dirai jamais.' : 'Le dahu. Il sourit. Enfin, il essaie. Ça lui fait mal.'),
      prendre: () => f('echarpeMise') ? alb('Il n’a plus la clé. Elle est sur la lampe.') : conversation(['dahu', 'On touche avec les YEUX, Duroc !']), parler: () => parlerDuroc(),
      avec: { echarpe: () => habiller(), appareil: () => photographier(), photo: () => conversation(['dahu', 'Alors, la photo ? Je suis beau ?'], ['albane', 'Vous êtes... très doux. Sur les bords.', 'hausse']), chaussurepropre: () => conversation(['dahu', 'Je ne fais pas de publicité pour les chaussures.'], ['albane', 'Dommage. Elle est à votre pied. Enfin, à votre sabot.', 'pense']), telecommande: () => piloter(), clesabot: () => mettreAPlat() } },
  ],
};

// ------------------------------------------------------------------ les préparatifs
async function prendreEcharpe() { drapeau('echarpePrise'); Son.fouille(); await gagner('echarpe'); await alb('L’écharpe chic de papa. Il la met pour les grandes occasions. Il n’y a jamais de grande occasion.'); }
async function lireRevue() {
  if (f('revueLue')) return alb('« Cornes et Montagnes ». Grand reporter : Jean-Moustache Duroc. Sur sa photo, on ne voit que sa moustache.');
  await alb('« Apprendre à ranger », tome 1. Jamais ouvert. Et... « CORNES ET MONTAGNES », la revue de papa !'); await alb('En couverture : un chamois qui se prend pour une vedette. Page 12 : « Le dahu existe-t-il vraiment ? »');
  await alb('Il y a une photo toute floue, signée Jean-Moustache Duroc, grand reporter. De lui, on ne voit que sa moustache.', 'hausse'); drapeau('revueLue');
  await conversation(['albane', 'Donc, n’importe qui avec une moustache pourrait être Jean-Moustache Duroc. Même quelqu’un de dix ans.', 'pense'], ['albane', 'Et les déguisements sont dans la commode de la salle de jeu...', 'gagne']);
}
async function parlerCachette() {
  for (;;) {
    const c = await choisir(['Sortez de là !', 'Où est le Penchotron ?', 'Vous devez être très célèbre, non ?', 'Je reviendrai.']);
    if (c === 0) await conversation(['dahu', 'Je ne peux pas, je suis un rideau.'], ['albane', 'Un rideau avec des cornes.', 'croise'], ['dahu', 'Un rideau de MONTAGNE.']);
    else if (c === 1) await conversation(['dahu', 'Cherche ! Il est grand comme une vache, il fume, et il sonne comme un troupeau !'], ['albane', 'Et personne ne l’a vu ?', 'hausse'], ['dahu', 'J’ai mis une bâche. Les humains ne regardent JAMAIS sous les bâches.']);
    else if (c === 2) {
      await conversation(['dahu', 'Célèbre ?! HÉLAS ! Cent ans que je pose sur toutes les crêtes ! Et toutes les photos sont FLOUES !'], ['albane', 'Toutes ?', 'hausse'], ['dahu', 'TOUTES ! Un seul journal me comprend : « Cornes et Montagnes ». J’attends leur grand reporter depuis 1962.'], ['dahu', 'Pour lui, je sortirais. Pour lui SEUL.']); drapeau('dahuReve');
      if (!f('revueLue')) await alb('« Cornes et Montagnes »... Papa lit ça au lit, je crois.', 'pense');
    } else { await conversation(['dahu', 'Je ne serai pas là !']); return; }
  }
}
const montrerTropTot = () => conversation(['albane', 'J’ai quelque chose pour vous.'], ['dahu', 'Je ne reçois PERSONNE. Sauf la presse.']);

// ------------------------------------------------------------------ l'entretien avec Jean-Moustache Duroc
async function entretien() {
  if (f('dahuSorti')) return;
  await allerVers(174, 190); hero.dir = -1; await alb('Moustache... en place.', 'croise');
  if (dahuCouche()) { await conversation(['albane', 'Bonjour. Jean-Moustache Duroc, de « Cornes et Montagnes ».', 'croise'], ['dahu', 'DUROC ?! Maintenant ?! Je suis COINCÉ sur le côté ! On ne reçoit pas la presse couché !'], ['albane', 'Il veut être debout. Il lui faut la pente à droite.', 'pense']); return; }
  perdre('moustache'); drapeau('dahuReve'); jeu.moustache = true;
  await conversation(['albane', 'Bonjour. Jean-Moustache Duroc, de « Cornes et Montagnes ».', 'croise'], ['dahu', 'DUROC ?! LE Jean-Moustache Duroc ?!']);
  Son.rideau(); await attendre(300); jeu.dahuSaute = jeu.t; drapeau('dahuSorti'); jeu.moustache = false; hero.dir = -1; await attendre(500); Son.atterri(); jeu.secousse = 1; await attendre(350);
  await conversation(['dahu', 'ENFIN ! Vous êtes... plus petit que je pensais.'], ['albane', 'C’est la montagne. Ça tasse.', 'croise'], ['dahu', 'Et votre photographe ?'], ['albane', 'C’est moi aussi. Le journal est très pauvre.', 'hausse'],
    ['dahu', 'Une photo ! NETTE ! Attendez... On ne photographie pas un génie le cou nu. Il me faut une tenue. Quelque chose de CHIC.']);
  if (a('echarpe')) await alb('Quelque chose de chic... Justement, j’ai ce qu’il faut.', 'pense');
}
async function parlerDuroc() {
  if (dahuCouche()) return conversation(['dahu', f('ebloui') ? 'Des étoiles... Partout des étoiles... Je suis une VEDETTE...' : 'Duroc ! Ne notez pas que je suis tombé ! Notez que le sol est monté !']);
  if (f('ebloui')) return conversation(['dahu', 'Je ne vois plus rien ! C’est donc ça, la gloire ?'], ['albane', 'Il ne voit plus rien. Ni moi, ni la clé.', 'pense']);
  if (f('echarpeMise')) return conversation(['dahu', 'Je suis prêt ! J’ai rentré le ventre ! Dépêchez-vous !'], ['albane', a('appareil') ? 'Il ne manque que la photo.' : 'Il me faudrait un appareil photo. Papa en a un vieux, rangé dans un carton.', 'pense']);
  for (;;) {
    const c = await choisir(['Parlez-nous de votre machine.', 'Pourquoi pencher le monde ?', 'Vos projets pour la photo ?', 'Merci, ce sera tout.']);
    if (c === 0) await conversation(['dahu', 'Le Penchotron ! Une marmite à fondue, un cric de tracteur, deux roues dentées. Je l’ai construit en une nuit !'], ['albane', 'Et où peut-on l’admirer ?', 'explique'], ['dahu', 'Au j... Ha ! Bien essayé, Duroc ! Notez : « Le génie reste mystérieux. »']);
    else if (c === 1) await conversation(['dahu', 'Parce que le monde est fait pour ceux qui ont les pattes pareilles.'], ['albane', '...', 'face'], ['dahu', 'Ne notez pas ça. Notez : « HA HA HA ».']);
    else if (c === 2) await conversation(['dahu', 'De trois quarts. Le vent dans la barbe. Et au cou, quelque chose de CHIC. En laine. Rayé, si possible.']);
    else return conversation(['dahu', 'C’était très intéressant. Surtout moi.']);
  }
}
async function habiller() {
  if (dahuCouche()) return conversation(['dahu', 'Je ne m’habille pas couché ! Je ne suis pas un pyjama !'], ['albane', 'Il faut d’abord le relever.', 'pense']);
  await conversation(['albane', 'Écharpe en laine de Chartreuse. Rayée. La même que les grandes vedettes.', 'explique'], ['dahu', 'Oh. OH. Elle gratte ! C’est donc du LUXE !'], ['albane', 'Par contre, la clé, là... Elle fait des reflets. On ne verra qu’elle.', 'pense'], ['dahu', 'Plus qu’elle que MOI ?! Scandale ! Je l’accroche à la lampe. Bien haut. Et je la SURVEILLE.']);
  perdre('echarpe'); drapeau('echarpeMise'); Son.prendre(); await attendre(500); await conversation(['dahu', 'Alors ? Comment suis-je ?'], ['albane', 'Impossible à décrire.', 'croise']);
}
async function photographier() {
  if (dahuCouche()) return conversation(['dahu', 'PAS couché ! Je refuse ! Mon agent refuse ! Je suis mon agent !']);
  if (f('ebloui')) return alb('Il n’y a plus de photos. Et il n’y a plus de dahu qui y voit clair.');
  if (!f('echarpeMise')) return conversation(['dahu', 'Pas encore ! J’ai le cou tout nu ! Il me faut quelque chose de CHIC !']);
  await conversation(['albane', 'Regardez bien le petit oiseau.', 'explique'], ['dahu', 'Quel ois...']); hero.pose = 'tend'; await attendre(200);
  Son.photo(); jeu.flash = jeu.t; drapeau('ebloui'); perdre('appareil'); await attendre(1500); await gagner('photo');
  await conversation(['dahu', 'JE NE VOIS PLUS RIEN ! Que des étoiles ! ... C’est MERVEILLEUX ! Elle est belle, la photo ?'], ['albane', 'Elle est...', 'pense'], ['albane', 'Elle est complètement floue.', 'surprise'], ['dahu', 'Pardon ?'], ['albane', 'Elle est complètement FOLLE ! Je disais : folle !', 'hausse']);
  await alb('Il n’y voit plus rien. La clé pend à la lampe. Et moi, j’ai un bouton rouge dans la poche.', 'pense');
}
// La maison a pu pencher pendant qu'Albane était dans une autre pièce : le tiroir et la clé suivent quand même.
async function rattraperPente() {
  if (f('pente') > 0 && !f('tiroirOuvert')) return ouvrirTiroir();
  if (f('ebloui') && !f('clePrise') && f('pente') < 0) { await alb('Il est déjà par terre. Et la ficelle est en train de lâcher...', 'surprise'); return tomberCle(); }
}
async function ouvrirTiroir() { drapeau('tiroirOuvert'); Son.toc(); await alb('Le troisième tiroir s’est ouvert tout seul ! Il y a une écharpe dedans.', 'surprise'); }
async function basculePapa(p) {
  if (p > 0 && !f('tiroirOuvert')) { await ouvrirTiroir(); if (dahuLa() && !f('dahuSorti')) await conversation(['dahu', 'Ah ! Debout ! On est bien mieux, dans ce placard, quand on est debout !']); return true; }
  if (!dahuLa()) return false;
  if (p > 0) { await conversation(['dahu', hasard(['Debout ! Le monde est bien fait, quand je le fais.', 'Ah, voilà. À cette hauteur, je suis d’accord avec moi-même.'])]); return true; }
  Son.badaboum(); await attendre(1900);
  if (!f('dahuSorti')) { await conversation(['dahu', hasard(['Aïe ! Ce placard est trop PETIT pour tomber dedans !', 'Aïe ! Une valise ! AÏE ! Une autre valise !', 'Les chaussettes vont TRÈS BIEN, merci !'])]); return true; }
  if (!f('ebloui')) { if (f('echarpeMise')) await conversation(['albane', 'La clé se décroche !', 'surprise'], ['dahu', 'HOP ! Attrapée au vol ! J’ai l’œil, Duroc ! Je la raccroche.'], ['albane', 'Zut. Tant qu’il y voit clair, ça ne marchera pas.', 'pense']); else await conversation(['dahu', 'Duroc ! Un tremblement de terre ! Relevez-moi avant d’écrire l’article !']); return true; }
  await tomberCle(); return true;
}
async function tomberCle() {
  jeu.cleTombe = true; const t0 = jeu.t; Son.cran();
  jeu.effets.push({ type: 'cle', t0, duree: 1.3, dessin: (g, s) => { const u = Math.min(1, s / 0.5), v = borne((s - 0.5) / 0.7, 0, 1); g.drawImage(img.clesabot, Math.round(228 + (hero.x - 10 - 228) * v), Math.round(42 + (hero.y - 62) * u * u - Math.sin(v * Math.PI) * 7)); } });
  await attendre(1250); hero.pose = 'baisse'; await attendre(350); drapeau('clePrise'); jeu.cleTombe = false; await gagner('clesabot');
  await conversation(['albane', 'LA CLÉ ! Je l’ai !', 'gagne'], ['dahu', 'Duroc ? C’était quoi, ce « cling » ? Duroc, pourquoi vous avez une voix de petite fille ?'], ['albane', 'Parce que je SUIS une petite fille. Albane. Dix ans. Et plus du tout de moustache.', 'croise'], ['dahu', 'TRAHISON ! La presse n’est plus ce qu’elle était !']);
  await alb('La clé sabot. Et sur ma télécommande, une serrure sabot. Je me demande bien ce que ça va donner.', 'pense');
}

// ------------------------------------------------------------------ À PLAT ! Et la fin de l'acte 3
async function regarderGrenoble() { await alb('Grenoble penche. Les trams doivent rouler tout seuls. Et la piscine doit être en train de visiter la ville.', 'surprise'); await alb('La machine est en bas, au jardin. Il faut que j’y aille.'); }
async function mettreAPlat() {
  if (etat.salle !== 'papa') return alb('Je veux faire ça devant LUI. Il faut qu’il voie ça. Il est dans la chambre de papa.', 'croise');
  await conversation(['albane', 'La clé sabot... dans la serrure sabot.', 'pense'], ['dahu', 'Ce petit « clic »... Non. NON ! Pas À PLAT ! Tout, mais PAS À PLAT !']);
  await choisir(['Tourner la manivelle', 'Tourner la manivelle lentement, en le regardant', 'Tourner la manivelle en sifflotant']);
  perdre('clesabot'); hero.fige = true; hero.pose = 'tend'; Son.cran(); await attendre(250); Son.cran(); await attendre(250); Son.cran(); jeu.musique = 'dahu';
  try {
    boumGeneral(0); hero.pose = 'surprise'; await attendre(2200);
    await conversation(['albane', 'C’est... droit. La maison est DROITE !', 'gagne'], ['dahu', 'C’est plat. C’est tout PLAT. Mes pattes... elles ne savent plus... Je... JE TOURNE !']);
    jeu.dahuParti = true; jeu.toupie = jeu.t; Son.toupie(); hero.pose = 'surprise';
    await attendre(3500); Son.porte(); await attendre(400); Son.badaboum(); jeu.secousse = 2; await attendre(1900);
    await conversation(['albane', 'Il est parti en tournant par la porte. Puis l’escalier. Puis l’autre escalier.', 'hausse'], ['albane', 'Ça va, monsieur ?', 'explique'], ['dahu', 'TRÈS BIEN ! JE PRENDS L’AIR !']);
    await alb('J’ai gagné ? La maison est à plat. C’est fini. J’ai GAGNÉ !', 'gagne'); jeu.musique = ''; await attendre(700);
    Son.penchotron(); for (let i = 0; i < 5; i++) { jeu.secousse = 2 + i * 0.5; await attendre(320); }
    await conversation(['albane', 'C’est quoi, ce bruit ? Ça vient du jardin...', 'surprise']); hero.fige = false; await allerVers(160, 180); hero.pose = 'dos'; hero.fige = true; await attendre(500);
    const G = jeu.gros = { dessin: grosPenchotron, u: 0 }; jeu.musique = 'dahu'; await attendre(900);
    await conversation(['albane', 'LE PENCHOTRON ! Il était dans le JARDIN ! Sous une BÂCHE !'], ['dahu', 'Tu as gagné une MAISON, petite humaine ! Une seule !'], ['dahu', 'Mais ici, sur la machine, il y a un AUTRE levier !'], ['albane', 'Ne touchez pas à ce levier !'], ['dahu', 'Moi aussi, j’ai du mal à ne pas appuyer !']);
    Son.levier(); for (let t0 = jeu.t, u = 0; u < 1 && !jeu.passe;) { u = Math.min(1, (jeu.t - t0) / 1.1); G.u = u; await attendre(16); } G.u = 1; Son.penchotron(); await attendre(1500);
    await conversation(['dahu', 'MONDE ENTIER ! Au goûter, plus rien ne sera plat ! NULLE PART ! Même pas les CRÊPES !']);
    jeu.gros = null; jeu.mondePenche = true; hero.pose = 'surprise'; hero.fige = false; boumGeneral(4); await attendre(1700);
    await conversation(['albane', 'Grenoble PENCHE ! Toute la ville !', 'surprise'], ['papa', 'Albane ? Dans ma visio, tout le monde a glissé du même côté. C’est la connexion ?'], ['albane', 'Oui, papa ! C’est la connexion !', 'hausse'], ['albane', 'Le dahu est au jardin, avec sa machine. Et le goûter est dans une heure. J’arrive.', 'croise']);
  } finally { jeu.gros = null; jeu.musique = null; hero.fige = false; }
  drapeau('pente', 4); drapeau('fini3'); jeu.dahuParti = jeu.mondePenche = false; Son.gagne(); await attendre(900); await fondu(true); jeu.occupe = false; sauver(); jeu.mode = 'fin'; jeu.finT0 = jeu.t; jeu.tilt = jeu.tiltCible = 0;
}
// Après le carton : direction le jardin.
function acte4() {
  Son.clic(); drapeau('acte4'); Object.assign(jeu, { mode: 'jeu', musique: null, noir: 1, noirCible: 0, focus: null, scene: null });
  jeu.tilt = jeu.tiltCible = penteVoulue(); hero.fige = false; hero.pose = 'face';
  lancer(async () => { await attendre(700); await alb('Direction le jardin ! Par la porte du salon. Le monde entier compte sur moi. Et le goûter aussi.', 'gagne'); });
}
