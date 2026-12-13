'use strict';
// Décor 1 : la chambre d'Albane.
// zone = [x, y, largeur, hauteur] dans l'image du décor ; pos = [x, y, direction, pose] où Albane se place.
const PORTE_CHAMBRE = { q: [[228, 54], [269, 51], [256, 169], [211, 169]], gonds: 'g', vue: g => { g.drawImage(img['couloir-escalier'], 64, 0, 90, 180, 196, 0, 90, 180); g.fillStyle = 'rgba(40,14,50,0.4)'; g.fillRect(190, 0, 100, HS); } };
const fuiteK = () => jeu.fuite ? ouvrant(jeu.t - jeu.fuite, 1.12, 1.95) : 0;
SALLES.chambre = {
  image: 'chambre-albane', musique: 'chambre', ambiance: 'chambre', largeur: 639, solX: [22, 616],
  sol: x => [x > 560 ? 190 : 184, 204],
  acteurs: () => {
    const l = [{ y: 199, d: g => dessinChat(g, 'bagheera', 188, 199) }];
    if (!f('reveilMarche')) l.push({ y: 203, d: g => dessinChat(g, 'cacahouete', 452, 203) });
    else if (jeu.fuite && jeu.t - jeu.fuite < 1.95) {           // CROQUETTES !
      const u = jeu.t - jeu.fuite, x = 452 - (u * 60 + u * u * 70), v = borne((350 - x) / 105, 0, 1), y = 203 - 31 * v * v * (3 - 2 * v);
      l.push({ y, d: g => { const va = () => { ombre(g, x, y, 22); pose(g, 'cacahouete-court' + (1 + Math.floor(jeu.t * 11) % 2), x, y - Math.abs(Math.sin(u * 17)) * 6); }; if (x < 290) parLaPorte(g, PORTE_CHAMBRE, fuiteK(), va); else va(); } });
    }
    if (f('loirSorti')) l.push({ y: 187, d: dessinLoir });
    return l;
  },
  dessin: g => {
    const X = Math.round(jeu.camX), c = jeu.t % 26;
    // De temps en temps, quelqu'un passe sur la falaise...
    if (c > 9 && c < 14) DAHU.forEach((r, y) => [...r].forEach((p, x) => { if (p === '#') { g.fillStyle = '#fff3d6'; g.fillRect(38 + Math.floor((c - 9) * 1.4) + x - X, 74 + Math.floor((c - 9) * 2) + y, 1, 1); } }));
    if (f('reveilPris')) g.drawImage(img['sans-reveil'], 278 - X, 125);
    if (f('cocottePrise')) g.drawImage(img['sans-cocotte'], 519 - X, 103);
    if (jeu.scene && jeu.scene.lit) g.drawImage(img['lit-endormie'], 300 - X, 92);
    porteOuverte(g, PORTE_CHAMBRE, fuiteK());
    dessinLampe(g, 'lampe1', 98); dessinLampe(g, 'lampe2', 412);
    if (jeu.sonne && !f('reveilPris')) { const d = Math.floor(jeu.t * 30) % 2; g.drawImage(img['sans-reveil'], 278 - X, 125); g.drawImage(img['chambre-albane'], 278, 125, 23, 14, 277 - X + d * 2, 124 - d, 23, 14); }
    if (!f('pilePrise') && f('penche') && !jeu.scene) { const u = Math.sin(jeu.t * 2.6); if (u > -0.3) { g.fillStyle = 'rgba(141,255,122,0.35)'; g.fillRect(584 - X, 173, 9, 4); g.fillStyle = '#5fd44c'; g.fillRect(586 - X, 174, 5, 2); } if (u > 0.5) { g.fillStyle = '#e6ffd8'; g.fillRect(588 - X, 172, 1, 5); g.fillRect(586 - X, 174, 5, 1); } }   // une lueur verte sous le fauteuil
    if (f('fromagePose') && !f('loirSorti')) { ombre(g, 498, 183, 12); g.drawImage(img.raclette, 486 - X, 166); }
    if (f('loirVu') && !f('loirSorti')) for (let i = 0; i < 3; i++) {
      const u = (jeu.t * 0.4 + i / 3) % 1; texte(g, i === 1 ? 'Z' : 'z', 497 + Math.sin(u * 6 + i) * 4 - X, 150 - u * 34, '#c9d6ff', { k: i === 1 ? 2 : 1 });
    }
  },
  devant: g => {
    const s = jeu.scene; if (!s) return;
    if (s.pile) { const i = img['pile-petite']; g.save(); g.translate(Math.round(s.pile.x - jeu.camX), Math.round(s.pile.y)); g.rotate(Math.round(s.pile.a * 2) / 2); g.drawImage(i, -Math.round(i.width / 2), -Math.round(i.height / 2)); g.restore(); }
    if (s.bras && s.bras.vu) { const i = img.bras; g.save(); g.translate(Math.round(322 - jeu.camX), 144); g.rotate(-s.bras.a); g.scale(-1, 1); g.drawImage(i, 0, -Math.round(i.height / 2)); g.restore(); }
  },
  // Ce qui reste clair dans la pénombre : la fenêtre quand il fait jour, les chiffres du réveil la nuit.
  lueurs: (g, m) => {
    if (f('panne')) lueurDerriere(g, m, img['chambre-albane'], 34, 48, 90, 58);
    if (jeu.scene && jeu.scene.lit) { g.fillStyle = '#ff4a3d'; for (const [x, w] of [[285, 2], [289, 1], [291, 2]]) g.fillRect(x - Math.round(jeu.camX), 131, w, 3); }
  },
  dessus: g => { if (jeu.sonne) { const d = Math.floor(jeu.t * 30) % 2; texte(g, 'DRIIING !', 284 - Math.round(jeu.camX) + d, 108 - d, '#fff27a'); } },
  yeux: () => [[184, 150, 6, 5], [192, 150, 7, 5]],
  tic: dt => {
    if (f('loirReveille') || jeu.occupe || jeu.mode !== 'jeu') return;
    SALLES.chambre.r = (SALLES.chambre.r || 4) - dt; if (SALLES.chambre.r < 0) { SALLES.chambre.r = 7; Son.ronfle(); }
  },
  surSol: { bille: () => lacherBille() },
  objets: [
    { id: 'plafond', nom: 'le plafond', zone: [130, 0, 260, 34], regarder: 'Des planches. La nuit, je les compte. Il y en a trop.', prendre: 'Je ne décroche pas le plafond. J’ai appris de mes erreurs.', parler: 'Toi, là-haut, reste où tu es.' },
    { id: 'fenetre', nom: 'la fenêtre', zone: [32, 47, 94, 72], pos: [86, 184, 1, 'dos'],
      regarder: ['Grenoble. Plate comme une crêpe. Ça doit énerver quelqu’un.', 'J’ai cru voir une chèvre sur la falaise. Une chèvre... pas droite.', 'D’habitude, je vois Grenoble tout droit. Aujourd’hui, elle penche. Ou c’est moi.'],
      prendre: 'Fenêtre fermée. Si je l’ouvre, la maison va se vider par la droite.',
      parler: 'GRENOOOBLE ! ... Elle n’a pas répondu. Elle est fatiguée.' },
    { id: 'rideaux', nom: 'les rideaux', zone: [[3, 35, 45, 143], [124, 41, 29, 132]], pos: [40, 186, -1],
      regarder: 'De grands rideaux orange. Ils pendent de travers. Non : c’est la maison qui pend de travers.',
      prendre: 'Je me cache derrière les rideaux... Personne ne me cherche. C’est vexant.', parler: 'Il y a quelqu’un derrière ? ... Dommage, j’aimais bien le suspense.' },
    { id: 'lampe1', nom: 'la lampe verte', zone: [81, 22, 34, 26], regarder: 'Elle ne pend pas droit. Enfin si : c’est la seule chose droite, ici.', prendre: 'Trop haut. Et j’ai promis de ne plus faire la liane.' },
    { id: 'bureau', nom: 'le bureau', zone: [48, 130, 76, 48], pos: [90, 186, -1],
      regarder: 'C’est ici que je fais mes devoirs. Enfin, c’est ici que je les regarde.', prendre: 'Je ne vais pas me promener avec un bureau. Même en pente.', parler: 'Tu as vu mes devoirs ? ... Il dit que non. Moi non plus, alors.',
      avec: { bille: () => lacherBille(), reveil: 'Mes devoirs et mon réveil au même endroit ? Trop de malheur sur une seule table.' } },
    { id: 'niveau', nom: 'le niveau à bulle', zone: [68, 124, 38, 11], petit: true, pos: [92, 186, -1],
      regarder: async () => { await alb('Le niveau à bulle de papa. La bulle est complètement partie sur le côté.'); await alb('La maison penche vers la DROITE. Tout ce qui est rond a dû filer par là-bas.'); drapeau('niveauVu'); },
      prendre: 'Je le laisse ici. Papa le cherche depuis mardi, je ne voudrais pas gâcher la surprise.', parler: 'Tu penches ? ... Il dit oui. Au moins, il est franc.' },
    { id: 'chaise', nom: 'la chaise à roulettes', zone: [121, 116, 50, 64], pos: [165, 188, -1],
      regarder: 'Une chaise à roulettes dans une maison qui penche. Il va y avoir un accident.', prendre: 'Papa l’a interdite comme véhicule. Depuis le jour de l’étagère.', parler: 'Ne bouge pas. Je t’ai à l’œil.' },
    { id: 'grues', nom: 'les grues en papier', zone: [150, 63, 21, 46], petit: true, pos: [165, 186, -1],
      regarder: 'Mes grues en papier. Avec la pente, elles volent enfin.', prendre: 'Si j’en plie mille, j’ai droit à un vœu. J’en suis à six.', parler: 'Cui ? ... Je ne sais pas ce que ça dit, une grue en papier.' },
    { id: 'vitre', nom: 'la petite vitre', zone: [180, 68, 38, 31], pos: [200, 185, 1, 'dos'],
      regarder: 'Une fenêtre à l’intérieur de la maison. Pour regarder la maison depuis la maison.', prendre: 'Elle ne s’ouvre pas. Elle sert à espionner l’escalier.', parler: 'Ouh ouh, l’escalier !' },
    { id: 'porte', fleche: [236, 142, 'haut'], nom: 'la porte vers l’escalier', zone: [207, 46, 66, 124], pos: [240, 185, 1, 'dos'], sortie: async () => { await changerSalle('couloir', 78, 194, 1); } },
    { id: 'pompons', nom: 'la guirlande de pompons', zone: [305, 53, 61, 53], pos: [336, 185, 1, 'dos'],
      regarder: 'Cacahouète en a mangé deux. On attend toujours des nouvelles.', prendre: 'Non. Chaque pompon a un nom. Enfin, presque : surtout Gérard.', parler: 'Ça va, Gérard ?' },
    { id: 'lit', nom: 'le lit', zone: [302, 136, 136, 41], pos: [372, 186, 1, 'dos'],
      regarder: 'Mon lit. Cette nuit, j’ai glissé trois fois jusqu’au mur.', prendre: 'Je me recoucherais bien. Mais si le monde s’écroule, on va encore dire que je dormais.', parler: 'À ce soir, toi.' },
    { id: 'licorne', nom: 'le doudou licorne', zone: [305, 98, 62, 66], pos: [338, 186, 1, 'dos'],
      regarder: 'Moitié licorne, moitié couverture. Cent pour cent courageuse.', prendre: 'Elle reste là, elle surveille la chambre. Elle a des ailes, en cas de pépin.', parler: async () => { await alb('Tu as vu quelque chose, cette nuit ?'); await alb('Elle dit qu’elle ne dénonce personne. C’est une licorne d’honneur.'); },
      avec: { canard: 'Licorne, canard. Canard, licorne. ... Ils se jaugent.' } },
    { id: 'ourson', nom: 'l’ourson au bandeau', zone: [367, 106, 42, 48], pos: [390, 186, 1, 'dos'],
      regarder: 'Mon ourson. Deux traits bleus sur chaque joue : il est en mission.', prendre: 'Il garde l’oreiller. On ne dérange pas un ourson en mission.', parler: 'Rien à signaler ? ... Rien à signaler. Merci, ourson.' },
    { id: 'chevet', nom: 'la table de nuit', zone: [273, 138, 30, 33], pos: [290, 186, 1, 'dos'], regarder: 'Dans le tiroir : un élastique, une dent de lait et un secret. Mais pas de pile.', prendre: 'Le tiroir contient un secret. Même moi, je ne le connais plus.' },
    { id: 'reveil', nom: 'le réveil', zone: [279, 126, 21, 13], petit: true, si: () => !f('reveilPris'), pos: [290, 186, 1, 'dos'],
      regarder: async () => {
        drapeau('reveilVu');
        if (f('reveilMarche')) return alb('7:42. Même avec une pile, il reste à 7:42. C’est une idée fixe.');
        await alb('L’écran est resté coincé sur 7:42. L’heure où je DOIS me lever.'); await alb('Et il ne sonne plus. Ma claque a fait sauter la pile. J’ai des regrets. Très petits.');
      },
      prendre: () => prendreReveil(), parler: 'Il a dit « 7:42 ». Il dit toujours ça. Il n’a aucune conversation.',
      avec: { pile: () => faireSonner() } },
    { id: 'etagere', nom: 'l’étagère', zone: [414, 86, 67, 79], pos: [440, 186, 1, 'dos'],
      regarder: ['Plein de livres. « La montagne et ses mystères », page 42 : le dahu. « N’existe pas. » Ah bon.', 'Tous mes livres penchent à droite. Comme d’habitude, en fait.'], prendre: 'J’en lirais bien un. Mais je crois que je suis déjà dans une histoire.', parler: 'Chut. C’est une bibliothèque.' },
    { id: 'jouets', nom: 'les bibelots', zone: [424, 66, 50, 20], petit: true, pos: [445, 186, 1, 'dos'], regarder: 'Un oiseau, un renard et un lapin. Ils attendent que je sorte pour parler de moi.', prendre: 'Si j’en enlève un, les deux autres vont s’ennuyer.', parler: 'Je sais que vous m’entendez.' },
    { id: 'lampe2', nom: 'la lampe bleue', zone: [396, 25, 35, 27], regarder: 'Une lampe bleue qui fait de la lumière jaune. Personne ne pose de questions.', prendre: 'Trop haut. Même avec la pente.' },
    { id: 'fanions', nom: 'les fanions', zone: [516, 28, 120, 35], regarder: 'Les fanions de mon anniversaire. Personne n’a osé dire que c’était fini.', prendre: 'On les garde. Une fête peut toujours recommencer.', parler: 'Joyeux anniversaire ! ... C’était il y a longtemps, mais ça fait plaisir.' },
    { id: 'affiche', nom: 'l’ours polaire', zone: [535, 70, 48, 32], pos: [556, 190, 1, 'dos'], regarder: 'Un ours polaire sur la neige. Lui aussi a l’air de marcher en pente.', prendre: 'Il a déjà perdu sa banquise. Je ne vais pas lui prendre son mur.', parler: 'Il fait frais, chez toi ?',
      avec: { seche: 'Un sèche-cheveux sur un ours polaire ? La planète a assez de soucis comme ça.' } },
    { id: 'commode', nom: 'la commode', zone: [516, 122, 59, 50], pos: [545, 190, 1, 'dos'], regarder: 'Mes vêtements, rangés par ordre de « je verrai demain ».', prendre: async () => {
        if (f('cintrePris')) return alb('Il ne reste que des chaussettes célibataires.');
        drapeau('cintrePris'); await alb('Une chaussette. Une autre, qui n’a rien à voir. Et... un cintre tout tordu ?'); await gagner('cintre'); await alb('Je le prends. Les trucs tordus, dans cette maison, c’est chez eux.');
      } },
    { id: 'cocotte', nom: 'la cocotte orange', zone: [519, 102, 25, 20], petit: true, si: () => !f('cocottePrise'), pos: [530, 190, 1, 'dos'],
      regarder: () => alb(f('billePrise') ? 'Ma vieille cocotte de dînette. Vide. Comme les promesses de rangement.' : 'Ma vieille cocotte de dînette. Quelque chose roule à l’intérieur.'),
      prendre: async () => {
        if (f('billePrise')) {
          if (!f('casqueVu')) return alb('Elle est vide. Je n’ai pas besoin d’une cocotte vide. Enfin, pas encore.');
          drapeau('cocottePrise'); await gagner('cocotte'); return alb('Ronde, dure, à pois. C’est un casque. Personne ne me dira le contraire.');
        }
        await alb('Voyons ce qu’on a cuisiné, en 2021...'); drapeau('billePrise'); await gagner('bille'); await alb('Une bille ! Cuite à point.');
      }, parler: 'Allô, la soupe ?' },
    { id: 'musique', nom: 'la boîte à musique', zone: [546, 104, 27, 18], petit: true, pos: [558, 190, 1, 'dos'],
      regarder: 'Une boîte à musique. Il faut tourner la manivelle, comme à la préhistoire.',
      prendre: async () => { [523, 523, 523, 587, 659, 587, 523, 659, 587, 587, 523].forEach((n, i) => Son.lamelle(n * 2, i * 0.27)); await attendre(3300); await alb(f('loirReveille') ? 'Toujours aussi belle.' : f('loirSorti') ? 'C’était une berceuse. Il dort encore mieux. Bravo, moi.' : 'Même avec ça, celui qui ronfle ne se réveille pas.'); }, parler: 'Elle ne parle pas. Elle chante.' },
    { id: 'fauteuil', nom: 'le fauteuil bleu', zone: [566, 116, 70, 66], bas: true, pos: [572, 196, 1],
      regarder: () => alb(f('pilePrise') ? 'Le fauteuil bleu. Il a glissé jusqu’au coin. Il fait semblant que c’était voulu.' : 'Le fauteuil bleu a glissé jusqu’au coin, tout en bas de la pente. On dirait que ça brille, dessous.'),
      prendre: () => chercherSousFauteuil(), parler: 'Tu es bien, là ? ... Il est bien, là.', avec: { cintre: () => chercherSousFauteuil('cintre') } },
    { id: 'cable', nom: 'le câble', zone: [500, 163, 34, 16], petit: true, bas: true, si: () => !f('loirSorti'), pos: [470, 192, 1],
      regarder: 'Un câble qui sort du mur, avec une prise au bout. Papa a dit « je finis ça ce week-end ». Il n’a pas dit lequel.', prendre: 'Je n’y touche pas pour rien. Il faudrait avoir quelque chose à brancher.', parler: 'Tu mènes où, toi ? ... Aucune réponse. Câble discret.',
      avec: { seche: () => faireFondre(), raclette: () => poserRaclette(), bille: () => lacherBille() } },
    { id: 'trou', nom: () => f('loirVu') ? 'le trou du loir' : 'le trou dans le mur', zone: [485, 146, 22, 24], petit: true, pos: [468, 192, 1],
      regarder: async () => {
        if (f('loirSorti')) return alb('Un petit lit, une petite lampe, une affiche de noisette. C’est mieux rangé que chez moi.');
        if (f('loirVu')) return alb('Deux moustaches, un bonnet et un gros ronflement. Il faut une odeur TRÈS forte pour le réveiller.');
        await alb('Un trou de souris. Trop petit pour ma tête. J’ai vérifié l’an dernier.'); await alb('C’est bizarre... on dirait que le mur ronfle.'); if (!f('reveilMarche')) await alb('Je verrais mieux sans un énorme chat devant.');
      },
      bas: true, prendre: async () => { if (!f('reveilMarche')) return alb('Il y a un chat assis devant. Je ne passe pas le bras à travers un chat.'); if (f('loirSorti')) return alb('On ne fouille pas chez les gens quand ils sont là.'); await alb('Je mets la main dedans...', 'baisse'); Son.ronfle(); await alb(f('loirVu') ? 'C’est chaud et poilu. Je retire la main. Poliment.' : 'J’ai touché quelque chose de doux. Je n’aime pas quand les murs sont doux.'); },
      parler: async () => {
        if (f('loirSorti')) return alb('Il n’y a plus personne à l’intérieur. Juste une odeur de noisette.');
        await alb(f('loirVu') ? 'Monsieur ? MONSIEUR ?' : 'Il y a quelqu’un ?'); Son.ronfle(); await attendre(900);
        if (f('loirVu')) { await dire('trou', 'Mmmh... raclette... bien fondue... zzz...'); await alb('Il parle en dormant. Il parle de fromage.'); }
      },
      avec: {
        bille: () => lacherBille(), raclette: () => poserRaclette(), seche: () => faireFondre(),
        cintre: 'On ne chatouille pas un mur qui ronfle.', reveil: 'Il est sorti de son trou. C’est devant LUI qu’il faut le faire sonner.',
        canard: async () => { Son.canard(); await attendre(400); await alb(f('loirVu') ? 'Il a grogné. Le canard aussi.' : 'Le canard ne rentre pas. Il a l’air soulagé.'); },
      } },
    { id: 'fromage', nom: 'la raclette', zone: [484, 164, 26, 21], petit: true, bas: true, si: () => f('fromagePose') && !f('loirSorti'), pos: [462, 194, 1],
      regarder: 'Une raclette froide devant un trou. On dirait de l’art moderne.', prendre: 'Je la laisse là. Il faut juste la faire fondre.', parler: 'Bientôt, tu seras toute molle. Ne le prends pas mal.', avec: { seche: () => faireFondre() } },
    { id: 'loir', nom: 'le loir', zone: [498, 137, 50, 50], vivant: true, si: () => f('loirSorti'), pos: [452, 194, 1], regarder: 'Un loir en bonnet de nuit, avec une cape écossaise. La classe. Même endormi debout.', prendre: 'Il mord. Il me l’a dit très gentiment.', parler: () => parlerLoir(),
      avec: { reveil: () => reveillerLoir(), canard: 'Il l’a pris pour un oreiller. Puis il me l’a rendu. Trop mou.', cocotte: 'Je la lui pose sur la tête ? ... Non. Un chapeau à la fois.' } },
    { id: 'bagheera', nom: 'Bagheera', vivant: true, zone: [172, 133, 33, 66], pos: [222, 200, -1],
      regarder: 'Bagheera. Détective privé. Surtout privé de croquettes jusqu’à midi.', prendre: 'Il n’aime pas qu’on le porte pendant une enquête.', parler: () => parlerBagheera(), avec: AVEC_BAGHEERA },
    { id: 'cacahouete', nom: 'Cacahouète', vivant: true, zone: [424, 143, 59, 60], si: () => !f('reveilMarche'), pos: [398, 203, 1],
      regarder: 'Cacahouète. Gentil, roux, et vide. Surtout de l’estomac, d’après lui.', prendre: 'Je le pousse... Il ne bouge pas d’un poil. Et pourtant, des poils, il en a.', parler: () => parlerCacahouete(), avec: AVEC_CACAHOUETE },
  ],
};
