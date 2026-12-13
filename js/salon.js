'use strict';
// Décor 5 : le salon et la cuisine. Troisième morceau de la télécommande : « Un dans la poussière ».
// Un mouton de poussière vit sous le canapé, la boîte coincée dans la laine. Il faut des miettes pour qu'il sorte
// (biscuit du palier + poêle), puis l'attraper sans le toucher : un ballon frotté sur Cacahouète, plein d'électricité statique.
// Puis on assemble les trois morceaux, et c'est la fin de l'acte 2.

OBJETS.poele = { nom: 'la poêle', texte: 'La poêle de papa. En fonte. Elle pèse autant qu’un Cacahouète à jeun.', partout: 'Ça ferait un beau BONG. Mais je garde mes BONG pour les grandes occasions.',
  avec: { biscuit: 'Pas dans ma poche ! Il me faut un endroit solide pour taper. L’îlot de la cuisine, par exemple.' } };
OBJETS.louche = { nom: 'la louche', texte: 'Une louche, avec un grand crochet au bout. Pour servir la soupe, ou pour attraper ce qui dépasse.', partout: 'Il n’y a rien à pêcher ici. Ni soupe, ni ficelle.', avec: { biscuit: 'Je tape dessus avec la louche... Ploc. Elle est trop gentille. Il faut plus lourd.' } };
OBJETS.miettes = { nom: 'les miettes', texte: 'Des miettes de vieux biscuit. Un festin, pour quelqu’un de très petit. Ou de très poussiéreux.', partout: 'Je ne vais pas semer mes miettes n’importe où. Je ne suis pas le Petit Poucet.' };
OBJETS.ballon = { nom: 'le ballon', texte: 'Un ballon violet. Il reste de la fête. Il est tout lisse, et il ne colle à rien.', partout: 'Je frotte le ballon dessus... Rien. Il faudrait quelque chose de poilu. De TRÈS poilu.' };
OBJETS.ballonelec = { nom: 'le ballon électrique', texte: 'Il crépite ! Il attire tout ce qui est léger : les cheveux, les fils, les poils, et la poussière.', partout: 'Il attire deux poils et un fil. Il mérite mieux que ça.' };
OBJETS.boitier = { nom: 'la boîte à boutons', texte: 'Le troisième morceau de la télécommande. Un bouton rouge, un bouton bleu, et deux trous. Il reste un peu de laine dedans.',
  avec: { rouage: () => assembler(), antenne: () => assembler(), plan: 'Sur le plan, la boîte est au milieu. Il faut brancher les deux autres morceaux dessus.', lettre: '« Un dans la poussière. » Et même dans la poussière QUI PARLE.' } };
OBJETS.rouage.avec.antenne = () => assembler();
OBJETS.antenne.avec.rouage = () => assembler();
OBJETS.telecommande = { nom: 'la télécommande', texte: 'La télécommande du Penchotron. Maintenant, c’est MOI qui pilote la maison.', partout: () => piloter(), utiliser: () => piloter(),
  avec: { plan: 'C’est la même que sur le plan. En plus jolie, parce qu’elle est à moi.', lettre: '« Tu ne les trouveras jamais. » J’ai très envie de lui répondre.' } };

Object.assign(AVEC_BAGHEERA, {
  poele: () => conversation(['bagheera', 'Une arme lourde. Ne t’en sers pas près de mes oreilles.']),
  louche: () => conversation(['bagheera', 'Un crochet. On n’attrape pas la vérité avec une louche, petite. Mais on attrape une ficelle.']),
  miettes: () => conversation(['bagheera', 'Des miettes. Sème-les, et attends dans l’ombre. Quelqu’un finit toujours par venir.']),
  ballon: () => conversation(['albane', 'Je peux frotter ce ballon sur...'], ['bagheera', 'Je ne suis pas un chiffon. Demande au gros. Il est fait pour ça.']),
  ballonelec: () => conversation(['bagheera', 'Recule. Doucement. Mon chapeau se soulève.']),
  boitier: () => conversation(['bagheera', 'Deux boutons. Un rouge, un bleu. Le genre de choix qui change une vie.']),
  telecommande: () => conversation(['bagheera', 'Tu tiens la maison entre tes mains, petite. Penche-la avec élégance.']),
});
Object.assign(AVEC_CACAHOUETE, {
  poele: () => conversation(['cacahouete', 'Tu fais des crêpes ?'], ['albane', 'Non.'], ['cacahouete', 'Tu pourrais en faire.'], ['albane', 'Non.'], ['cacahouete', 'Je pose la question au cas où la réponse change.']),
  louche: () => conversation(['cacahouete', 'De la soupe ?'], ['albane', 'Juste la louche.'], ['cacahouete', 'De la soupe invisible ! J’en veux bien.']),
  miettes: () => conversation(['cacahouete', 'MES MIETTES !'], ['albane', 'Non, c’est pour un mouton.'], ['cacahouete', 'Tu donnes MON biscuit à un MOUTON ?!']),
  ballon: () => frotterBallon(),
  ballonelec: () => conversation(['cacahouete', 'Encore ! Encore ! Je veux devenir un nuage !'], ['albane', 'Tu es déjà un nuage. Un gros.']),
  boitier: () => conversation(['cacahouete', 'Si j’appuie sur le rouge, il y a des croquettes qui tombent ?'], ['albane', 'Non.'], ['cacahouete', 'Et sur le bleu ?']),
  telecommande: () => conversation(['cacahouete', 'Penche la maison vers la gamelle !'], ['albane', 'Elle est vide, ta gamelle.'], ['cacahouete', 'Alors penche-la vers le MAGASIN !']),
});

const RITA = 345, MOUTON = 462;
PERSOS.rita = { couleur: '#d3dd62', voix: 150, cri: () => Son.rita(), tete: () => [RITA, 60] };
PERSOS.mouton = { couleur: '#e6dcf2', voix: 420, tete: () => f('boitierPris') ? [540, 46] : f('miettesPosees') ? [mouton().x, 142] : [600, 126] };
PERSOS.cacahouete.tete = (avant => () => etat.salle === 'salon' ? [212, 70] : etat.salle === 'couloir' && f('cacaGonfle') ? [cacaX(), 94] : avant())(PERSOS.cacahouete.tete);
PERSOS.dahu.tete = () => etat.salle === 'bain' && !f('antennePrise') ? [186, 74] : [jeu.camX + L / 2, 44];
const mouton = () => jeu.mouton || (jeu.mouton = { x: MOUTON, cible: MOUTON });

// Les étincelles d'électricité statique, en petits éclairs.
function etincelles(g, x, y, r, n = 7) {
  for (let i = 0; i < n; i++) {
    const k = Math.floor(jeu.t * 12) + i * 7, u = Math.sin(k * 12.9) * 0.5 + 0.5, d = r * (0.8 + 0.35 * Math.sin(k * 4.1)); if (u < 0.45) continue;
    const X = Math.round(x - jeu.camX + Math.cos(i * 6.28 / n + k) * d), Y = Math.round(y + Math.sin(i * 6.28 / n + k) * d);
    g.fillStyle = '#fff27a'; g.fillRect(X, Y, 1, 3); g.fillRect(X + 1, Y + 2, 2, 1); g.fillRect(X + 2, Y + 2, 1, 3);
  }
}

SALLES.salon = {
  image: 'salon', musique: 'salon', ambiance: 'salon', largeur: 639, solX: [22, 622],
  sol: x => [x < 185 ? 170 : x < 244 ? 160 : x < 375 ? 166 : x < 505 ? 154 : 178, 208],
  tic: dt => { const m = mouton(), d = m.cible - m.x; m.x = Math.abs(d) < 1 ? m.cible : m.x + Math.sign(d) * Math.min(Math.abs(d), 85 * dt); },
  acteurs: () => f('miettesPosees') && !f('boitierPris') && !jeu.vol ? [{ y: 189, d: g => {
    const m = mouton(), bouge = m.x !== m.cible, u = (jeu.t * 0.4) % 1;
    ombre(g, m.x, 189, 18);
    const boite = s => { const bx = Math.round(m.x - jeu.camX) + (s < 0 ? -19 : 7), by = 151 - (bouge ? Math.round(Math.abs(Math.sin(jeu.t * 14)) * 3) : 0); g.drawImage(img['boitier-laine'], bx, by); g.fillStyle = '#d6c6d6'; for (const [i, j, w] of [[-1, 11, 5], [5, 12, 4], [10, 11, 4]]) g.fillRect(bx + i, by + j, w, 2); };
    if (bouge) lutin(g, 'mouton-court', m.x, 189 - Math.round(Math.abs(Math.sin(jeu.t * 14)) * 3), m.cible < m.x);
    else lutin(g, jeu.parole && jeu.parole.qui === 'mouton' ? bouche('mouton') ? 'mouton-bele' : 'mouton' : u < 0.6 ? 'mouton-mange' : 'mouton', m.x, 189 - (u < 0.6 ? Math.floor(jeu.t * 5) % 2 : 0));
    boite(bouge && m.cible >= m.x ? -1 : 1);
  } }] : [],
  dessin: g => {
    const X = x => Math.round(x - jeu.camX);
    if (a('louche')) g.drawImage(img['sans-louche'], X(4), 44);
    if (a('poele')) g.drawImage(img['sans-poele'], X(20), 46);
    if (f('biscuitPose')) g.drawImage(img['salon-biscuit'], X(145), 94);
    if (!f('ballonPris')) { g.save(); g.translate(X(381), 8); g.rotate(jeu.lampes.a * 0.5); g.drawImage(img['ballon-plafond'], -Math.round(img['ballon-plafond'].width / 2), 0); g.restore(); }
    // Le feu danse derrière la vitre du poêle.
    for (let i = 0; i < 7; i++) { const h = 3 + Math.round((Math.sin(jeu.t * (5 + i % 3) + i * 1.7) + 1) * 3); g.fillStyle = i % 2 ? '#ffd23f' : '#ff8a2a'; g.fillRect(X(441 + i * 2), 104 - h, 2, h); }
    if (!f('ritaPartie') && !jeu.ritaFuit) lutin(g, jeu.parole && jeu.parole.qui === 'rita' ? bouche('rita') ? 'rita-crache' : 'rita' : jeu.t % 9 > 7 ? 'rita-sourit' : 'rita', RITA, 112);
    // Sous le canapé : une fente toute noire, et deux yeux dedans.
    for (let x = 600; x < 639; x++) { const y = 144 + Math.round((x - 600) * 0.34), h = Math.min(8, 2 + x - 600); g.fillStyle = '#1a0d18'; g.fillRect(X(x), y, 1, h); g.fillStyle = 'rgba(40,14,24,0.5)'; g.fillRect(X(x), y + h, 1, 2); }
    if (!f('miettesPosees') && !clin(2)) for (const [x, y] of [[613, 150], [621, 153]]) { g.fillStyle = '#fffbe8'; g.fillRect(X(x), y, 5, 4); g.fillStyle = '#1a0f26'; g.fillRect(X(x) + 1 + Math.floor(jeu.t / 2) % 2, y + 1, 2, 2); }
    if (f('miettesPosees') && !f('boitierPris')) g.drawImage(img['miettes-sol'], X(436), 184);
    // À la fin, il flotte devant la mer de nuages, accroché à son ballon.
    if (f('boitierPris') && !jeu.vol) lutin(g, 'mouton-ballon', 540 + Math.sin(jeu.t * 0.5) * 6, 118 + Math.round(Math.sin(jeu.t * 1.1) * 3));
  },
  entree: async () => {
    etat.piste = 'salon'; if (f('salonVu')) return; drapeau('salonVu');
    await alb('Le salon. La cuisine. Et le poêle, qui chauffe de travers.');
    jeu.focus = 300; await attendre(700); Son.feulement();
    await conversation(['rita', 'Tiens, tiens. La gamine.'], ['albane', 'RITA ! Sur la TABLE !', 'surprise'], ['rita', 'La porte du jardin était ouverte. Une porte ouverte, c’est une invitation.'], ['rita', 'Cherche donc, cherche. Tu ne trouveras que de la poussière.'], ['albane', 'Justement. C’est ce que je cherche.', 'croise']);
    drapeau('ritaVue'); jeu.focus = null;
  },
  surSol: {
    miettes: () => poserMiettes(),
    bille: () => alb('Elle roulerait sous le canapé. On ne la reverrait jamais.'),
  },
  objets: [
    { id: 'poutres', nom: 'les poutres', zone: [[0, 0, 639, 26]], regarder: 'Des poutres énormes. Elles en ont vu d’autres. Enfin, pas des maisons qui penchent.', prendre: 'Si j’en prends une, l’étage descend dire bonjour.', parler: 'Tenez bon, les filles.' },
    { id: 'placards', nom: 'les placards', zone: [[84, 49, 40, 62], [125, 50, 28, 24], [38, 106, 42, 46]], pos: [112, 176, -1, 'dos'], regarder: 'Les placards de la cuisine. Avec la pente, il ne faut surtout pas les ouvrir.', prendre: async () => { Son.fouille(); await alb('J’entrouvre... Je vois soixante boîtes en plastique et aucun couvercle. Je referme.'); }, parler: 'Dites, les couvercles, vous partez où, exactement ?' },
    { id: 'hotte', nom: 'la hotte', zone: [42, 35, 40, 37], pos: [64, 174, -1, 'dos'], regarder: 'La hotte. Elle aspire les odeurs de crêpes. C’est une voleuse.', prendre: 'Je l’allume ? Non : elle fait plus de bruit que le Penchotron.', parler: 'Rends-nous l’odeur des crêpes.' },
    { id: 'cocottebleue', nom: 'la cocotte de papa', zone: [47, 85, 19, 17], petit: true, pos: [60, 174, -1, 'dos'], regarder: 'La cocotte de papa. La grande sœur de la mienne.', prendre: 'Elle est vide. Je le sais, Cacahouète m’a fait un rapport complet.', parler: 'Tu mijotes quoi ? ... Rien. Elle ne mijote rien.' },
    { id: 'pommes', nom: 'les pommes', zone: [20, 92, 22, 14], petit: true, pos: [34, 176, -1, 'dos'], regarder: 'Des pommes. Elles ont toutes roulé du même côté du saladier.', prendre: 'Une pomme, ce n’est pas un goûter. C’est une excuse pour ne pas en donner un vrai.', parler: 'Ça roule ?' },
    { id: 'evier', nom: 'l’évier', zone: [68, 81, 16, 18], petit: true, pos: [80, 174, -1, 'dos'], regarder: 'L’évier. J’ai assez parlé à des tuyaux pour aujourd’hui.', prendre: 'Je ne touche plus à un robinet sans mon avocat.', parler: () => alb(f('antennePrise') ? 'Le dahu ? Vous êtes là aussi ? ... « Glou. » Je m’en doutais.' : 'Glou ? ... Il ne répond pas. Il a de l’éducation.') },
    { id: 'lavevaisselle', nom: 'le lave-vaisselle', zone: [80, 100, 18, 46], pos: [104, 176, -1, 'dos'], regarder: 'Le lave-vaisselle. Il est plein de vaisselle propre. C’est donc un secret.', prendre: 'Si je l’ouvre, je dois le vider. C’est la loi. Je n’ai rien vu.', parler: 'Chut. Si papa demande, tu tournes encore.' },
    { id: 'four', nom: 'le four', zone: [125, 75, 28, 27], pos: [112, 176, 1, 'dos'], regarder: 'L’horloge du four s’est arrêtée à 7 h 42. L’heure exacte du BOUM.', prendre: 'Rien ne cuit. J’ai regardé deux fois, pour le goûter.', parler: 'Il est toujours 7 h 42 ? ... Alors je suis encore à l’heure.' },
    { id: 'frigo', nom: 'le frigo', zone: [153, 48, 28, 56], pos: [112, 176, 1, 'dos'], regarder: 'Le frigo. L’endroit de la maison où Cacahouète va prier.', prendre: async () => { Son.porte(); await alb('De la moutarde, un demi-citron et un pot marqué « NE PAS OUVRIR ». Je n’ouvre pas. Je grandis.'); }, parler: 'Il fait « brrrr ». Moi aussi, si on m’enfermait avec de la moutarde.' },
    { id: 'aimants', nom: 'les aimants', zone: [160, 53, 17, 20], petit: true, pos: [112, 176, 1, 'dos'], regarder: 'Un aimant, ça attire sans toucher. C’est de la magie, mais avec un mode d’emploi.', prendre: 'Ils tiennent la liste des courses. Enfin, ils tenaient. La liste a glissé jusqu’en Italie.', parler: 'Vous êtes très attachants.' },
    { id: 'poubelle', nom: 'la poubelle', zone: [105, 116, 20, 41], pos: [96, 180, 1], vivant: true, regarder: 'La poubelle. Elle s’ouvre avec le pied. C’est la seule chose de cette maison qui m’obéit.', prendre: 'Je veux bien chercher dans la poussière. Pas dans les peaux de banane.', parler: 'Ouvre la bouche. ... Non, en fait, referme.' },
    { id: 'ustensiles', nom: 'les ustensiles', zone: [2, 38, 42, 51], pos: [36, 174, -1, 'dos'], regarder: 'La louche, l’écumoire et la poêle. La louche a un grand crochet. La poêle est en fonte. L’écumoire a des trous, et elle en est fière.', prendre: () => prendreUstensile(), parler: 'Qui veut partir à l’aventure ? ... Ils se balancent tous. C’est un oui.' },
    { id: 'ilot', nom: 'l’îlot', zone: () => f('biscuitPose') ? [[118, 102, 65, 57], [145, 94, 19, 10]] : [[118, 102, 65, 57]], pos: [150, 176, 1, 'dos'],
      regarder: () => alb(f('biscuitPose') ? 'Le biscuit est sur l’îlot. Il n’a pas peur. Il a tort.' : 'L’îlot de la cuisine. Du bois bien épais. On peut taper dessus très fort sans rien casser. Enfin, sans casser l’îlot.'),
      prendre: async () => { if (!f('biscuitPose')) return alb('C’est une île. On ne prend pas une île. On y fait naufrage.'); Son.toc(); await alb('Je tape sur le biscuit avec mon poing. ... AÏE. Il n’a rien. Moi, si.', 'surprise'); await alb('Il me faut quelque chose de très, très lourd.', 'pense'); },
      parler: 'Ohé, de l’île ! Il y a des naufragés ? ... Trois oranges.',
      avec: { biscuit: () => poserBiscuit(), poele: () => taperIlot(), louche: () => alb(f('biscuitPose') ? 'Ploc. La louche est trop gentille. Il faut plus lourd.' : 'Je pêche depuis l’île. Rien ne mord.'), miettes: 'Elles viennent d’ici. On ne fait pas demi-tour.', ballon: 'Je frotte le ballon sur l’îlot... Rien. Le bois, ce n’est pas assez poilu.' } },
    { id: 'planteilot', nom: 'la plante', zone: [158, 87, 19, 36], petit: true, pos: [172, 178, 1, 'dos'], regarder: 'Elle descend de l’îlot petit à petit. Elle s’évade. Compte sur moi, je n’ai rien vu.', prendre: 'Elle est en pleine évasion. Je respecte.', parler: 'Encore trente centimètres, et tu es libre.' },
    { id: 'radiateur', nom: 'le radiateur', zone: [221, 75, 15, 38], petit: true, pos: [226, 168, 1, 'dos'], regarder: 'Le radiateur. En hiver, c’est la place préférée des chats. Il y a un horaire.', prendre: 'Il est vissé. Et déjà réservé par Bagheera.', parler: 'Tu es chaud ? ... Tiède.' },
    { id: 'jardin', fleche: [288, 90, 'haut'], get sortie() { return f('fini3') ? () => changerSalle('terrasse', 424, 184, 1) : undefined; }, nom: 'la porte du jardin', zone: [[258, 44, 62, 58], [319, 46, 24, 40]], pos: [268, 172, 1, 'dos'],
      regarder: () => alb(f('ritaPartie') ? 'Le jardin. Rita fait les cent pas derrière le tilleul. Elle est vexée, et elle a des griffes.' : 'Le jardin est juste là. Mais il y a Rita entre le jardin et moi.'),
      prendre: () => alb(f('ritaPartie') ? 'Rita m’attend dehors. J’irai quand j’aurai un plan. Et peut-être un allié.' : 'Passer devant Rita ? Sans armure ? Non merci.'), parler: 'Bonjour le jardin ! Tu es encore plat, toi ? ... Profites-en.' },
    { id: 'table', nom: 'la table', zone: [[244, 104, 128, 48]], pos: [300, 172, 1, 'dos'], regarder: 'La grande table. Avec la pente, les petits pois gagnent toujours la course.', prendre: 'Je tire la nappe d’un coup sec, comme les magiciens ? ... Non. Je connais la fin.', parler: 'Pieds sur terre, la table. Les quatre.' },
    { id: 'fleurs', nom: 'les fleurs', zone: [296, 83, 21, 25], petit: true, pos: [304, 172, 1, 'dos'], regarder: 'Des fleurs du jardin. Rita a fait pipi à côté. C’est sa signature.', prendre: 'Elles sont bien dans leur vase. Enfin, de travers, mais bien.', parler: 'Vous sentez bon. Contrairement à certaines, sur cette table.' },
    { id: 'etagere', nom: 'l’étagère aux jouets', zone: [362, 87, 50, 45], pos: [388, 162, 1, 'dos'], regarder: 'Mes jouets de quand j’étais petite. Le camion, les anneaux, le nounours. Une équipe à la retraite.', prendre: 'Je les laisse se reposer. Ils ont beaucoup travaillé.', parler: 'Salut, l’équipe ! ... Le camion a klaxonné dans ma tête.' },
    { id: 'nounours', nom: 'le nounours', zone: [391, 109, 16, 19], petit: true, pos: [396, 162, 1, 'dos'], regarder: 'Le nounours. Il voit tout ce qui se passe dans ce salon. Il ne dira rien. C’est un professionnel.', prendre: 'S’il bouge, personne ne surveille le canapé.', parler: 'Tu as vu quelque chose ? ... Il regarde le canapé. Fixement.', avec: { ballon: 'Je frotte le ballon sur le nounours... Un tout petit « crrr ». Il n’a presque plus de poils. Il me faut plus poilu.' } },
    { id: 'ballon', nom: 'le ballon', zone: [368, 6, 26, 44], petit: true, si: () => !f('ballonPris'), pos: [381, 166, 1, 'dos'],
      regarder: 'Un ballon de la fête. Il s’est échappé au plafond, et depuis, il nous regarde de haut. Sa ficelle pend un peu.',
      prendre: async () => { drapeau('ballonVu'); await alb('J’attrape la ficelle... Trop court ! Il me manque un crochet au bout du bras.', 'attrape'); await alb('C’est l’histoire de ma vie, en fait.', 'hausse'); },
      parler: 'Descends, la fête est finie ! ... Il fait semblant de ne pas me connaître.', avec: { louche: () => prendreBallon(), poele: 'Un ballon contre une poêle... Il ferait « pan ». Et après, plus de ballon.', tabouret: 'Sur la pointe des pieds sur un tabouret, dans une maison qui penche... Je préfère allonger mon bras.' } },
    { id: 'buches', nom: 'les bûches', zone: [411, 102, 22, 25], petit: true, pos: [416, 160, 1, 'dos'], regarder: 'Les bûches du poêle. Papa les range au millimètre. Le dahu a dû pleurer en voyant ça.', prendre: 'Si j’en tire une, elles roulent toutes. Et la pente fait le reste.', parler: 'Restez couchées.' },
    { id: 'poeleabois', nom: 'le poêle', zone: [429, 33, 30, 93], pos: [446, 160, 1, 'dos'], regarder: 'LE poêle chauffe la maison. LA poêle fait les crêpes. Le français est une langue pleine de pièges.', prendre: 'On ne touche pas, c’est brûlant. Même les héroïnes ont des doigts.', parler: 'Ça chauffe ? ... Ça chauffe.', avec: { poele: 'LA poêle sur LE poêle. Papa ferait cette blague. Je refuse de la faire.', ballon: 'Un ballon près du feu ? Non, non et non.', ballonelec: 'Un ballon près du feu ? Non, non et non.', lettre: 'Brûler la lettre du dahu ? Non, c’est une preuve.' } },
    { id: 'baie', nom: 'la grande fenêtre', zone: [488, 48, 98, 72], pos: [500, 182, 1, 'dos'], regarder: () => alb(f('boitierPris') ? 'La mer de nuages. Ou alors, un million de moutons. Ça dépend à qui on demande.' : 'La mer de nuages. Dessous, il y a Grenoble. Toute plate. C’est ça qui rend le dahu fou.'), prendre: 'Je la laisse au mur. C’est la plus belle image de la maison.', parler: 'Ohé, Grenoble ! Attention, ça va pencher !' },
    { id: 'plantes', nom: 'les plantes', zone: [474, 86, 62, 42], pos: [486, 182, 1, 'dos'], regarder: 'La forêt du salon. Il paraît qu’il y a un pot, quelque part dessous.', prendre: 'Cacahouète en a déjà goûté trois. On va s’arrêter là.', parler: 'Vous avez soif ? ... Moi aussi. Et faim. Surtout faim.' },
    { id: 'cactus', nom: 'le cactus', zone: [562, 72, 17, 36], petit: true, pos: [560, 184, 1, 'dos'], regarder: 'Le cactus. Il n’aime pas les câlins. On a essayé.', prendre: 'Aïe. ... Je le savais. Pourquoi j’essaie toujours ?', parler: 'Tu piques, mais tu as bon fond.', avec: { ballon: 'Un ballon et un cactus. Je connais une seule fin à cette histoire.', ballonelec: 'Un ballon et un cactus. Je connais une seule fin à cette histoire.' } },
    { id: 'guirlande', nom: 'la guirlande', zone: [594, 12, 45, 42], regarder: 'Les petits drapeaux et les petites lumières. Ici, c’est toujours un peu la fête.', prendre: 'Non. On décroche les guirlandes en janvier. Ou en juillet, chez nous.', parler: 'Vous êtes lumineuses.' },
    { id: 'canape', nom: 'le canapé', zone: [[596, 124, 43, 38], [572, 92, 67, 40]], pos: [588, 188, 1], vivant: true,
      regarder: () => fouillerCanape(), prendre: () => fouillerCanape(), parler: () => parlerCanape(),
      avec: { biscuit: () => biscuitMouton(), miettes: () => poserMiettes(), ballon: 'Je frotte le ballon sur le canapé. Ça crépite un tout petit peu. Il faudrait plus poilu. BEAUCOUP plus poilu.', ballonelec: () => alb(f('boitierPris') ? 'Il n’y a plus personne là-dessous.' : 'Le ballon ne passe pas sous le canapé. Il faut d’abord que le mouton sorte.'),
        poele: 'Taper sur un canapé ? Ça ferait sortir toute la poussière. Y compris celle qui a peur.', louche: () => alb(f('moutonVu') && !f('miettesPosees') ? 'Je passe la louche... « Hihi ! Ça chatouille ! » Il s’amuse, mais il ne sort pas.' : 'Je racle sous le canapé. Un élastique, deux popcorns et un mystère.') } },
    { id: 'coussin', nom: 'le coussin rouge', zone: [602, 98, 29, 22], pos: [590, 188, 1], regarder: () => alb(f('moutonVu') ? 'Le coussin rouge. Il a glissé trois fois ce matin. Il n’abandonne pas. J’admire.' : 'Le coussin rouge. Tiens ? Quelque chose a éternué, sous le canapé.'), prendre: 'Je le remets droit. ... Il repenche. D’accord.', parler: 'Toi et moi, on a besoin d’une sieste.', avec: { biscuit: () => biscuitMouton(), miettes: () => poserMiettes(), ballonelec: 'Il colle au coussin. Ce n’est pas la bonne bestiole.', ballon: 'Je frotte le ballon sur le coussin... Ça crépite un tout petit peu. Il faudrait plus poilu. BEAUCOUP plus poilu.' } },
    { id: 'tablebasse', nom: 'la table basse', zone: [510, 126, 92, 40], pos: [520, 186, 1], regarder: 'La table basse. Spécialité : les petits orteils.', prendre: 'Trop lourde. Et elle tient tout le puzzle.', parler: 'On est quittes pour hier. Enfin, mon orteil et toi.', avec: { biscuit: () => f('moutonVu') ? biscuitMouton() : alb('Cette table tient à peine debout. Pour taper sur un biscuit, il me faut plus solide.'), miettes: () => poserMiettes() } },
    { id: 'puzzle', nom: 'le puzzle', zone: [533, 117, 43, 20], petit: true, pos: [532, 186, 1], regarder: () => alb(f('boitierPris') ? 'Mille pièces ! La dernière était coincée dans la laine du mouton. Il nous aura fait chercher deux mois.' : 'Un puzzle de mille pièces. Il en manque une. Ça fait deux mois que papa la cherche. Il ne va pas très bien.'), prendre: 'Si j’en perds une autre, papa s’allonge par terre et il ne se relève pas.', parler: 'Alors, en morceaux ? ... Pardon.' },
    { id: 'rita', nom: 'Rita', vivant: true, zone: [RITA - 27, 64, 56, 48], si: () => !f('ritaPartie'), pos: [300, 174, 1],
      regarder: 'Rita. La chatte des voisins. Cinq kilos de chat, dix kilos de poils, et deux yeux qui te jugent.', prendre: () => { Son.feulement(); return alb('Elle a soufflé. Je retire ma main. Je compte : un, deux, trois, quatre, cinq doigts. Ouf.'); }, parler: () => parlerRita(),
      avec: { poele: 'Non. Je ne tape pas sur les chats. Même les méchants. Mais si je tapais très FORT sur autre chose...', ballon: 'Elle a exactement le bon pelage. Mais je tiens à mes dix doigts.', ballonelec: () => conversation(['rita', 'Approche ça de ma fourrure, et tu finis en pelote.']), biscuit: () => conversation(['rita', 'Un biscuit rassis ? Pour qui me prends-tu ? Pour le gros roux ?']), miettes: () => conversation(['rita', 'Je ne mange pas par terre. Je mange chez les gens.']), canard: () => conversation(['rita', 'Coin.'], ['albane', 'Elle est VRAIMENT méchante.']) } },
    { id: 'mouton', nom: 'le mouton de poussière', vivant: true, zone: () => [mouton().x - 24, 146, 48, 44], si: () => f('miettesPosees') && !f('boitierPris'), pos: [412, 192, 1],
      regarder: 'Un mouton de poussière. Un VRAI. Avec la boîte de la télécommande coincée dans la laine.', prendre: () => approcherMouton(), parler: () => parlerMouton(),
      avec: { ballonelec: () => capturerMouton(), ballon: async () => { await conversation(['mouton', 'Oh, un ballon ! Il est tout lisse.'], ['albane', 'Rien ne se passe. Il faudrait que le ballon l’attire. Sans que je touche.', 'pense']); }, poele: 'Non ! Il a déjà peur de son ombre.', louche: 'J’avance la louche... il recule. J’avance... il recule. On danse.', biscuit: 'Trop dur. Il n’a pas de dents.' } },
    { id: 'flocon', nom: 'Flocon', vivant: true, zone: [512, 34, 56, 84], si: () => f('boitierPris'), pos: [530, 184, 1], regarder: 'Flocon flotte devant la mer de nuages. Je n’ai jamais vu de la poussière aussi heureuse.', prendre: 'Je le laisse. Il est en famille.', parler: () => conversation(['mouton', hasard(['Il y en a un qui m’a fait signe ! Le gros, là-bas !', 'Ils ne parlent pas beaucoup. Ils sont timides. C’est de famille.', 'Tu crois qu’ils ont l’aspirateur, là-bas ? ... Non ? Alors c’est le paradis.'])]),
      avec: { biscuit: 'Plus faim. Il se nourrit du paysage.', ballon: 'Il en a déjà un.' } },
    { id: 'monter', fleche: [210, 128, 'haut'], nom: 'l’escalier vers le palier', zone: [[182, 86, 58, 60], [184, 36, 36, 50]], pos: [212, 162, 1, 'dos'], sortie: () => changerSalle('palier', 44, 190, 1) },
  ],
};

// ------------------------------------------------------------------ la cuisine : la louche, la poêle et le biscuit
async function prendreUstensile() {
  if (f('fini2')) return alb('La louche et la poêle ont bien travaillé. Elles ont droit à leur retraite. Et moi, j’ai les poches pleines.');
  const c = await choisir(['La poêle, bien lourde', 'La louche, avec son crochet', 'L’écumoire, pleine de trous', 'Rien du tout']);
  if (c === 3) return;
  if (c === 2) return alb('Non. Je ne sais même pas ce qu’on écume. Elle reste là, avec ses trous.');
  const id = ['poele', 'louche'][c], autre = ['louche', 'poele'][c];
  if (a(id)) { perdre(id); Son.toc(); return alb('Je la raccroche. Papa compte ses casseroles tous les soirs.'); }
  if (a(autre)) { perdre(autre); Son.toc(); await alb('Une seule à la fois, sinon papa s’en aperçoit. Je raccroche l’autre.'); }
  await gagner(id);
  await alb(c ? 'La louche ! Avec ça, j’ai trente centimètres de bras en plus.' : 'Ouf. Elle est LOURDE. C’est une poêle ou une enclume ?');
}
async function poserBiscuit() {
  perdre('biscuit'); drapeau('biscuitPose'); Son.toc();
  if (a('poele')) { await alb('Le biscuit sur l’îlot. La poêle dans la main. Reculez.'); return taperIlot(); }
  await alb('Toc. Il a fait « toc ». Ce n’est plus un biscuit, c’est un caillou sucré.'); await alb('Pour en faire des miettes, il faut quelque chose de très lourd.', 'pense');
}
async function taperIlot() {
  if (!f('biscuitPose')) {
    if (a('biscuit')) { perdre('biscuit'); drapeau('biscuitPose'); Son.toc(); await alb('D’abord, le biscuit. Là. Ne bouge pas.'); }
    else { Son.bong(); jeu.secousse = 2; await attendre(700); return alb(f('miettesFaites') ? 'BONG. Juste pour le plaisir.' : 'BONG. ... L’îlot n’a rien fait de mal. Il faudrait quelque chose à écraser.'); }
  }
  hero.pose = 'attrape'; jeu.focus = 250; await attendre(900);
  Son.bong(); jeu.secousse = 5; jeu.lampes.v += 3; hero.pose = 'baisse'; Son.miettes(); drapeau('biscuitPose', false); drapeau('miettesFaites');
  if (!f('ritaPartie')) {
    Son.feulement(); jeu.ritaFuit = true;
    jeu.effets.push({ type: 'rita', t0: jeu.t, duree: 1.9, dessin: (g, s) => {
      if (s < 0.8) { ombre(g, RITA, 110, 22); return lutin(g, 'rita-peur', RITA, 112 - Math.round(Math.abs(Math.sin(s * 7.85)) * 16)); }
      if (s < 1.15) { const u = (s - 0.8) / 0.35, x = RITA - 27 * u; ombre(g, x, 110, 22); return lutin(g, 'rita-marche', x, 112 - Math.round(Math.abs(Math.sin(u * 6.3)) * 4), true); }
      const u = (s - 1.15) / 0.55, x = RITA - 27 - 14 * u; if (u > 1) return;      // elle bondit par la fenêtre : la table et les montants la cachent
      g.save(); if (u > 0.35) { g.beginPath(); g.rect(Math.round(274 - jeu.camX), 40, 72, 64); g.clip(); } lutin(g, 'rita-marche', x, 112 - 110 * u + 160 * u * u, true); g.restore();
    } });
    await dire('rita', 'MIAOUUUU !'); drapeau('ritaPartie'); await attendre(600); jeu.ritaFuit = false;
    await alb('Un seul BONG. Un biscuit en miettes, et une Rita dans le jardin.', 'gagne');
  }
  jeu.focus = null; hero.pose = 'face'; await gagner('miettes');
  await conversation(['cacahouete', 'J’AI ENTENDU UN BISCUIT !'], ['albane', 'MANGE TON CANARD !', 'surprise']);
  perdre('poele'); await alb('Je raccroche la poêle. Ni vu, ni connu.');
}

// ------------------------------------------------------------------ Rita
async function parlerRita() {
  await conversation(['rita', hasard(['Quoi encore ?', 'Tu respires trop fort. Ça décoiffe ma fourrure.', 'Fais vite. Je suis occupée à te mépriser.'])]);
  for (;;) {
    const c = await choisir(['Descends de cette table !', 'Pourquoi tu travailles pour le dahu ?', 'Où est le dahu ?', 'Je te surveille, Rita.']);
    if (c === 0) await conversation(['rita', 'La table est l’endroit le plus haut. Donc, c’est ma place.'], ['albane', 'Le plus haut, c’est le plafond.', 'explique'], ['rita', 'Ne me donne pas d’idées.']);
    else if (c === 1) await conversation(['rita', 'Quand le monde entier penchera, toutes les gamelles glisseront jusqu’à MON jardin.'], ['albane', 'C’est horrible.', 'surprise'], ['rita', 'C’est de l’organisation.']);
    else if (c === 2) await conversation(['rita', 'Je ne dirai rien. Je suis sa lieutenante.'], ['albane', 'Donc, tu SAIS où il est.', 'croise'], ['rita', '... Miaou.'], ['albane', 'Ne fais pas semblant d’être un chat !']);
    else { await conversation(['rita', 'Surveille plutôt tes chaussettes.']); return; }
  }
}

// ------------------------------------------------------------------ le mouton de poussière
async function fouillerCanape() {
  if (f('boitierPris')) return alb('Sous le canapé, il n’y a plus que de la poussière. De la normale. Celle qui ne parle pas.');
  if (f('miettesPosees')) return alb('Le canapé. Il est vide, dessous : son locataire est parti manger.');
  if (!await allerVers(588, 188)) return; hero.dir = 1; hero.pose = 'baisse'; await attendre(450);
  if (f('moutonVu')) { Son.beler(); await conversation(['mouton', hasard(['Bêêê ! Il n’y a personne !', 'Je ne suis pas là ! Repasse un autre jour !'])], ['albane', 'Il tremble, tout au fond. Il lui faudrait une très bonne raison de sortir.', 'pense']); return; }
  await alb('Je regarde sous le canapé. Il fait tout noir. Et le noir a des YEUX.', 'surprise');
  Son.beler(); await conversation(['mouton', 'Bêêê ! Pas l’aspirateur ! PAS L’ASPIRATEUR !'], ['albane', 'Il y a quelqu’un, là-dessous ?', 'surprise'], ['mouton', 'Non. Il n’y a que de la poussière.'], ['albane', 'La poussière ne parle pas.', 'croise'], ['mouton', 'Je suis un MOUTON de poussière. J’ai beaucoup grossi.']);
  Son.atchoum(); jeu.secousse = 1; await attendre(700);
  await conversation(['mouton', 'Pardon. Je suis allergique à la poussière.'], ['albane', 'Mais tu ES de la poussière.', 'hausse'], ['mouton', 'Tu comprends mon problème.']);
  drapeau('moutonVu');
  await alb('Dans sa laine, il y a une boîte. Avec un bouton rouge et un bouton bleu. Le morceau de la TÉLÉCOMMANDE !', 'surprise');
  hero.pose = 'baisse'; await attendre(300); Son.beler();
  await alb('Je tends la main... et il recule tout au fond. Il a trop peur pour sortir.', 'hausse');
}
async function parlerCanape() {
  if (f('boitierPris')) return alb('Il n’y a plus personne là-dessous. Le canapé a l’air un peu triste.');
  if (f('miettesPosees')) return alb('Je parle au canapé, alors que le mouton est sorti. On va dire que c’était pour être polie.');
  if (!f('moutonVu')) return fouillerCanape();
  return parlerMouton();
}
async function parlerMouton() {
  Son.beler(); await conversation(['mouton', f('miettesPosees') ? 'Mmmf ? Bonjour. C’est délichieux.' : 'Bêêê ? Tu n’as pas d’aspirateur ? Montre tes mains.']);
  for (;;) {
    const c = await choisir(['Tu me donnes la boîte, dans ta laine ?', 'Tu manges quoi, d’habitude ?', 'Tu vis tout seul, ici ?', 'Je reviens.']);
    if (c === 0) await conversation(['mouton', 'Quelle boîte ? Ah, ça ? Un monsieur avec des cornes l’a jetée sous le canapé. Elle s’est emmêlée. Ça me gratte.'], ['albane', 'Je peux te l’enlever !', 'explique'], ['mouton', 'Avec les DOIGTS ?! Non ! Les doigts, ça éparpille !']);
    else if (c === 1) await conversation(['mouton', 'Des miettes ! Toutes petites. Je n’ai pas de dents, j’ai du duvet.'], ['mouton', 'Mais ça fait une semaine que personne n’a goûté sur ce canapé. Je maigris. Regarde, on voit mon trombone.']);
    else if (c === 2) await conversation(['mouton', 'Avant, on était un grand troupeau. Un dans chaque coin.'], ['mouton', 'Et puis dimanche, il y a eu le grand bruit. VRRRRR. Maintenant, je suis le dernier mouton de la maison.'], ['albane', 'Oh.', 'face'], ['albane', 'C’est papa qui a fait ça. Il ne savait pas.', 'hausse']);
    else { await conversation(['mouton', 'D’accord. Marche doucement. Les courants d’air, ça me décoiffe.']); return; }
  }
}
async function biscuitMouton() {
  if (f('boitierPris')) return alb('Plus personne n’a faim, là-dessous.');
  if (!f('moutonVu')) await fouillerCanape();
  Son.beler(); drapeau('biscuitDur'); await conversation(['mouton', 'Un biscuit ! ... Il est trop dur. Je n’ai pas de dents. Tu n’aurais pas la même chose, mais en miettes ?'], ['albane', 'En miettes. Ça doit pouvoir se faire.', 'pense']);
}
async function poserMiettes() {
  if (!f('moutonVu')) return alb('Semer des miettes, d’accord. Mais pour attirer qui ? Il faudrait d’abord que je trouve quelqu’un.');
  if (!await allerVers(430, 190)) return;
  hero.dir = 1; hero.pose = 'baisse'; await attendre(500); perdre('miettes'); const m = mouton(); m.x = 590; m.cible = MOUTON; drapeau('miettesPosees');
  await allerVers(396, 192); hero.dir = 1; jeu.focus = 470; Son.beler();
  await conversation(['mouton', 'Ça sent... ça sent la MIETTE !']); await attendre(900);
  await conversation(['albane', 'Il est sorti ! Tout doux. Pas de geste brusque...', 'gagne']);
  await approcherMouton();
}
async function approcherMouton() {
  const m = mouton(); await allerVers(418, 192); hero.dir = 1; hero.pose = 'tend'; await attendre(250); m.cible = 520; Son.beler(); await attendre(700);
  if (!f('moutonRecule')) {
    drapeau('moutonRecule'); await conversation(['mouton', 'Pas les doigts ! Ça éparpille !'], ['albane', 'Dès que j’avance, il recule. Il est léger comme tout. Un vrai petit nuage.', 'hausse'], ['albane', 'Il me faudrait un aimant. Mais un aimant à POUSSIÈRE.', 'pense']);
  } else await alb(hasard(['J’avance, il recule. Je recule, il avance. Il faut que quelque chose l’attire sans que je le touche.', 'Trop rapide. Un aimant à poussière, voilà ce qu’il me faut.']), 'hausse');
  await allerVers(396, 192); hero.dir = 1; m.cible = MOUTON; await attendre(500);
}
async function prendreBallon() {
  hero.pose = 'attrape'; await attendre(500); Son.ballon(); drapeau('ballonPris'); drapeau('ballonVu'); await gagner('ballon');
  await alb('Le crochet de la louche autour de la ficelle, et hop ! Je t’ai eu, fuyard.', 'gagne');
  perdre('louche'); await alb('Je raccroche la louche. Papa ne saura jamais qu’elle a pêché un ballon.');
}
async function frotterBallon() {
  Son.ballon(); await conversation(['albane', 'Bouge pas, Cacahouète. C’est pour la science.', 'tend'], ['cacahouete', 'Qu’est-ce que tu f... Oooooh. Continue. Plus à gauche.']);
  Son.ballon(); await attendre(900); Son.statique(); drapeau('cacaGonfle'); perdre('ballon'); await attendre(900);
  await conversation(['albane', 'Cacahouète ! Tu as DOUBLÉ DE VOLUME !', 'surprise'], ['cacahouete', 'Enfin ! Je prends toute la place que je mérite !']);
  await gagner('ballonelec'); await alb('Et le ballon crépite. Il attire mes cheveux, les poils, la poussière... La POUSSIÈRE !', 'pense');
}
async function capturerMouton() {
  const m = mouton(); await allerVers(418, 192); hero.dir = 1; hero.pose = 'tend'; jeu.focus = 470;
  await conversation(['albane', 'Regarde le joli ballon...', 'tend'], ['mouton', 'Oh. Il brille. Il... il TIRE ! Ma laine s’en va vers lui !']);
  Son.statique(); await attendre(500); perdre('ballonelec'); jeu.vol = true;
  const x0 = m.x;
  jeu.effets.push({ type: 'vol', t0: jeu.t, duree: 60, dessin: (g, s) => {
    const u = borne((s - 0.6) / 4.2, 0, 1), v = u * u * (3 - 2 * u), x = x0 + (540 - x0) * v + Math.sin(s * 2.2) * 5, y = 189 - 71 * Math.min(1, v * 1.5);
    if (s < 1.2) etincelles(g, x, y - 34, 26); lutin(g, 'mouton-ballon', x, y);
  } });
  await attendre(900); await conversation(['mouton', 'Je... je VOLE ! Bêêêêê !']);
  jeu.effets.push({ type: 'chute', t0: jeu.t, duree: 0.7, dessin: (g, s) => g.drawImage(img.boitier, Math.round(474 - jeu.camX), Math.round(120 + 64 * Math.min(1, s / 0.55) ** 2)) });
  await attendre(560); Son.toc(); jeu.secousse = 1; await attendre(140);
  drapeau('boitierPris'); jeu.focus = null; await allerVers(466, 192); hero.pose = 'baisse'; await attendre(300); await gagner('boitier');
  await alb('La boîte de la télécommande ! Et la pièce qui manquait au puzzle !', 'gagne');
  jeu.focus = 520; await attendre(1200); jeu.effets = jeu.effets.filter(e => e.type !== 'vol'); jeu.vol = false;
  await conversation(['mouton', 'Oh... Regarde ! Derrière la vitre ! Il y en a PARTOUT !'], ['mouton', 'Tout un troupeau ! C’est ma FAMILLE !'], ['albane', 'Ça ? Mais c’est la mer de nua...', 'explique'], ['albane', '... Oui. C’est ta famille. Ils sont des milliers.', 'face'],
    ['mouton', 'Ils sont très grands. Ils ont dû manger beaucoup de miettes.'], ['albane', 'Je vais t’appeler Flocon.', 'explique'], ['mouton', 'Flocon. C’est mieux que « Beurk, encore un ». C’était mon ancien nom.']);
  jeu.focus = null; Son.gagne(); await annoncerMorceaux();
}

// ------------------------------------------------------------------ la télécommande, et la fin de l'acte 2
async function assembler() {
  if (!(a('rouage') && a('antenne') && a('boitier'))) return alb(a('boitier') ? 'Ça s’emboîte ! Mais il manque encore un morceau. Elle ne marchera pas sans lui.' : 'Le rouage et l’antenne vont ensemble, c’est sûr. Mais il manque la boîte pour les tenir.', 'pense');
  await alb('Le rouage ici. L’antenne là-haut. Et la boîte au milieu...', 'pense');
  Son.assemblage(); ['rouage', 'antenne', 'boitier'].forEach(perdre); await attendre(1500); await gagner('telecommande');
  await alb('La télécommande du Penchotron ! ENTIÈRE !', 'gagne');
  Son.radio(); await attendre(700); jeu.musique = 'dahu';
  try {
    await conversation(['dahu', 'Allô ? ALLÔ ? Qui a rallumé ma télécommande ?'], ['albane', 'Moi. Albane. Dix ans. Et très énervée.', 'croise'],
      ['dahu', 'La petite humaine ?! Repose ça ! Ce n’est pas un jouet !'], ['albane', 'Il y a un gros bouton rouge.', 'pense'], ['dahu', 'NE TOUCHE PAS AU BOUTON ROUGE.']);
    await choisir(['Appuyer sur le bouton rouge', 'Appuyer très fort sur le bouton rouge', 'Appuyer sur le bouton rouge, mais poliment']);
    Son.cran(); drapeau('pente', -4); await attendre(300); boumGeneral(-4); hero.pose = 'surprise'; await attendre(1500);
    await conversation(['dahu', 'Non ! Pas de CE côté ! Mes pattes courtes sont du mauvais c...']);
    Son.badaboum(); await attendre(2600);
    await conversation(['dahu', 'Aïe. ... Aïe. ... Et aïe.'], ['albane', 'Quand ça penche de l’autre côté, il TOMBE !', 'surprise'],
      ['dahu', 'Je ne suis pas tombé ! Je me suis allongé. Vite. Au milieu des jouets.'], ['albane', 'Quels jouets ?', 'hausse'], ['dahu', 'J’ai dit des JOUES ! J’ai de très belles joues ! Terminé !']);
  } finally { jeu.musique = null; }
  Son.radio(); await attendre(600);
  await alb('Des jouets. Tout là-haut. Il est dans la salle de JEU !', 'surprise');
  await alb('Et maintenant, l’escalier penche dans le bon sens. À nous deux, le dahu.', 'croise');
  perdre('poele'); perdre('louche'); drapeau('fini2'); Son.gagne(); await attendre(900); await fondu(true); jeu.occupe = false; sauver(); jeu.mode = 'fin'; jeu.finT0 = jeu.t; jeu.tilt = jeu.tiltCible = 0;
}
// Après la fin de l'acte 2, la télécommande marche partout.
// Fait pencher la maison. Vrai si, dans cette pièce, quelque chose a roulé ou est tombé.
async function basculer(p) { drapeau('pente', p); boumGeneral(p); await attendre(1400); return !!(salle().penche && await salle().penche(p)); }
async function piloter() {
  if (dehors()) { Son.cran(); return alb('J’appuie. Dans mon dos, la maison remue une oreille. Mais le MONDE ne bouge pas. Ici, c’est la machine qui commande.', 'pense'); }
  const c = await choisir(['Bouton rouge : pencher à gauche', 'Bouton bleu : pencher à droite', 'Tourner la manivelle', 'Ne toucher à rien']);
  if (c === 3) return alb('C’est dur, de ne pas appuyer.');
  if (c === 2 && a('clesabot')) return mettreAPlat();
  if (c === 2 && f('fini3')) { Son.cran(); return alb('La manivelle tourne dans le vide. « MONDE ENTIER », ça se règle directement sur la machine. Au jardin.', 'pense'); }
  if (c === 2) { Son.cran(); await alb('Crr, crr... Bloquée. Il y a une petite serrure, en forme de sabot. Et dessous, c’est écrit : « À PLAT ».', 'pense'); return alb('Il a fermé à clé la seule position normale. Évidemment.', 'croise'); }
  const p = c ? 4 : -4; Son.cran(); await attendre(200);
  if (f('pente') === p) return alb('Ça penche déjà de ce côté. Si j’insiste, les murs vont se vexer.');
  if (await basculer(p)) return;
  return alb(hasard(['Je pilote une maison. J’ai dix ans et je pilote une MAISON.', 'Pardon, les meubles.', 'En visio, papa doit glisser de l’écran.']));
}
