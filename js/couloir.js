'use strict';
// Décor 2 : le couloir de l'escalier en colimaçon.
// Par la porte entrouverte de la salle de bain, on voit ce que son bras va pêcher : le canard sur le lavabo, et le sèche-cheveux à son crochet.
// La porte coulissante est peinte entrouverte. On la redessine à la place voulue : coincée (presque fermée), puis rentrée dans le mur.
const COULISSE = {
  coincee: 8, ouverte: -9, images: {},
  montant: y => 251 - (y - 44) * 0.082, battant: y => 262 - (y - 44) * 0.0742, fond: y => 281 - (y - 30) * 0.0646,      // les bords, ligne par ligne
  haut: x => 44 - (x - 252) * 0.57, bas: x => 171 + (x - 240) * 0.225,
  // Derrière le battant, la suite de la salle de bain : son ombre contre le mur, puis le carrelage, sans répéter la lampe ni le lavabo.
  fondOuvert() {
    const c = toile(L, HS), g = c.getContext('2d'), i = img['couloir-escalier'];
    for (let y = 26; y < 180; y++) for (let x = Math.floor(this.montant(y)) + 1; x <= this.battant(y) + 5; x++) {
      if (y < this.haut(x) || y > this.bas(x)) continue;
      const d = x - this.montant(y), yy = y < 45 || y > 164 ? y : y < 62 ? y + 20 : y > 100 && y < 132 ? y - 38 : y, b = this.battant(yy);
      g.drawImage(i, Math.round(y < 45 ? Math.max(x + 10, 264) : y > 164 ? x + 11 : d < 5 ? b + d : b + 5 + (d - 5) % 8), y < 45 ? Math.round(Math.max(38, Math.min(43, y))) : Math.min(yy, 174), 1, 1, x, y, 1, 1);
    }
    return c;
  },
  battantA(s) {
    const c = toile(L, HS), g = c.getContext('2d'), i = img['couloir-escalier'];
    for (let y = 26; y < 180; y++) {
      const m = Math.round(this.montant(y)), yy = borne(y, 47, 168), m2 = Math.round(this.montant(yy)), w = Math.round(this.battant(yy)) - m2 + 1;
      for (let x = m; x < m + w + s; x++) {
        if (y < this.haut(x) + 1 || y > this.bas(x) || x > this.fond(y)) continue;
        const k = x - m - s, nu = k < 3 && yy > 106 && yy < 128; g.drawImage(i, m2 + (k >= 3 ? k : x - m < 3 && s > 0 ? x - m : 3) + (nu ? 2 : 0), nu ? yy - 24 : yy, 1, 1, x, y, 1, 1);      // la poignée n'est peinte qu'une fois
      }
      if (s < 0) { g.fillStyle = 'rgba(40,20,50,0.35)'; if (y > this.haut(m) + 1 && y < this.bas(m)) g.fillRect(m, y, 1, 1); }
    }
    return c;
  },
  dessin(g, s, objets) {
    s = Math.round(s); if (s < 0) g.drawImage(this.images.fond = this.images.fond || this.fondOuvert(), 0, 0);
    objets(); if (s) g.drawImage(this.images[s] = this.images[s] || this.battantA(s), 0, 0);
  },
  // Coincée, elle tremble, puis elle part d'un coup et rebondit un peu au fond.
  place() {
    if (f('bainOuvert') || f('bainVu')) {
      const s = jeu.t - (jeu.porteBain || -9); if (s >= 1.3 || s < 0) return this.ouverte;
      if (s < 0.6) return this.coincee + (Math.floor(s * 22) % 2 ? -1 : 0);
      const u = (s - 0.6) / 0.7, v = u < 0.45 ? (u / 0.45) ** 2 : 1 - 0.18 * Math.sin((u - 0.45) / 0.55 * Math.PI); return this.coincee + (this.ouverte - this.coincee) * v;
    }
    return this.coincee;
  },
};
async function decoincerBain() {
  if (!f('fini') || f('bainOuvert') || f('bainVu')) return;
  hero.pose = 'surprise'; drapeau('bainOuvert'); jeu.porteBain = jeu.t; Son.verrou(); await attendre(600); Son.coulisse(); await attendre(330); Son.claque(); jeu.secousse = 2; await attendre(500);
  await alb('La porte de la salle de bain ! La pente l’a décoincée. Merci, la pente.', 'surprise');
}
SALLES.couloir = {
  image: 'couloir-escalier', musique: 'couloir', ambiance: 'couloir', pas: 'dalle', largeur: 320, solX: [30, 300],
  sol: x => [x < 72 ? 194 : x > 270 ? 192 : 186, 204],
  acteurs: () => f('reveilMarche') ? [{ y: 205, d: g => {
    const u = (jeu.t - (jeu.cacaPas || -9)) / 0.62, x = cacaX(); if (u >= 1 || u < 0) return dessinChat(g, 'cacahouete', x, 205);
    const h = Math.round(Math.abs(Math.sin(u * Math.PI * 2)) * 9); ombre(g, x, 205, 24); pose(g, 'cacahouete-court' + (1 + Math.floor(jeu.t * 11) % 2), x, 205 - h, { mir: true }); g.drawImage(img.canard, Math.round(x + 24 - jeu.camX), 205 - h - 33);
  } }] : [],
  penche: async p => { if (p < 0 || !f('hublotVu') || f('hublotPalier')) return false; await alb('Le hublot ! Il bouge !', 'surprise'); await hublotVersPalier(); return true; },
  dessin: g => {
    if (f('hublotPalier') || jeu.hublotRoule) g.drawImage(img['sans-hublot'], 78, 66); else g.drawImage(img.hublot, 81, 68);
    if (!f('racletteOk')) g.drawImage(img['couloir-fromage'], 110, 130);      // dans la « cave à vin », on devine un fromage
    if (!f('caveOuverte')) g.drawImage(img['couloir-cadenas'], 132, 116);
    COULISSE.dessin(g, COULISSE.place(), () => {
      if ((f('bras') || 0) < 2) g.drawImage(img['couloir-canard'], 262, 95);
      if (!f('secheVu')) g.drawImage(img['couloir-seche'], 253, 119);
    });
    if (f('skateParti')) g.drawImage(img['sans-skate'], 65, 111);
    g.drawImage(img[f('panne') && !f('courant') ? 'couloir-disjoncteur-bas' : 'couloir-disjoncteur-haut'], 284, 34);
  },
  // Dans la pénombre, le levier rouge du disjoncteur clignote un peu : c'est là qu'il faut regarder.
  lueurs: g => { if (Math.floor(jeu.t * 2) % 2) { g.fillStyle = '#ff5a4a'; g.fillRect(291, 61, 2, 2); } },
  yeux: () => f('reveilMarche') ? [[cacaX() - 10, 157, 7, 6], [cacaX() - 1, 159, 7, 6]] : [],
  entree: async () => {
    await decoincerBain(); if (f('couloirVu')) return; drapeau('couloirVu');
    await alb('L’escalier était déjà tordu avant. Aujourd’hui, il est presque droit.');
  },
  surSol: { bille: () => alb('Ici, elle roulerait derrière les toilettes. Et je n’irai PAS la chercher derrière les toilettes.') },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [135, 0, 160, 30], regarder: 'Une petite lampe ronde. Elle me regarde. Je la regarde.', prendre: 'Non merci, j’ai déjà un plafond.', parler: 'Eh oh, la lampe ! ... Elle n’est pas une lumière.' },
    { id: 'disjoncteur', nom: 'le disjoncteur', zone: [283, 34, 22, 36], petit: true, pos: [284, 198, 1], regarder: () => regarderDisjoncteur(), prendre: () => toucherDisjoncteur(), parler: 'CLAC ? ... Il ne fait CLAC que quand il veut.',
      avec: { cintre: 'Du métal dans l’électricité ? Je suis curieuse, pas bête.', canard: 'Je lance le canard... Raté. Il est revenu tout seul, vexé.', bille: 'Je vise le levier... Non. Si je casse ça, on s’éclaire à la bougie jusqu’à Noël.', cocotte: 'Elle ne va pas m’aider à sauter plus haut. Elle est plutôt faite pour l’atterrissage.' } },
    { id: 'mur', nom: 'les fissures', zone: [290, 70, 30, 90], pos: [285, 196, 1], regarder: 'Papa appelle ça « du cachet ». Moi, j’appelle ça des trous.', prendre: 'Si je gratte, le mur tombe. Et après, c’est moi qui rebouche.', parler: 'Les murs ont des oreilles. Celui-ci a surtout des pellicules.' },
    { id: 'escalier', fleche: [34, 140, 'haut'], nom: 'l’escalier vers ma chambre', zone: [[4, 88, 62, 99], [30, 52, 52, 40], [56, 6, 76, 50]], pos: [62, 195, -1, 'dos'], sortie: async () => { await changerSalle('chambre', 240, 188, 1); } },
    { id: 'hublot', nom: 'le hublot', zone: [81, 68, 46, 44], pos: [108, 188, 1, 'dos'], si: () => !f('hublotPalier'),
      regarder: ['Un vrai hublot de bateau. En pleine montagne. Au cas où la mer monterait beaucoup.', 'À travers le hublot, je vois... le mur. Mais en rond.'], prendre: () => pousserHublot(), parler: 'Ohé, du bateau !',
      avec: { canard: 'Le canard regarde par le hublot. Il a le mal de mer.' } },
    { id: 'skate', nom: 'le surfskate', zone: [67, 115, 28, 61], vivant: true, pos: [90, 190, -1],
      regarder: 'Le surfskate. C’est comme surfer, mais avec plus de carrelage et moins de requins.', prendre: () => prendreSkate(), parler: 'Toi, tu ne roules nulle part sans moi.',
      avec: { cocotte: () => prendreSkate(), canard: 'Un canard sur un surfskate. J’ai envie de voir ça. Mais pas maintenant.' } },
    { id: 'cave', nom: 'la cave à vin', zone: [91, 108, 49, 68], pos: [140, 190, -1],
      regarder: async () => {
        if (f('racletteOk')) return alb('Que du fromage. Pas une seule bouteille. Papa, on va devoir parler.');
        await alb('La cave à vin de papa. Il y a un mot collé dessus :'); await alb('« Cave à VIN. Il n’y a absolument AUCUN fromage ici. Signé : papa. »'); await alb('C’est louche. Très louche.'); await alb(f('codeTrouve') ? 'J’ai le code. Il me manque juste un peu d’intimité.' : 'Et elle est fermée par un cadenas.');
      },
      prendre: () => ouvrirCave(), parler: 'Coucou, le fromage ? ... Je suis sûre que ça a bougé.',
      avec: { seche: 'Réchauffer une cave à vin ? Papa en ferait une maladie.' } },
    { id: 'cadenas', nom: 'le cadenas', zone: [131, 126, 19, 24], petit: true, si: () => !f('caveOuverte'), pos: [152, 190, -1],
      regarder: async () => { await alb('Un cadenas à trois chiffres. Papa a écrit un pense-bête dessous :'); await alb('« Code = l’heure à laquelle Albane DOIT se lever. Elle ne le trouvera JAMAIS. »'); await alb('Je suis un peu vexée. Et très motivée.', 'croise'); await alb('Tiens, il y a encore un mot, en tout petit : « Je l’ai mis à l’envers. Je suis un génie. »', 'pense'); drapeau('codeVu'); },
      prendre: () => ouvrirCave(), parler: 'Sésame, ouvre-toi ! ... Il n’a pas la référence.' },
    { id: 'hello', nom: 'la porte rose', zone: [146, 37, 87, 134], pos: [205, 188, 1, 'dos'],
      regarder: 'Il y a écrit « hello ». C’est une porte très polie, mais fermée. Donc un peu hypocrite.',
      prendre: () => toquerPapa(), parler: () => toquerPapa() },
    { id: 'gommettes', nom: 'les gommettes', zone: [171, 130, 32, 25], petit: true, pos: [190, 188, 1, 'dos'], regarder: 'Mes gommettes, de quand j’étais petite. Une œuvre de jeunesse.', prendre: 'J’en arrache une... Non. C’est historique.', parler: 'Vous avez bien tenu, les filles.' },
    { id: 'bain', fleche: [262, 140, 'droite'], ouvert: () => f('lettreLue'), nom: 'la salle de bain', zone: [237, 22, 50, 160], pos: [246, 192, 1],
      get sortie() { return f('fini') ? async () => { await decoincerBain(); return f('lettreLue') ? changerSalle('bain', 284, 194, -1) : alb('Elle est grande ouverte, maintenant. Mais j’entends un drôle de bruit, là-bas, sur le palier. J’y vais d’abord.'); } : undefined; },
      regarder: () => alb(f('fini') ? 'La porte est rentrée dans le mur. Ce matin, j’y passais un bras. Maintenant, j’y passerais un dahu.' : 'La porte coulissante est coincée à cause de la pente. Il reste juste la place de passer un bras.'), prendre: () => fouillerBain(), vivant: true, parler: 'Il y a quelqu’un ? ... Le robinet a fait « ploc ». Je prends ça pour un non.',
      avec: { cintre: () => fouillerBain('cintre'), canard: 'Je l’ai sauvé de là. Je ne vais pas l’y renvoyer.', seche: 'Un sèche-cheveux près de l’eau ? Jamais. Même moi, je le sais.' } },
    { id: 'palier', fleche: [303, 184, 'droite'], ouvert: () => f('fini'), nom: 'vers le palier', zone: [290, 172, 30, 34], petit: true, pos: [290, 198, 1], sortie: () => f('fini') ? changerSalle('palier', 290, 200, -1) : alb('L’escalier du salon penche tellement qu’il faut monter pour descendre. Je veux d’abord comprendre ce qui se passe.') },
    { id: 'cacahouete', nom: 'Cacahouète', vivant: true, zone: () => [cacaX() - 24, 145, 54, 60], si: () => f('reveilMarche'), pos: () => f('canardDonne') ? [172, 204, 1] : [128, 204, 1],
      regarder: () => alb(f('canardDonne') ? 'Cacahouète et son canard. Une grande histoire d’amour et de mousse.' : 'Cacahouète fixe la cave à vin. Il n’a pas cligné des yeux depuis dix minutes.'), prendre: 'Trop lourd. C’est du poil, mais du poil dense.', parler: () => parlerCacahouete(), avec: AVEC_CACAHOUETE },
  ],
};
