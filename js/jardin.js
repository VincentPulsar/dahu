'use strict';
// Décors 8 et 9 : la terrasse et le pré. Acte 4.
// Le monde entier penche à droite : c'est la pente préférée du dahu. Dehors, la télécommande ne sert plus à rien.
// Terrasse : Rita garde le chemin. Tao, le chien des voisins, est coincé dans la grande jarre. Du savon, et il vole au secours d'Albane.
// Pré : le dahu tourne autour de sa machine, toujours dans le même sens. La légende dit que si quelque chose l'appelle par-derrière, il se
// retourne, et il roule. Il faut donc un râteau (Tao rapporte toujours un mot qui ressemble : pour un râteau, demander un gâteau),
// un gros tas de feuilles pour qu'il ne se fasse pas mal, et le carillon géant, qu'il a bâillonné avec des chaussettes.
// Ensuite, deux pattes courtes, donc deux chaussures : celle de papa, et la cocotte rembourrée de chaussettes.

OBJETS.rateau = { nom: 'le râteau', texte: 'Un râteau. Plein de bave, mais un râteau. Règle numéro un : ne JAMAIS marcher dessus.', partout: 'Ratisser ça ? Papa serait fier. Puis inquiet.',
  avec: { cocotte: 'Je ne joue pas du tambour. Pas maintenant.', chaussettes: 'Un râteau à chaussettes. Papa en aurait besoin sous son lit.' } };
OBJETS.chaussettes = { nom: 'les chaussettes', texte: 'Trois chaussettes toutes seules. Voilà donc où elles partent, quand elles quittent le sèche-linge.', partout: 'Je ne vais pas mettre des chaussettes à n’importe qui.',
  avec: { cocotte: () => rembourrer(), chaussurepropre: 'La chaussure est déjà pile à la bonne taille. Pas besoin de chaussette.' } };
OBJETS.cocottine = { nom: 'la cocotte rembourrée', texte: 'Une cocotte à pois, rembourrée de chaussettes. C’est très moche. Et très confortable.', partout: 'Ce n’est pas un cadeau pour n’importe qui. C’est du sur-mesure.',
  avec: { chaussurepropre: 'La paire est complète. Une chaussure de rando, une cocotte. La mode de l’année prochaine.' } };
Object.assign(OBJETS.chaussurepropre, { partout: 'Il faut quelqu’un qui a une patte trop courte. J’en connais un.' });

Object.assign(AVEC_BAGHEERA, {
  rateau: () => conversation(['bagheera', 'Un long manche. Des dents. Je le laisserais parler en premier.']),
  chaussettes: () => conversation(['bagheera', 'Trois disparues. Je les cherchais depuis l’hiver 2024. Bon travail, petite.']),
  cocottine: () => conversation(['bagheera', 'J’ai vu beaucoup de chaussures, dans ce métier. Celle-là, jamais.']),
});
Object.assign(AVEC_CACAHOUETE, {
  rateau: () => conversation(['cacahouete', 'Tu peux me gratter le dos avec ?'], ['albane', 'Non.'], ['cacahouete', 'Juste une dent ?']),
  chaussettes: () => conversation(['cacahouete', 'Goûtées ! La bleue est la meilleure.']),
  cocottine: () => conversation(['cacahouete', 'Une soupe de CHAUSSETTES ! ... Je dis non. Et pourtant je dis toujours oui.']),
});

const dehors = () => !!etat && (etat.salle === 'terrasse' || etat.salle === 'pre' || etat.salle === 'bureau');
const RITA_T = 66, TRAPEZE = 195, JARRE = 277, TAO_T = 214, TAO_P = 500, TAS = 400, PENCHO_X = 211, CACA_P = 350, BAGH_J = 458;
const taoIci = () => f('taoLibre') && !jeu.taoLoin && (etat.salle === 'pre' || !f('preVu') || jeu.gouter);
const taoX = () => jeu.gouter ? 92 : etat.salle === 'pre' ? TAO_P : TAO_T;

PERSOS.tao = { couleur: '#ffdf8e', voix: 360, tete: () => !f('taoLibre') ? [JARRE, 84] : [taoX(), jeu.gouter ? 118 : 122] };
PERSOS.rita.tete = (avant => () => etat.salle !== 'terrasse' ? val(avant) : f('taoLibre') || jeu.ritaPerchee ? [TRAPEZE + 4, 14] : [RITA_T + 6, 128])(PERSOS.rita.tete);
PERSOS.dahu.tete = (avant => () => jeu.gouter ? [262, 98] : etat.salle !== 'pre' ? avant() : jeu.dahuDroit ? [jeu.dahuDroit.x, 98] : f('dahuFeuilles') ? [TAS, 104] : [borne(rond().x, jeu.camX + 30, jeu.camX + 290), 98])(PERSOS.dahu.tete);
PERSOS.bagheera.tete = (avant => () => etat.salle === 'pre' ? [BAGH_J, 98] : jeu.gouter ? [372, 112] : val(avant))(PERSOS.bagheera.tete);
PERSOS.cacahouete.tete = (avant => () => etat.salle === 'pre' ? [CACA_P, 100] : jeu.gouter ? [142, 112] : val(avant))(PERSOS.cacahouete.tete);
PERSOS.papa.tete = (avant => () => etat.salle === 'pre' ? [jeu.camX + L - 60, 64] : etat.salle === 'terrasse' ? [jeu.camX + L / 2, 200] : val(avant))(PERSOS.papa.tete);

// ------------------------------------------------------------------ la ronde du dahu : devant la machine, puis derrière, toujours dans le même sens
const ronde = { u: 0.1, pause: 0 };
function rond() {
  const u = ronde.u, tour = (a1, b) => (u - a1) / (b - a1) * Math.PI;
  if (u < 0.54) return { x: 330 - u / 0.6 * 200, y: 180, devant: true };
  if (u < 0.62) { const q = tour(0.54, 0.62); return { x: 150 - 30 * Math.sin(q), y: 167 + 13 * Math.cos(q), devant: q < Math.PI / 2 }; }      // il contourne la machine, sans jamais se retourner
  if (u < 0.94) return { x: 150 + (u - 0.62) / 0.32 * 180, y: 154, devant: false };
  const q = tour(0.94, 1); return { x: 330 + 12 * Math.sin(q), y: 167 - 13 * Math.cos(q), devant: q > Math.PI / 2 };
}
const dahuGarde = () => !f('dahuFeuilles') && !jeu.dahuRoule;
// Dès qu'on approche du levier, il finit son tour au galop. Toujours dans le même sens.
async function dahuFile(but) {
  const u0 = ronde.u, d = ((but - u0) % 1 + 1) % 1, D = borne(d * 1.5, 0.25, 0.9), t0 = jeu.t; Son.fuite(); jeu.dahuFile = true;
  while (jeu.t - t0 < D && !jeu.passe) { ronde.u = (u0 + d * (jeu.t - t0) / D) % 1; await attendre(16); } ronde.u = but; jeu.dahuFile = false;
}
function dessinDahuDehors(g) {
  const r = rond(), bouge = jeu.dahuFile || !jeu.occupe && jeu.t > ronde.pause, p = jeu.dahuSaisi || bouche('dahu') > 1;
  ombre(g, r.x, r.y, 24); lutin(g, p ? 'dahu-retourne' : 'dahu-marche', r.x, r.y + 10 - (bouge ? Math.round(Math.abs(Math.sin(jeu.t * (jeu.dahuFile ? 18 : 7))) * (jeu.dahuFile ? 6 : 2)) : 0), !r.devant);
}
function dessinTao(g) {
  const x = taoX(), y = jeu.gouter ? 188 : 184, p = bouche('tao'), amour = etat.salle === 'terrasse';
  ombre(g, x, y, amour ? 24 : 20); const b = Math.floor(jeu.t * 7) % 2;
  if (amour) return lutin(g, 'tao-amour', x, y + 13 - (p ? b : 0));
  if (jeu.t % 17 > 12 && !p && !jeu.montre) return lutin(g, 'tao-couche', x, y + 18);
  lutin(g, p ? 'tao-parle' : 'tao', x + (p ? 4 : 0), y + 6 - (p ? b : 0));
  if (jeu.montre) g.drawImage(img[jeu.montre], Math.round(x - 5 - jeu.camX), y - 72 - (p ? b : 0));      // en équilibre sur sa tête
}
// Rita fuit Tao : elle sursaute, court jusqu'au tronc, grimpe en s'agrippant, passe sous la branche, suspendue tête en bas, et se laisse tomber sur la balançoire.
const GRIMPE = [[99, 152], [103, 128], [109, 100], [116, 76], [121, 56], [132, 38], [150, 27], [170, 22], [185, 22], [199, 20]];
const GRIMPE_L = GRIMPE.slice(1).reduce((l, [x, y], i) => [...l, l[i] + Math.hypot(x - GRIMPE[i][0], y - GRIMPE[i][1])], [0]);
function surTronc(d) { const n = GRIMPE.length - 1; d = borne(d, 0, GRIMPE_L[n]); let i = 0; while (i < n - 1 && GRIMPE_L[i + 1] < d) i++; const u = (d - GRIMPE_L[i]) / (GRIMPE_L[i + 1] - GRIMPE_L[i]), [x, y] = GRIMPE[i], [X, Y] = GRIMPE[i + 1]; return [x + (X - x) * u, y + (Y - y) * u]; }
function dessinRitaFuite(g, s) {
  if (s < 0.45) { ombre(g, RITA_T, 182, 24); return lutin(g, 'rita-peur', RITA_T, 182 - Math.round(Math.sin(s / 0.45 * Math.PI) * 13)); }
  if (s < 0.7) { const u = (s - 0.45) / 0.25; ombre(g, RITA_T + 46 * u, 182 - 8 * u, 22); return lutin(g, 'rita-marche', RITA_T + 46 * u, 182 - 8 * u - Math.round(Math.abs(Math.sin(s * 25)) * 3)); }
  if (s < 2.35) {
    const u = (s - 0.7) / 1.65, v = u - Math.sin(u * Math.PI * 12) / (Math.PI * 12) * 0.9, d = GRIMPE_L[GRIMPE.length - 1] * v, [x, y] = surTronc(d), [x0, y0] = surTronc(d - 16), [x1, y1] = surTronc(d + 16), i = img['rita-marche'];      // par à-coups, griffe après griffe
    g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y)); g.rotate(Math.round(Math.atan2(y1 - y0, x1 - x0) * 12) / 12); g.scale(1, -1); g.drawImage(i, -Math.round(i.width / 2), -i.height + 3 - (Math.floor(s * 12) % 2)); g.restore(); return;
  }
  if (s < 2.5) { const u = (s - 2.35) / 0.15; return lutin(g, 'rita-peur', 199, 50 + Math.round(11 * u * u)); }
  dessinRitaPerchee(g, 'rita-peur');
}
function dessinRitaPerchee(g, forme) { const e = jeu.t - (jeu.ritaElan || -99), u = Math.round(Math.sin(jeu.t * 1.3) * 2 + (e < 4 ? Math.sin(e * 7) * 4 * Math.exp(-e * 1.1) : 0)); lutin(g, forme || (jeu.parole && jeu.parole.qui === 'rita' && bouche('rita') ? 'rita-crache' : 'rita'), TRAPEZE + 4 + u, 61);
  // La planche et les cordes passent devant ses poils : on voit qu'elle est assise dessus.
  const c = Math.round(jeu.camX); for (const [x, p] of [[176, 1], [210, -1]]) for (let y = 14; y < 60; y++) { const X = x + Math.round(p * Math.sin((y - 14) / 46 * Math.PI) * 1.4) - c; g.fillStyle = '#5a3018'; g.fillRect(X - 1, y, 3, 1); g.fillStyle = y % 4 ? '#d9a05c' : '#a86a34'; g.fillRect(X, y, 1, 1); }
  g.drawImage(img.terrasse, 173, 59, 42, 7, 173 - c, 59, 42, 7);
}
function feuillesVolent(x, y, n = 22) {
  for (let i = 0; i < n; i++) {
    const a1 = Math.random() * Math.PI, v = 40 + Math.random() * 75, c = hasard(['#f6a821', '#e2661c', '#ffce45', '#b8451a']);
    jeu.effets.push({ type: 'feuille', t0: jeu.t, duree: 1.7, dessin: (g, s) => { g.fillStyle = c; const X = x + Math.cos(a1) * v * s * 0.8 + Math.sin(s * 7 + i) * 4, Y = y - Math.sin(a1) * v * s + 70 * s * s; if (Y < y + 14) g.fillRect(Math.round(X - jeu.camX), Math.round(Y), 3, 2); } });
  }
}

// ------------------------------------------------------------------ la terrasse
SALLES.terrasse = {
  image: 'terrasse', musique: 'jardin', ambiance: 'jardin', pas: 'herbe', largeur: 639, solX: [34, 606], sol: () => [176, 208],
  acteurs: () => [
    ...(f('taoLibre') || jeu.ritaPerchee ? [] : [{ y: 182, d: g => { ombre(g, RITA_T, 182, 26); lutin(g, bouche('rita') ? 'rita-crache' : jeu.t % 9 > 7 ? 'rita-sourit' : 'rita', RITA_T, 182); } }]),
    ...(taoIci() ? [{ y: 184, d: dessinTao }] : []),
    ...(jeu.gouter ? [{ y: 186, d: g => { ombre(g, 262, 186, 24); lutin(g, 'dahu-droit', 262, 194 - (bouche('dahu') ? 1 : 0)); } }, { y: 188, d: g => dessinChat(g, 'cacahouete', 142, 188) }, { y: 187, d: g => dessinChat(g, 'bagheera', 372, 187) }] : []),
  ],
  dessin: g => {
    if (!f('taoLibre') && !jeu.taoVole) { const X = Math.round(JARRE - jeu.camX); g.save(); g.beginPath(); g.rect(X - 40, 60, 80, 68); g.clip(); g.translate(X, 128); g.rotate(Math.sin(jeu.t * 9) * (jeu.t % 5 < 1.6 ? 0.16 : 0.04)); g.drawImage(img['tao-coince'], -24, -41); g.restore(); }
    if (f('taoLibre')) dessinRitaPerchee(g);
    if (jeu.gateau) g.drawImage(img.gateau, Math.round(184 - jeu.camX), 112);
  },
  dessus: g => eclairPhoto(g),
  entree: async () => {
    if (f('terrasseVue')) return; drapeau('terrasseVue');
    await conversation(['albane', 'Le jardin PENCHE. La montagne PENCHE. Même le ciel a l’air vexé.', 'surprise']);
    jeu.focus = 170; await attendre(900); Son.feulement();
    await conversation(['rita', 'Stop. Le chemin du pré est fermé. Ordre du dahu.'], ['albane', 'C’est MON jardin, Rita !', 'croise'], ['rita', 'C’était. Trois gamelles ont déjà glissé chez moi. J’adore ce nouveau monde.']);
    Son.aboie('jarre'); await attendre(900);
    await conversation(['albane', 'La jarre vient... d’aboyer ?', 'surprise'], ['rita', 'Je n’ai rien entendu. Et toi non plus.']);
  },
  surSol: { rateau: () => alb('Je ne ratisse pas ici. Dans le pré, il y a plus de feuilles, et plus de raisons.') },
  objets: [
    { id: 'ciel', nom: 'le ciel', zone: [[265, 6, 60, 40], [350, 4, 110, 26]], regarder: 'Les nuages glissent tous vers la droite. Le goûter approche, et le ciel se sauve.', prendre: 'J’ai essayé quand j’avais quatre ans. Il m’en reste un peu dans la poche.', parler: 'Tiens bon, là-haut !' },
    { id: 'montagne', nom: 'les montagnes', zone: [[118, 66, 140, 38]], regarder: 'Les montagnes sont de travers. Remarque, elles ont toujours été de travers. C’est le principe.', prendre: 'Le dahu les soulève avec un cric. Moi, j’ai déjà du mal avec mon cartable.', parler: 'OHÉ ! ... « Ohé ! » ... Elle répond encore. C’est bon signe.' },
    { id: 'toit', nom: 'le toit de la cabane', zone: [131, 104, 110, 18], regarder: 'Le toit de l’abri. Les tuiles sont bien rangées. C’est la seule chose plate à des kilomètres.', prendre: 'Une tuile, ça se laisse dormir.', parler: 'Pas de fuite ? ... Pas de réponse non plus.' },
    { id: 'tilleul', nom: 'le tilleul', zone: [[52, 60, 70, 70], [44, 130, 50, 34]], pos: [108, 186, -1, 'dos'], regarder: 'Le grand tilleul. Il a plus de cent ans. Des maisons qui penchent, il en a vu UNE.', prendre: 'Un câlin à un arbre, ça ne se refuse pas. ... Voilà. Il sent la tisane.', parler: 'Tu as vu passer un dahu ? ... Une feuille est tombée. Ça veut dire oui.' },
    { id: 'trapeze', nom: 'mon trapèze', zone: [174, 16, 44, 50], si: () => !f('taoLibre'), pos: [196, 188, 1, 'dos'], regarder: 'Mon trapèze ! Il pend tout droit. C’est le reste du monde qui est de travers.', prendre: 'Faire du trapèze dans un monde qui penche ? J’ai déjà fait du skate dans l’escalier. Un exploit par jour.', parler: 'On se balance tout à l’heure. Promis.' },
    { id: 'barbecue', nom: 'le barbecue', zone: [112, 118, 28, 45], pos: [122, 186, 1, 'dos'], regarder: 'Le barbecue. Papa dit « c’est prêt », et on mange deux heures après.', prendre: 'Je soulève le couvercle. ... Une saucisse de l’été dernier. Elle a fait sa vie. Je referme.', parler: 'Ça fume ? ... Non. Lui, il a arrêté.' },
    { id: 'table', nom: 'la table du jardin', zone: [142, 130, 88, 38], pos: [186, 188, 1, 'dos'], regarder: 'La grande table du jardin. Au goûter, il y aura du chocolat dessus. Si elle est plate d’ici là.', prendre: 'Mettre la table maintenant ? Les tasses partiraient jusqu’à Grenoble.', parler: 'Tu tiens le coup ? ... Elle penche, mais elle tient.' },
    { id: 'chaises', nom: 'les chaises', zone: [162, 123, 50, 10], petit: true, pos: [186, 186, 1, 'dos'], regarder: 'Les chaises blanches. Quand on se lève, elles viennent avec nous.', prendre: 'S’asseoir pendant que le monde penche ? Non. Une héroïne goûte debout.', parler: 'Gardez-nous la place.' },
    { id: 'geranium', nom: 'le géranium', zone: [94, 135, 18, 30], petit: true, pos: [116, 188, -1, 'dos'], regarder: 'Le géranium. Il est rose. Rita s’est assise dessus. Il est rose et plat.', prendre: 'Il reste ici. Il a déjà assez souffert.', parler: 'Courage. Elle finira bien par partir.' },
    { id: 'olivier', nom: 'l’olivier', zone: [220, 105, 26, 48], petit: true, pos: [232, 186, 1, 'dos'], regarder: 'L’olivier en pot. Trois olives en cinq ans. On les a fêtées une par une.', prendre: 'Il reste une olive. C’est celle de l’année. On n’y touche pas.', parler: 'Tu te plais, en montagne ? ... Il grelotte. Ou c’est le vent.' },
    { id: 'lavande', nom: 'la lavande', zone: [239, 135, 20, 30], petit: true, pos: [246, 188, 1, 'dos'], regarder: 'De la lavande. Les abeilles sont parties. Elles attendent que ça se calme.', prendre: 'Un brin pour la route. ... Non, je le laisse. Les abeilles ont tout compté.', parler: 'Bzzz ? ... Personne ne rit.' },
    { id: 'jarre', nom: () => f('taoLibre') ? 'la jarre' : f('taoVu') ? 'Tao, dans la jarre' : 'la jarre qui aboie', zone: () => f('taoLibre') ? [260, 122, 32, 48] : [254, 86, 46, 84], pos: [242, 188, 1], vivant: true,
      regarder: () => regarderJarre(), prendre: () => tirerTao(), parler: () => parlerJarre(),
      avec: { savon: () => libererTao(), rateau: 'Elle est vide. Enfin, il reste un peu de poil.', telecommande: () => piloter(), '*': () => alb(f('taoLibre') ? 'La jarre est vide. Je la laisse se remettre.' : 'Ça ne le décoincera pas. Il me faut quelque chose qui GLISSE.', 'pense') } },
    { id: 'poubelle', nom: 'la poubelle', zone: [302, 134, 26, 38], pos: [316, 188, 1, 'dos'], regarder: 'La poubelle. Elle a essayé de partir vers la droite, elle aussi. Le mur l’a raisonnée.', prendre: 'Cacahouète la fouille tous les mardis. Je lui laisse ses habitudes.', parler: 'Toc toc. ... Ouf, personne.' },
    { id: 'arbuste', nom: 'le petit sapin', zone: [332, 108, 33, 58], pos: [348, 188, 1, 'dos'], regarder: 'Un petit sapin qui a poussé tout seul contre la maison. Personne ne lui a demandé. Il est très content.', prendre: 'Non. Lui, il a une carrière à Noël.', parler: 'Tu as encore grandi, toi.' },
    { id: 'chatiere', nom: 'la chatière', zone: [372, 146, 14, 15], petit: true, pos: [384, 184, -1], bas: true, regarder: 'La chatière. Bagheera y passe. Cacahouète y passe aussi, mais en deux fois.', prendre: 'J’ai essayé une fois. Papa a dû dévisser la porte. On n’en parle plus.', parler: 'Miaou ? ... Le mot de passe a changé.' },
    { id: 'salon', fleche: [424, 150, 'haut'], nom: 'la porte du salon', zone: [388, 90, 72, 78], pos: [424, 182, 1, 'dos'], sortie: () => changerSalle('salon', 290, 176, 1) },
    { id: 'entree', nom: 'la porte d’entrée', zone: [506, 78, 30, 58], pos: [470, 184, 1, 'dos'], regarder: 'La porte d’entrée. Depuis qu’il y a celle du salon, elle ne sert qu’au facteur.', prendre: 'Il faudrait escalader le muret. Alors que la porte du salon est ouverte. Je suis courageuse, pas bête.', parler: 'Livraison ! ... C’est papa qui dit ça, d’habitude.' },
    { id: 'volets', nom: 'les volets', zone: [569, 62, 58, 48], regarder: 'Les volets avec leur grand Z vert. Z comme Zut, le monde penche.', prendre: 'Si je les ferme, la maison a l’air de bouder.', parler: 'Clac ? ... Ils attendent le vent.' },
    { id: 'romarin', nom: 'le romarin', zone: [534, 102, 62, 36], pos: [540, 188, 1, 'dos'], regarder: 'Le romarin. Il est plus grand que la recette.', prendre: 'Ça sent le poulet du dimanche. Cacahouète pleure quand il passe ici.', parler: 'Pousse, pousse. On ne te dira rien.' },
    { id: 'muret', nom: 'le muret', zone: [488, 142, 120, 32], pos: [500, 190, 1, 'dos'], regarder: 'Le muret en pierres. Chaque pierre est de travers, et il tient depuis cent ans. Ça fait réfléchir.', prendre: 'Si j’en retire une, j’ai un problème. Si j’en retire deux, papa a un problème.', parler: 'Solides, les filles ?' },
    { id: 'cheminee', nom: 'la cheminée', zone: [315, 4, 27, 46], regarder: 'La cheminée. C’est par là qu’il passe, l’autre monsieur. Celui de décembre.', prendre: 'Trop haut. Et il y a déjà quelqu’un de réservé, en décembre.', parler: 'Ho ho ho ? ... Pas encore.' },
    { id: 'chemin', fleche: [26, 156, 'gauche'], ouvert: () => f('taoLibre'), nom: 'le chemin du pré', zone: [10, 132, 46, 46], pos: [44, 186, -1], sortie: () => allerAuPre() },
    { id: 'rita', nom: 'Rita', vivant: true, zone: () => f('taoLibre') ? [TRAPEZE - 24, 14, 56, 52] : [RITA_T - 28, 136, 57, 47], pos: () => f('taoLibre') ? [182, 190, 1] : [124, 190, -1],
      regarder: () => alb(f('taoLibre') ? 'Rita sur MON trapèze. Elle fait semblant d’avoir choisi.' : 'Rita garde le chemin. On dirait un coussin qui a un métier.'),
      prendre: async () => { if (f('taoLibre')) return alb('Elle est très bien là-haut. Elle a une belle vue sur ses erreurs.'); Son.feulement(); await alb('Elle a soufflé. Mon courage a reculé de deux pas. Moi aussi.'); },
      parler: () => parlerRitaDehors(), avec: { photo: () => conversation(['rita', 'C’est flou.'], ['albane', 'C’est votre chef.'], ['rita', 'Je ne l’ai jamais vu aussi net.']), savon: () => conversation(['rita', 'Un BAIN ? Approche, et tu termines dans la jarre avec l’autre.'], ['albane', '« L’autre » ?', 'pense']), ballonelec: 'Non.', '*': () => conversation(['rita', f('taoLibre') ? 'Donne-moi plutôt une échelle. Et un avocat.' : 'On n’achète pas Rita. On la nourrit. C’est différent.']) } },
    { id: 'tao', nom: 'Tao', vivant: true, zone: [TAO_T - 30, 136, 60, 50], si: () => taoIci() && !jeu.gouter, pos: [TAO_T + 46, 190, -1], regarder: 'Tao regarde Rita avec des cœurs dans les yeux. Elle le regarde avec des couteaux.', prendre: 'Je le gratte derrière l’oreille. Sa patte arrière démarre toute seule.', parler: () => conversation(['tao', 'ELLE EST DOUCE ! ELLE SOUFFLE ! ELLE M’AIME !'], ['albane', 'Viens, Tao. On a un monde à redresser.', 'explique'], ['tao', 'JE VIENS ! JE NE SAIS PAS OÙ, MAIS JE VIENS !']), avec: { '*': () => conversation(['tao', 'C’EST POUR MOI ?'], ['albane', 'Non.'], ['tao', 'MERCI !']) } },
  ],
};

async function regarderJarre() {
  if (f('taoLibre')) return alb('La grande jarre. Elle est vide, et elle sent le chien heureux.');
  await alb('Une queue qui remue. Deux pattes. Pas de tête.', 'surprise'); if (f('taoVu')) return alb('Toujours coincé. Toujours content.');
  drapeau('taoVu'); await conversation(['albane', 'C’est TAO ! Le chien des voisins ! Il est coincé dans la jarre !', 'surprise'], ['tao', 'IL Y A UN CHIEN TRÈS GENTIL LÀ-DEDANS ! IL RÉPÈTE TOUT CE QUE JE DIS !'], ['albane', 'C’est l’écho, Tao.', 'hausse'], ['tao', 'ENCHANTÉ, LÉCO !']);
}
async function parlerJarre() {
  if (f('taoLibre')) return alb('Ohé ? ... « Ohé ? » Léco est toujours là. Il a l’air seul, maintenant.');
  if (!f('taoVu')) return regarderJarre();
  Son.aboie('jarre'); await conversation(['tao', hasard(['J’AI UN COPAIN ! IL A LA MÊME VOIX QUE MOI !', 'ICI IL FAIT NOIR ! C’EST GÉNIAL !', 'JE SUIS PEUT-ÊTRE COINCÉ ! MAIS C’EST UNE BELLE JOURNÉE !'])], ['albane', 'Il faut que je le sorte de là.', 'pense']);
}
async function tirerTao() {
  if (f('taoLibre')) return alb('Elle pèse plus lourd que moi. Elle reste.');
  if (!f('taoVu')) await regarderJarre();
  hero.pose = 'attrape'; await attendre(400); Son.ballon(); await alb('Je tire... Hnnng ! Il est coincé comme un bouchon.', 'attrape'); await conversation(['tao', 'QUELQU’UN ME FAIT UN CÂLIN PAR-DERRIÈRE !'], ['albane', 'Tirer ne suffira pas. Il faudrait que ça GLISSE.', 'pense'], ['albane', 'Dans la salle de bain, peut-être...', 'pense']);
}
async function libererTao() {
  if (f('taoLibre')) return alb('La jarre n’a pas demandé de bain.');
  await conversation(['albane', 'Un peu de savon tout autour... Et maintenant, un bon gros...', 'tend']); Son.savon(); await attendre(900); perdre('savon'); hero.pose = 'attrape'; Son.schlop(); jeu.secousse = 3; jeu.taoVole = true; jeu.focus = 200;
  const bulles = () => { for (let i = 0; i < 14; i++) { const x = JARRE + (Math.random() - 0.5) * 40, v = 14 + Math.random() * 30; jeu.effets.push({ type: 'bulle', t0: jeu.t, duree: 2.4, dessin: (g, s) => { const X = Math.round(x + Math.sin(s * 4 + i) * 6 - jeu.camX), Y = Math.round(122 - s * v), r = 1 + i % 3; g.fillStyle = '#8fd3ea'; g.fillRect(X - r, Y - r + 1, 2 * r + 1, 2 * r - 1); g.fillRect(X - r + 1, Y - r, 2 * r - 1, 2 * r + 1); g.fillStyle = '#e9fbff'; g.fillRect(X - r + 1, Y - r + 1, 1, 1); } }); } }; bulles();
  jeu.effets.push({ type: 'tao', t0: jeu.t, duree: 0.95, dessin: (g, s) => { const u = Math.min(1, s / 0.9), x = JARRE - 51 * u, y = 120 + 69 * u - Math.sin(u * Math.PI) * 70; g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y - 26)); g.rotate(-Math.round(u * 8) / 8 * Math.PI * 2); g.drawImage(img['tao-court'], -33, -33); g.restore(); } });
  await attendre(920); Son.atterri(); feuillesVolent(226, 184, 8); jeu.effets = jeu.effets.filter(z => z.type !== 'tao'); let pose = 'tao-parle'; const e = { type: 'tao', x: 226, t0: jeu.t, duree: 60 }; e.dessin = g => { ombre(g, e.x, 184, 20); lutin(g, pose, e.x, pose === 'tao-court' ? 197 - Math.round(Math.abs(Math.sin(jeu.t * 12)) * 5) : 190 - (e.saut || 0), e.mir); }; jeu.effets.push(e); drapeau('taoVu');
  Son.aboie();
  await conversation(['tao', 'MERCI ! TU ES MA MEILLEURE AMIE ! COMMENT TU T’APPELLES ?'], ['albane', 'Albane. On se voit tous les jours, Tao.', 'hausse'], ['tao', 'ET À CHAQUE FOIS, C’EST MERVEILLEUX !']);
  jeu.focus = 130; await conversation(['tao', 'OH. UNE COPINE. UNE COPINE TOUTE DOUCE.'], ['rita', 'Non. Non non non. Pas LUI.']);
  Son.aboie(); Son.fuite(); const t0 = jeu.t, x0 = e.x, faits = {}, une = (n, quand, quoi) => { if (!faits[n] && jeu.t - t0 >= quand) { faits[n] = 1; quoi(); } };
  jeu.ritaPerchee = 2; jeu.effets.push({ type: 'rita', t0, duree: 60, dessin: dessinRitaFuite });
  while (jeu.t - t0 < 3.1 && !jeu.passe) {
    const s = jeu.t - t0; e.mir = s < 2.3;
    if (s < 1.1) { pose = 'tao-court'; e.x = x0 + (126 - x0) * borne((s - 0.3) / 0.8, 0, 1); } else if (s < 2.3) { pose = 'tao-parle'; e.x = 126; e.saut = Math.round(Math.abs(Math.sin((s - 1.1) * 7.9)) * 9); } else { pose = 'tao-court'; e.saut = 0; e.x = 126 + (TAO_T - 126) * borne((s - 2.3) / 0.75, 0, 1); }
    une('tronc', 0.7, () => { Son.fouille(); feuillesVolent(90, 150, 8); }); une('aboie', 1.2, () => Son.aboie()); une('branche', 1.75, () => { Son.feuille(); feuillesVolent(134, 30, 16); });
    une('saut', 2.35, () => feuillesVolent(196, 16, 14)); une('pose', 2.5, () => { Son.atterri(); jeu.secousse = 2; jeu.ritaElan = jeu.t; });
    await attendre(16);
  }
  Son.feulement(); jeu.effets = jeu.effets.filter(z => z !== e && z.type !== 'rita'); drapeau('taoLibre'); jeu.taoVole = false; jeu.ritaPerchee = 0; jeu.focus = 190; await attendre(500);
  await conversation(['rita', 'Rappelle cette CHOSE ! Il a voulu me faire un BISOU !'], ['tao', 'ELLE JOUE À CACHE-CACHE ! EN HAUT ! TROP FORTE !'], ['rita', 'Je démissionne. Je ne descends plus JAMAIS.']);
  jeu.focus = null; Son.gagne(); await alb('Le chemin du pré est libre. Et j’ai un allié. Il pèse vingt kilos, dont dix-neuf d’amour.', 'gagne');
}
async function parlerRitaDehors() {
  if (f('taoLibre') && !taoIci()) return conversation(['rita', 'Il est parti ? ... C’est sûr ? ... Vérifie encore.'], ['albane', 'Tu peux descendre, Rita.', 'hausse'], ['rita', 'C’est ce qu’il VEUT que je croie.']);
  if (f('taoLibre')) return conversation(['rita', hasard(['Fais descendre ce chien. Je veux dire : fais-le partir. Loin. En Suisse.', 'Dis au dahu que sa lieutenante a pris un poste en hauteur.', 'Il remue la queue depuis tout à l’heure. C’est répugnant.'])], ['tao', 'BONJOUR ENCORE !']);
  for (;;) {
    const c = await choisir(['Laisse-moi passer !', 'Qu’est-ce que tu gagnes, là-dedans ?', 'De quoi tu as peur, toi ?', 'Je reviendrai.']);
    if (c === 0) await conversation(['rita', 'Non.'], ['albane', 'S’il te plaît ?', 'explique'], ['rita', 'Non, mais poliment.']);
    else if (c === 1) await conversation(['rita', 'Les gamelles. Toutes les gamelles du monde. Elles glissent vers moi.'], ['albane', 'Et quand il n’y aura plus personne pour les remplir ?', 'croise'], ['rita', '... Je n’avais pas pensé à cette partie.']);
    else if (c === 2) await conversation(['rita', 'De rien. De personne.'], ['tao', 'COUCOU ! IL Y A QUELQU’UN ?'], ['rita', 'De LUI. Il est collant. Il m’AIME. C’est insupportable.'], ['albane', 'Intéressant.', 'pense']);
    else return conversation(['rita', 'Prends ton temps. J’ai neuf vies, et un bon coussin de poils.']);
  }
}
async function allerAuPre() {
  if (f('taoLibre')) return changerSalle('pre', 590, 190, -1);
  await allerVers(124, 188); hero.dir = -1; Son.feulement();
  await conversation(['rita', hasard(['On ne passe pas.', 'Encore un pas, et je te tricote une écharpe. Avec tes cheveux.', 'Le pré est complet. Reviens au printemps.'])], ['albane', 'Il me faudrait quelqu’un qui n’a pas peur d’elle. Quelqu’un de très, très gentil.', 'pense']);
}

// ------------------------------------------------------------------ le pré
SALLES.pre = {
  image: 'pre', get musique() { return f('dahuFeuilles') ? 'jardin' : 'pre'; }, get ambiance() { return f('plat') ? 'jardin' : 'pre'; }, pas: 'herbe', largeur: 639, solX: [40, 612], sol: x => [x > 120 && x < 310 ? 172 : 168, 208],
  tic: dt => { if (dahuGarde() && !jeu.occupe && jeu.t > ronde.pause) ronde.u = (ronde.u + dt / 15) % 1; },
  acteurs: () => [
    ...(dahuGarde() && rond().devant ? [{ y: rond().y, d: dessinDahuDehors }] : []),
    ...(f('feuillesTas') ? [{ y: 187, d: g => {
      const p = bouche('dahu'); ombre(g, TAS, 188, 40);
      if (f('dahuFeuilles') && !jeu.dahuDroit) lutin(g, p ? 'dahu-feuilles-parle' : 'dahu-feuilles', TAS, 196); else lutin(g, 'feuilles', TAS, 190);
    } }] : []),
    ...(jeu.dahuDroit ? [{ y: 189, d: g => { const d = jeu.dahuDroit; ombre(g, d.x, 188, 24); lutin(g, 'dahu-droit', d.x, 196 - (jeu.t - d.t0 < 0.42 ? Math.round(Math.sin((jeu.t - d.t0) / 0.42 * Math.PI) * 15) : d.bouge ? Math.round(Math.abs(Math.sin(jeu.t * 9)) * 3) : bouche('dahu') ? 1 : 0), d.mir); } }] : []),
    ...(taoIci() ? [{ y: 184, d: dessinTao }] : []),
    ...(jeu.cacaCoince ? [] : [{ y: 169, d: g => dessinChat(g, 'cacahouete', CACA_P, 169) }]), { y: 167, d: g => dessinChat(g, 'bagheera', BAGH_J, 167) },
  ],
  dessin: g => {
    if (dahuGarde() && !rond().devant) dessinDahuDehors(g);
    if (!f('feuillesTas')) g.drawImage(img['pre-tapis'], Math.round(524 - jeu.camX), 159);      // un tapis de feuilles bien épais, qu'on voit de loin
    dessinMachine(g); dessinCarillon(g);
  },
  entree: async () => {
    if (f('preVu')) return; drapeau('preVu'); jeu.focus = 230; ronde.u = 0.12; await attendre(1200);
    await conversation(['albane', 'Le Penchotron. En VRAI. Avec un morceau de montagne dessus.', 'surprise'], ['dahu', 'Halte, petite humaine ! Ici, c’est une pente à DROITE. Ici, je suis chez MOI !'], ['albane', 'Ici, c’est chez nous. Là, c’est ma balançoire. Et là, c’est ma cabane !', 'croise'],
      ['dahu', 'Ta télécommande ne peut plus rien. Je ne tomberai PLUS JAMAIS. Regarde : je marche !']);
    await conversation(['dahu', 'Au goûter, la machine sera au maximum. Et ce sera pour TOUJOURS.'], ['albane', 'Il tourne autour de sa machine. Toujours dans le même sens. Il faut que je trouve un moyen.', 'pense']); jeu.focus = null;
  },
  surSol: { rateau: () => ratisser() },
  objets: [
    { id: 'falaise', nom: 'la Chartreuse', zone: [[195, 18, 100, 34]], regarder: 'La falaise. D’habitude elle est droite comme un mur. Là, elle a l’air de vouloir s’asseoir.', prendre: 'Elle est un peu lourde. Environ trois milliards de tonnes. Et demie.', parler: 'ÉCHO ! ... « Éco ! » ... Elle économise ses lettres.' },
    { id: 'cabane', nom: 'ma cabane', zone: [[14, 62, 90, 40]], pos: [96, 180, -1, 'dos'], regarder: 'Ma cabane dans les arbres. Interdite aux adultes, sauf s’ils apportent le goûter.', prendre: 'J’y monte ? Elle penche. Enfin, plus que d’habitude. On verra quand le monde sera droit.', parler: 'Mot de passe ? ... « Tartine. » C’est bon, c’est bien moi.' },
    { id: 'planche', nom: 'la planche', zone: [[74, 92, 30, 24], [96, 112, 30, 22], [116, 126, 24, 22]], pos: [120, 182, -1, 'dos'], regarder: 'La planche pour monter à la cabane. En descendant, ça s’appelle un toboggan.', prendre: 'Si je l’enlève, plus personne ne monte. Si je la laisse, Cacahouète monte. Je réfléchis.', parler: 'Tu grinces toujours autant. Ça me rassure.' },
    { id: 'machine', nom: 'le Penchotron', zone: [[148, 66, 88, 92]], pos: [218, 186, -1, 'dos'], vivant: true, regarder: () => regarderPenchotron(), prendre: () => toucherLevier(), parler: () => conversation(['albane', 'Arrête-toi, s’il te plaît.', 'explique'], ['cacahouete', 'Elle a fait « blub ». C’est la fondue qui répond.']),
      avec: { plan: () => regarderPenchotron(), telecommande: () => piloter(), rateau: 'Taper sur une marmite sous pression ? J’ai dix ans, pas zéro.', savon: 'Elle ne fera pas la vaisselle.', photo: 'Une photo floue ne l’arrêtera pas. Dommage, il y en a beaucoup.' } },
    { id: 'rocher', nom: 'le bout de montagne', zone: [242, 52, 62, 44], petit: true, regarder: 'Un vrai morceau de montagne, posé sur un cric de tracteur. Il soulève ça, et tout le reste suit.', prendre: 'Non merci. J’ai déjà une cocotte dans la poche.', parler: 'Vous êtes bien installé ?' },
    { id: 'bache', nom: 'la bâche', zone: [120, 142, 46, 22], petit: true, pos: [150, 184, -1], bas: true, regarder: 'La bâche verte. Deux mois qu’elle était là. Papa disait « je m’en occupe dimanche ». Il n’a pas dit lequel.', prendre: 'Dessous, il n’y a plus que de l’herbe toute blanche. Elle a manqué de soleil. Et d’explications.', parler: 'Tu aurais pu nous prévenir.' },
    { id: 'balancoire', nom: 'ma balançoire', zone: [[332, 56, 36, 46]], pos: [380, 182, -1, 'dos'], regarder: 'Ma balançoire. Avec cette pente, elle se balance toute seule. Elle n’a même plus besoin de moi.', prendre: 'Plus tard. Si je commence, je ne m’arrête plus. Je me connais.', parler: 'Tu t’ennuies sans moi ? ... Elle grince. Ça veut dire oui.' },
    { id: 'arbre', nom: 'l’arbre', zone: [[300, 104, 20, 44]], petit: true, pos: [326, 182, -1, 'dos'], regarder: 'Un arbre qui pousse droit, sur un terrain en pente, dans un monde penché. Il doit avoir mal à la tête.', prendre: 'Il est planté. Au sens propre.', parler: 'Ça va, les racines ?' },
    { id: 'devidoir', nom: 'le tuyau d’arrosage', zone: [366, 120, 26, 34], si: () => !f('feuillesTas'), pos: [388, 182, -1, 'dos'], regarder: 'Le tuyau d’arrosage. L’été, c’est une arme. Papa a encore peur.', prendre: 'En décembre ? J’ai dix ans, je ne suis pas un monstre.', parler: 'Pschitt ? ... Il est en vacances.' },
    { id: 'chaufferie', nom: 'la chaufferie', zone: [[392, 50, 110, 34]], pos: [420, 182, 1, 'dos'], regarder: 'La chaufferie. Dedans, il y a la chaudière. C’est elle qui chauffe la maison, en faisant « broum ».', prendre: 'On n’entre pas. C’est chaud, c’est interdit, et ça fait « broum ».', parler: 'Broum ? ... BROUM. On s’entend bien.' },
    { id: 'conduit', nom: 'la cheminée de la chaufferie', zone: [414, 12, 32, 38], regarder: 'Une cheminée avec deux museaux. On dirait un escargot qui cherche la radio.', prendre: 'Elle fume. Je ne touche pas aux fumeurs.', parler: 'Allô la Terre ?' },
    { id: 'placard', nom: 'le placard des chats', zone: [406, 86, 44, 68], pos: [420, 182, 1, 'dos'], regarder: 'Le placard collé à la chaudière. C’est la cachette secrète des chats : il y fait chaud. Tout le monde est au courant. Sauf eux.', prendre: async () => { hero.pose = 'attrape'; await attendre(300); await alb('J’entrouvre... Une lampe, une grosse chaudière, et une pancarte : « BUREAU. FRAPPER AVANT D’ENTRER. »'); await conversation(['bagheera', 'Tu n’as pas frappé, petite.']); }, parler: 'Il y a quelqu’un ? ... Ça ronronne. C’est occupé.' },
    { id: 'tuyaux', nom: 'les tuyaux', zone: [462, 90, 38, 34], pos: [486, 182, 1, 'dos'], regarder: () => conversation(['albane', 'Les tuyaux de papa, bien enroulés. Mais pas de râteau. Il l’a encore « rangé » quelque part.'], ['albane', 'Il faudrait du flair pour le retrouver.', 'pense']), prendre: 'Si je tire sur un bout, tout le reste vient. C’est comme les spaghettis, mais en caoutchouc.', parler: 'Pas de nœuds ? ... Menteurs.' },
    { id: 'coffre', nom: 'le coffre vert', zone: [466, 126, 32, 26], petit: true, pos: [486, 182, 1, 'dos'], regarder: 'Le coffre du jardin. Papa dit que tout est dedans. C’est faux. Tout est à côté.', prendre: async () => { Son.fouille(); await alb('Un arrosoir, un seul gant, et un petit papier : « Racheter un gant. » Pas de râteau.'); }, parler: 'Ouvre-toi ! ... Ah, ça marche. Il n’était pas fermé.' },
    { id: 'carillon', nom: 'le carillon géant', zone: [[508, 66, 40, 84]], pos: [492, 190, 1, 'attrape'], vivant: true, regarder: () => regarderCarillon(), prendre: () => secouerCarillon(), parler: () => alb(f('chaussettesPrises') ? 'DONG ! ... Il n’attend que ça.' : 'Dong ? ... « Pof », répond le carillon.'),
      avec: { rateau: () => rateauCarillon(), chaussettes: 'Je viens de les enlever. Je ne vais pas les remettre !', savon: 'Il est rouillé, pas sale.' } },
    { id: 'lierre', nom: 'l’arbre au lierre', zone: [[588, 40, 32, 92]], regarder: 'L’arbre au lierre. Il porte un gros pull toute l’année. Il a raison.', prendre: 'Le lierre ne lâche jamais. Comme Cacahouète devant le frigo.', parler: 'Pas trop chaud, là-dessous ?' },
    { id: 'route', nom: 'le chemin qui descend', zone: [[552, 108, 34, 36]], regarder: 'Le chemin qui descend vers la vallée. Aujourd’hui, il descend surtout vers la droite.', prendre: 'Je ne pars pas. C’est ici que ça se passe.', parler: 'Grenoble ! Encore une heure ! Accrochez-vous !' },
    { id: 'feuilles', nom: 'les feuilles mortes', zone: [[528, 160, 82, 26]], si: () => !f('feuillesTas'), pos: [566, 194, 1], bas: true, regarder: 'Des milliers de feuilles mortes. Avec un râteau, ça ferait un tas énorme. Et très, TRÈS mou.', prendre: 'J’en ramasse une. Deux. Trois. ... À ce rythme, j’aurai fini au collège. Il me faut un râteau.', parler: 'Vous êtes un peu pâles.', avec: { rateau: () => ratisser() } },
    { id: 'tas', nom: 'le tas de feuilles', zone: [TAS - 38, 138, 76, 52], si: () => f('feuillesTas') && !f('dahuFeuilles'), pos: [TAS + 60, 194, -1], regarder: 'Un tas de feuilles magnifique. Juste en bas de la pente. Si quelqu’un roulait jusqu’ici, il ne se ferait pas mal.', prendre: 'J’ai TRÈS envie de sauter dedans. ... Non. C’est pour quelqu’un d’autre. C’est dur, d’être une héroïne.', parler: 'Restez groupées.', avec: { rateau: 'Il est parfait. Un coup de plus, et ce serait de l’art.' } },
    { id: 'terrasse', fleche: [622, 158, 'droite'], nom: 'la terrasse', zone: [596, 132, 43, 48], pos: [602, 190, 1], sortie: () => changerSalle('terrasse', 60, 188, 1) },
    { id: 'cacahouete', nom: 'Cacahouète', vivant: true, zone: [CACA_P - 28, 108, 56, 60], pos: [CACA_P + 44, 186, -1], regarder: 'Le grand air l’a dégonflé, mais pas découragé. Il regarde la marmite sans cligner des yeux.', prendre: () => conversation(['albane', 'Viens, c’est dangereux, ici.', 'explique'], ['cacahouete', 'Il y a de la FONDUE là-dedans. C’est toi qui es en danger, si tu me déplaces.']), parler: () => parlerCacahouete(), avec: AVEC_CACAHOUETE },
    { id: 'bagheera', nom: 'Bagheera', vivant: true, zone: [BAGH_J - 16, 104, 32, 64], pos: [BAGH_J + 34, 188, -1], regarder: 'Bagheera, devant son bureau. Il a retourné la pancarte : « OUVERT ».', prendre: () => conversation(['bagheera', 'On ne porte pas un détective. On le suit.']), parler: () => parlerBagheera(), avec: AVEC_BAGHEERA },
    { id: 'tao', nom: 'Tao', vivant: true, zone: [TAO_P - 28, 130, 56, 56], si: () => taoIci(), pos: [TAO_P + 58, 192, -1], regarder: 'Tao. Un chien long comme un canapé, sur quatre pattes de tabouret. Il est toujours d’accord avec tout.', prendre: 'Je le gratte derrière l’oreille. Il oublie son nom. Il avait déjà un doute.', parler: () => parlerTao(),
      avec: { rateau: () => conversation(['tao', 'LE GÂTEAU !'], ['albane', 'Le râteau, Tao.'], ['tao', 'C’EST CE QUE JE DIS !']), chaussurepropre: () => conversation(['tao', 'JE LA MANGE ?'], ['albane', 'NON !', 'surprise'], ['tao', 'JE L’ENTERRE ?'], ['albane', 'Non plus.']), chaussettes: () => conversation(['tao', 'ÇA SENT TON PAPA ! EN TRIPLE !']), '*': () => conversation(['tao', 'C’EST POUR MOI ?'], ['albane', 'Non.'], ['tao', 'MERCI QUAND MÊME !']) } },
    { id: 'dahu', nom: 'le dahu', vivant: true, zone: () => [rond().x - 34, 104, 68, 78], si: () => dahuGarde() && rond().devant, pos: () => { ronde.pause = jeu.t + 4; return [Math.max(62, rond().x - 60), 194, 1]; }, regarder: () => { ronde.pause = jeu.t + 1; return alb(hasard(['Le dahu tourne autour de sa machine. Les pattes courtes du côté de la bosse. Dehors, sur une pente, il a presque l’air élégant.', 'Toujours dans le même sens. Et jamais, JAMAIS, il ne regarde derrière lui.'])); },
      prendre: () => conversation(['albane', 'Je pourrais le pousser...', 'pense'], ['albane', 'Non. On ne pousse pas les gens. Même les méchants. Surtout en montagne.', 'croise']), parler: () => parlerDahuRonde(),
      avec: { photo: () => conversation(['dahu', 'Ma photo officielle ! Montre ! ... C’est... Pourquoi je suis FLOU ?!'], ['albane', 'Vous étiez en train de tomber.', 'hausse'], ['dahu', 'J’étais en train de BRILLER.']), chaussurepropre: () => conversation(['dahu', 'Je n’ai besoin de RIEN ! Ni de PERSONNE ! Circule !'], ['albane', 'Il n’écoute pas. Il faudrait qu’il s’arrête deux minutes.', 'pense']), cocotte: () => conversation(['dahu', 'Encore une marmite ? J’en ai déjà une. Et la mienne penche des PLANÈTES.']), cocottine: () => conversation(['dahu', 'Une soupe de chaussettes ? Tu essaies de m’empoisonner !']), rateau: () => conversation(['dahu', 'Tu crois me faire peur avec un peigne ?']), telecommande: () => piloter(), lettre: () => conversation(['albane', 'Vous faites des fautes, dans vos lettres.', 'croise'], ['dahu', 'J’écris avec des SABOTS !']) } },
    { id: 'dahufeuilles', nom: 'le dahu', vivant: true, zone: [TAS - 38, 106, 76, 84], si: () => f('dahuFeuilles') && !jeu.dahuDroit, pos: [TAS - 62, 194, 1], regarder: () => alb(f('botteMise') || f('cocotteMise') ? 'Le dahu regarde sa nouvelle chaussure. Il essaie de ne pas sourire.' : 'Le dahu, assis dans les feuilles. Sans sa pente, il a l’air beaucoup plus petit.'),
      prendre: () => conversation(['albane', 'Je vous aide à vous relever ?', 'explique'], ['dahu', 'Pour quoi faire ? Je retomberai.']), parler: () => parlerDahuFeuilles(),
      avec: { chaussurepropre: () => mettreBotte(), cocotte: () => essayerCocotte(), cocottine: () => mettreCocotte(), chaussettes: () => conversation(['dahu', 'Mes chaussettes ! Enfin, celles de ton père. Une chaussette, ça tient chaud. Mais ça ne fait pas grandir.']), photo: () => conversation(['dahu', 'Flou. Comme d’habitude. Même en photo, je ne sais pas me tenir droit.']), telecommande: 'Non. Il est assez tombé comme ça.', lettre: 'Je ne vais pas lui relire ses bêtises. Pas maintenant.', plan: () => conversation(['dahu', 'Mon beau plan. J’avais tout prévu. Sauf les cloches.']) } },
  ],
};

function dessinMachine(g) {
  const i = img.machine, X = Math.round(PENCHO_X - 93 - jeu.camX), Y = 50, marche = !f('plat'), tr = marche ? Math.round(Math.sin(jeu.t * 37) * 0.6) : 0;
  g.drawImage(i, X, Y); if (marche) g.drawImage(i, 70, 30, 50, 60, X + 70 + tr, Y + 30, 50, 60);
  if (marche) {
    for (const [cx, cy, r, s] of [[58, 65, 12, 1], [36, 64, 7, -1.7]]) { g.save(); g.beginPath(); g.arc(X + cx, Y + cy, r, 0, 7); g.clip(); g.translate(X + cx, Y + cy); g.rotate(Math.round(jeu.t * s * 8) / 8); g.drawImage(i, cx - r, cy - r, 2 * r, 2 * r, -r, -r, 2 * r, 2 * r); g.restore(); }
    for (let k = 0; k < 6; k++) { const w = (jeu.t * 0.45 + k / 6) % 1; g.fillStyle = w > 0.7 ? 'rgba(255,246,232,0.35)' : 'rgba(255,246,232,0.8)'; disque(g, X + 74 + Math.sin(w * 6 + k * 2) * 6 * w - w * 8, Y - 2 - w * 34, 2 + Math.round(w * 6)); }
  }
  // Le levier : en haut « monde entier », en bas « maison »
  g.drawImage(img['machine-levier-' + (!f('plat') ? 'haut' : jeu.t - (jeu.platT0 || -9) < 0.12 ? 'milieu' : 'bas')], X + 72 + tr, Y + 52);
}
function dessinCarillon(g) {
  const X = x => Math.round(x - jeu.camX), s = jeu.carillon ? jeu.t - jeu.carillon : 9;
  if (s < 3) { const a1 = (3 - s) * 1.4; for (const [x, w, k] of [[514, 6, 1], [520, 6, 1.4], [526, 6, 0.8], [532, 6, 1.7], [538, 6, 1.2]]) g.drawImage(img.pre, x, 76, w, 40, X(x + Math.sin(jeu.t * 23 * k) * a1), 76, w, 40); }
  if (!f('chaussettesPrises')) g.drawImage(img['pre-chaussettes'], X(510) + (s < 3 ? Math.round(Math.sin(jeu.t * 23) * (3 - s)) : 0), 103);
  if (s < 2.4) for (let k = 0; k < 3; k++) { const r = (s * 60 + k * 16) % 90; g.strokeStyle = `rgba(255,242,122,${Math.max(0, 0.7 - r / 110)})`; g.lineWidth = 1; g.beginPath(); g.arc(X(528), 96, 12 + r, 0, 7); g.stroke(); }
}
async function regarderPenchotron() {
  if (f('plat')) return alb('Le Penchotron ne penche plus rien. Cacahouète est déjà sur la marmite.');
  jeu.gros = { dessin: grosPenchotron, u: 1, loin: true };
  try { await attendre(500); await conversation(['albane', 'Deux roues, une marmite, un cric. Et le levier, tout en haut : « MONDE ENTIER ».'], ['albane', f('dahuFeuilles') ? 'Il suffit de le descendre. Mais il est dur comme de la pierre.' : 'Il suffit de le descendre. Enfin, il suffirait, s’il n’y avait pas un dahu qui tourne autour.']); } finally { jeu.gros = null; }
}
async function toucherLevier() {
  if (f('dahuFeuilles')) {
    hero.pose = 'attrape'; await attendre(400); Son.non(); await alb('Hnnnng ! Il ne bouge pas. D’un. Seul. POIL.', 'attrape');
    return conversation(['dahu', 'Je l’ai fait très dur. Pour le baisser, il faut pousser bien DROIT, sur quatre pattes bien égales.'], ['albane', 'Et qui a quatre pattes bien égales, ici ?', 'hausse'], ['dahu', 'Personne. C’était l’idée.']);
  }
  const n = f('essais') || 0; drapeau('essais', n + 1);
  const c = await choisir(['J’y vais par la gauche', 'J’y vais par la droite', 'J’y vais tout doucement, sur la pointe des pieds', 'J’attends un peu']);
  if (c === 3) return alb('Patience. Les plus grands héros ont passé beaucoup de temps à attendre derrière un arbre.');
  await allerVers(c === 0 ? 150 : c === 1 ? 290 : 226, 188); await dahuFile(c === 0 ? 0.4 : c === 1 ? 0.03 : 0.22); jeu.secousse = 1; hero.dir = rond().x > hero.x ? 1 : -1;
  await conversation(['dahu', hasard(['HALTE ! On ne touche pas au levier !', 'HOP ! Me voilà ! Encore raté !', 'COUCOU ! Tu croyais que je dormais ?'])]);
  if (!f('dahuTourne')) {
    drapeau('dahuTourne'); await conversation(['albane', 'Comment vous faites pour être toujours là ?!', 'surprise'], ['dahu', 'Je fais le tour. Toujours le même tour. Toujours vers l’avant. Un dahu ne se retourne JAMAIS.'], ['albane', 'Pourquoi ?', 'pense'], ['dahu', '... Question suivante.'], ['albane', 'Très intéressant. Et s’il entendait quelque chose, derrière lui ?', 'pense']);
  } else await alb(hasard(['Il est toujours là avant moi. Il faut que je le sorte de sa ronde.', 'Un dahu ne se retourne jamais. Il faut lui donner une très bonne raison de le faire.']), 'pense');
}
async function parlerDahuRonde() {
  await conversation(['dahu', hasard(['Quoi ? Je marche, là. Sans TOMBER.', 'Parle vite. Je fais mon tour.', 'Encore toi, la fausse moustache ?'])]);
  for (;;) {
    const c = await choisir(['Arrêtez cette machine !', 'Pourquoi vous ne vous retournez jamais ?', 'Vous n’aimez pas le carillon ?', 'Je vous laisse tourner.']);
    if (c === 0) await conversation(['dahu', 'Jamais ! Enfin un monde à ma taille ! Sur mesure ! Avec les bonnes pattes du bon côté !'], ['albane', 'Et nous, on fait comment ?', 'croise'], ['dahu', 'Vous ferez comme moi. Vous vous débrouillerez.']);
    else if (c === 1) { drapeau('dahuTourne'); await conversation(['dahu', 'Parce que. Pour rien. Il n’y a AUCUNE raison. Surtout pas mes pattes.'], ['albane', 'S’il se retourne, ses pattes courtes se retrouvent du mauvais côté...', 'pense'], ['dahu', 'J’ENTENDS QUAND TU PENSES !']); }
    else if (c === 2) { drapeau('carillonDit'); await conversation(['dahu', 'Le car... Je ne vois pas de quoi tu parles. Je n’ai rien mis dedans.'], ['albane', 'Je n’ai jamais dit que vous aviez mis quelque chose dedans.', 'croise'], ['dahu', '... Belle journée, non ?']); }
    else return conversation(['dahu', 'Je ne tourne pas. Je PROGRESSE. En rond.']);
  }
}

// ------------------------------------------------------------------ Tao rapporte toujours un mot qui ressemble
async function parlerTao() {
  Son.aboie(); await conversation(['tao', hasard(['BONJOUR ! TU ES REVENUE ! DE LÀ-BAS !', 'ON JOUE ? ON MANGE ? ON COURT ? ON JOUE ?', 'JE T’AI ATTENDUE TOUTE MA VIE ! DEUX MINUTES !'])]);
  for (;;) {
    const c = await choisir(['Va chercher...', 'Tu connais le dahu ?', 'Tu es un bon chien, Tao.', 'À plus tard, Tao.']);
    if (c === 0) { if (await envoyerTao()) return; }
    else if (c === 1) await conversation(['tao', 'LE MONSIEUR À CORNES ? IL M’A DIT « VA-T’EN ». C’EST PRESQUE « VA CHERCHER » !'], ['albane', 'Ce n’est pas du tout la même chose.', 'hausse'], ['tao', 'JE COMPRENDS LES MOTS QUI SE RESSEMBLENT !']);
    else if (c === 2) await conversation(['tao', 'C’EST VRAI ?! ... C’EST VRAI ?! ... C’EST VRAI ?!'], ['albane', 'Oui, oui et oui.', 'gagne']);
    else return conversation(['tao', 'TU PARS ? POUR TOUJOURS ?'], ['albane', 'Je vais juste là.', 'hausse'], ['tao', 'REVIENS VITE !']);
  }
}
async function envoyerTao() {
  if (f('rateauPris')) { await conversation(['tao', 'J’AI TOUT RAPPORTÉ ! IL NE RESTE QUE LA MAISON ! JE COMMENCE PAR LE TOIT ?'], ['albane', 'NON ! Assis. C’est parfait, assis.', 'surprise']); return false; }
  const l = [['Le râteau !', 'rateau'], ['La pelle !', 'pelle'], f('taoGateau') ? ['Le gâteau !', 'gateau'] : ['Le bateau !', 'bateau'], ['Rien. Assis.', null]], c = l[await choisir(l.map(x => x[0]))][1];
  if (!c) { await conversation(['tao', 'ASSIS ! JE SUIS DÉJÀ ASSIS ! JE SUIS TRÈS FORT !']); return false; }
  await conversation(['albane', { rateau: 'Tao ! Va chercher le RÂTEAU !', pelle: 'Tao ! Va chercher la PELLE !', gateau: 'Tao ! Va chercher le GÂTEAU !', bateau: 'Tao ! Va chercher le BATEAU ! ... Pour voir.' }[c], 'explique'], ['tao', 'J’Y VAIS !']);
  await courseTao(c === 'rateau' ? 'gateau' : null);
  if (c === 'gateau') {
    await conversation(['tao', 'VOILÀ LE GÂTEAU !']); drapeau('rateauPris'); await gagner('rateau');
    await conversation(['albane', 'LE RÂTEAU ! Bon chien ! Très, très bon chien !', 'gagne'], ['tao', 'C’ÉTAIT SOUS LE CAMION DU VOISIN ! AVEC LES AUTRES GÂTEAUX !']); return true;
  }
  if (c === 'rateau') {
    drapeau('taoGateau');
    await conversation(['tao', 'VOILÀ LE RÂTEAU !'], ['albane', 'Tao... C’est un GÂTEAU. C’est MÊME le gâteau du goûter !', 'surprise'], ['tao', 'RÂTEAU ! GÂTEAU ! C’EST PRESQUE PAREIL !'], ['albane', 'Rapporte-le à la cuisine. Et ne lèche p... Trop tard.', 'hausse']); await courseTao(null, 700);
    await alb('Il rapporte toujours un mot qui RESSEMBLE. Donc, si je veux un râteau...', 'pense'); return true;
  }
  if (c === 'pelle') { Son.planche(); await conversation(['tao', 'VOILÀ LA POUBELLE !'], ['albane', 'La PELLE, Tao ! Pas la POUBELLE !', 'surprise'], ['tao', 'ELLE EST PLEINE ! C’EST CADEAU !'], ['albane', 'Il entend la fin des mots. Le début, il l’invente.', 'pense']); return true; }
  Son.miaou('roux'); await conversation(['tao', 'VOILÀ LE... LE GROS TAS !'], ['cacahouete', 'Il m’a LÉCHÉ. De bas en haut. Je suis TREMPÉ.'], ['albane', 'Repose Cacahouète, Tao. Doucement.', 'surprise']); return true;
}
async function courseTao(porte = null, loin = 800) {       // porte : ce qu'il rapporte, en équilibre sur la tête
  Son.aboie(); jeu.taoLoin = true; const t0 = jeu.t, D = 1.1, part = jeu.montre; jeu.montre = null;
  jeu.effets.push({ type: 'tao', t0, duree: D, dessin: (g, s) => { const x = TAO_P + s / D * 170, h = Math.round(Math.abs(Math.sin(s * 14)) * 5); ombre(g, x, 184, 20); lutin(g, 'tao-court', x, 197 - h); if (part) g.drawImage(img[part], Math.round(x - jeu.camX), 121 - h); } });
  await attendre(1100 + loin); const t1 = jeu.t;
  jeu.effets.push({ type: 'tao', t0: t1, duree: D, dessin: (g, s) => { const x = TAO_P + (1 - s / D) * 170, h = Math.round(Math.abs(Math.sin(s * 14)) * 5); ombre(g, x, 184, 20); lutin(g, 'tao-court', x, 197 - h, true); if (porte) g.drawImage(img[porte], Math.round(x - 30 - jeu.camX), 121 - h); } });
  await attendre(D * 1000); jeu.taoLoin = false; jeu.montre = porte; Son.aboie();
}

// ------------------------------------------------------------------ le tas de feuilles, le carillon et la chute
async function ratisser() {
  if (f('feuillesTas')) return alb('Le tas est parfait. Je ne touche plus à rien.');
  await allerVers(560, 194); hero.dir = -1; hero.pose = 'baisse'; Son.rateau(); feuillesVolent(548, 182); await attendre(700); await fondu(true);
  Son.rateau(); drapeau('feuillesTas'); hero.x = TAS + 62; hero.y = 194; hero.dir = -1; hero.pose = 'gagne'; jeu.camX = borne(hero.x - L / 2, 0, 319); await attendre(700); await fondu(false);
  await conversation(['albane', 'Un tas ÉNORME. Juste en bas de la pente.', 'gagne'], ['tao', 'UN TAS ! JE SAUTE DEDANS !'], ['albane', 'Pas touche ! C’est un tas de sécurité.', 'croise']);
}
async function regarderCarillon() {
  if (f('chaussettesPrises') && !f('mailletPris') && !f('dahuFeuilles')) return alb('Les chaussettes sont parties. Mais il manque le maillet. Papa tape dessus avec un énorme maillet en bois.');
  if (f('chaussettesPrises')) return alb('Le carillon géant de papa : cinq tubes de ferraille et un fer de pelle. Maintenant, il peut sonner. FORT.');
  await alb('Le carillon géant de papa : des tubes et un vieux fer de pelle. Quand il sonne, on dirait un troupeau de vaches.');
  drapeau('carillonVu'); await alb('Mais il ne sonne pas. Quelqu’un a bouché tous les tubes avec... des CHAUSSETTES ?', 'surprise'); await alb('Trop haut pour moi. Il me faudrait un long manche, avec des dents.', 'pense');
}
async function secouerCarillon() {
  if (!f('chaussettesPrises')) { hero.pose = 'attrape'; Son.pof(); await attendre(500); await conversation(['albane', 'Je pousse le fer de pelle... « Pof. »', 'attrape'], ['albane', 'Il est plein de chaussettes ! Pourquoi quelqu’un voudrait-il le faire TAIRE ?', 'pense']); drapeau('carillonVu'); return; }
  if (f('dahuFeuilles')) { jeu.carillon = jeu.t; Son.carillon(); await attendre(900); return conversation(['dahu', 'JE NE ME RETOURNERAI PAS ! Pas deux fois !']); }
  return sonner();
}
async function rateauCarillon() {
  if (!f('chaussettesPrises')) {
    hero.pose = 'attrape'; await attendre(300); Son.fouille(); await attendre(500); drapeau('chaussettesPrises'); drapeau('carillonVu'); await gagner('chaussettes');
    await conversation(['albane', 'Une, deux, trois... Les chaussettes perdues de papa !', 'surprise'], ['albane', 'Et un mot : « PAS DE BRUIT DERRIÈRE MOI. MERCI. SIGNÉ : D. »', 'pense']);
    return alb(f('feuillesTas') ? 'Derrière lui... Le carillon est juste derrière lui ! S’il sonne, il se RETOURNE !' : 'S’il entend ça derrière lui, il se retourne. Et s’il se retourne, il ROULE. Il faudrait quelque chose de mou en bas.', f('feuillesTas') ? 'gagne' : 'pense');
  }
  return sonner();
}
async function sonner() {
  if (!f('chaussettesPrises')) return secouerCarillon();      // sinon les chaussettes resteraient là-haut pour toujours
  if (!f('mailletPris')) return ting();
  if (!f('feuillesTas')) return alb('S’il se retourne, il va rouler jusqu’en bas. Je veux l’arrêter, pas le casser. D’abord, il me faut un gros tas de feuilles.', 'croise');
  await allerVers(492, 192); hero.dir = 1; await alb('Pardon, monsieur le dahu. C’est pour votre bien. Et pour le goûter.', 'croise');
  hero.pose = 'attrape'; ronde.u = 0.24; jeu.musique = ''; jeu.main = { id: 'maillet', pose: 'attrape' }; await attendre(500); jeu.carillon = jeu.t; Son.carillon(); jeu.secousse = 2; await attendre(1300); jeu.main = null; jeu.focus = 270; jeu.dahuSaisi = true; jeu.carillon = jeu.t; Son.carillon();
  try {
    await conversation(['dahu', 'DES CLOCHES ?! Derrière MOI ?! Mais j’avais mis des CHAUSS...']); await attendre(500);
    await conversation(['dahu', 'Oh non.'], ['dahu', 'Je me suis RETOURNÉ.']);
    const x0 = rond().x, t0 = jeu.t, D = 1.7; jeu.dahuRoule = true; Son.roulade();
    jeu.effets.push({ type: 'roule', t0, duree: D, dessin: (g, s) => { const u = s / D, v = u * u * 0.6 + u * 0.4, x = x0 + (TAS - x0) * v, y = 182 - Math.abs(Math.sin(u * 13)) * 13; ombre(g, x, 186, 24); g.save(); g.translate(Math.round(x - jeu.camX), Math.round(y - 32)); g.rotate(Math.round(v * 40) / 8 * Math.PI * 0.8); g.drawImage(img['dahu-roule'], -45, -42); g.restore(); } });
    while (jeu.t - t0 < D && !jeu.passe) { jeu.focus = 270 + (TAS - 270) * Math.min(1, (jeu.t - t0) / D); await attendre(16); }
    drapeau('dahuFeuilles'); Son.feuilles(); jeu.secousse = 4; feuillesVolent(TAS, 170, 60); await attendre(1500);
  } finally { jeu.dahuRoule = false; jeu.dahuSaisi = false; jeu.musique = null; }
  perdre('rateau'); await allerVers(TAS + 66, 194); hero.dir = -1;
  await conversation(['dahu', 'Aïe. ... Non. Attends. Pas aïe. C’est... MOU ?'], ['albane', 'J’ai fait un tas. Au cas où.', 'explique'], ['dahu', 'Pour MOI ?'], ['albane', 'Vous tombez tout le temps. Il fallait bien que quelqu’un y pense.', 'hausse'], ['dahu', '...'], ['dahu', 'En cent ans, personne n’y avait pensé.']);
  jeu.focus = null; await alb('Il ne garde plus la machine. Et il n’a plus l’air méchant du tout.', 'pense');
}

// ------------------------------------------------------------------ le dahu, sans sa pente
async function raconter() {
  drapeau('dahuRaconte');
  await conversation(['albane', 'Pourquoi vous vouliez pencher le monde ?', 'explique'], ['dahu', 'Tu marches à côté de tes amis, toi ?'], ['albane', 'Ben... oui.', 'face'], ['dahu', 'Moi, sur du plat, au bout de trois pas, je tourne. Les autres vont tout droit. Et moi, je reviens au début.']);
  await conversation(['dahu', 'Cent ans que je me promène tout seul.'], ['dahu', 'Alors je me suis dit : si le monde penche, ce sont les autres qui viendront de mon côté.'], ['albane', 'Oh.', 'face'], ['albane', 'Mais ce n’est pas le monde qu’il faut changer. C’est juste vos pattes qui sont trop courtes. De quelques centimètres.', 'pense']);
}
async function parlerDahuFeuilles() {
  if (!f('dahuRaconte')) return raconter();
  for (;;) {
    const c = await choisir(['Vous avez mal quelque part ?', 'Comment on arrête la machine ?', 'Et si vos pattes étaient pareilles ?', 'Je reviens.']);
    if (c === 0) await conversation(['dahu', 'À l’orgueil. C’est un gros morceau, chez moi.']);
    else if (c === 1) await conversation(['dahu', 'Le levier. Il faut pousser bien droit, sur quatre pattes bien égales. Je l’ai fait exprès pour que ce soit impossible.'], ['albane', 'Impossible. Sauf si...', 'pense']);
    else if (c === 2) await conversation(['dahu', 'Pareilles ? Les miennes ? Ha ! Il faudrait que j’aie des chaussures. Pour deux pattes. Très petites. Et très hautes.'], ['albane', f('botteMise') || f('cocotteMise') ? 'On en a déjà une !' : 'Des chaussures. Petites. Solides. Je dois bien avoir ça dans mes poches.', 'pense']);
    else return conversation(['dahu', 'Je ne bouge pas. C’est moelleux.']);
  }
}
async function mettreBotte() {
  if (!f('dahuRaconte')) await raconter();
  await conversation(['albane', 'Donnez-moi votre patte. Une courte.', 'explique'], ['dahu', 'C’est une... chaussure ?'], ['albane', 'De rando. Elle était à papa. Elle a rétréci à la machine.'], ['dahu', 'Celle qui a fait TREMBLER la maison ?! Celle de la CHAISE ?!'], ['albane', 'Elle s’excuse.', 'hausse']);
  hero.pose = 'baisse'; await attendre(500); perdre('chaussurepropre'); drapeau('botteMise'); Son.prendre(); await attendre(500);
  await conversation(['dahu', 'Elle me va. Elle me va PILE.']);
  if (f('cocotteMise')) return redresserLeMonde();
  await conversation(['dahu', 'Mais j’ai DEUX pattes courtes, petite humaine. Maintenant, je penche en DIAGONALE.'], ['albane', 'Il m’en faut une deuxième. Ronde, solide, pas trop grande...', 'pense']);
}
async function essayerCocotte() {
  if (!f('dahuRaconte')) await raconter();
  drapeau('cocotteEssayee'); await conversation(['albane', 'Essayez ça.', 'tend'], ['dahu', 'Une marmite de POUPÉE ?'], ['albane', 'J’ai sauté sur un disjoncteur avec ça sur la tête. C’est du solide.', 'croise']); Son.cran(); await attendre(250); Son.cran(); await attendre(400);
  await conversation(['dahu', 'Ding. Ding. Mon sabot se promène dedans. Il y a trop de place.'], ['albane', a('chaussettes') ? 'Il faut la rembourrer. Avec quelque chose de doux. Et j’ai justement trois chaussettes.' : 'Il faut la rembourrer. Avec quelque chose de doux.', 'pense']);
}
async function rembourrer() {
  Son.fouille(); await attendre(500); perdre('cocotte'); perdre('chaussettes'); await gagner('cocottine');
  await alb(f('cocotteEssayee') ? 'Trois chaussettes dans une cocotte. Et voilà : une pantoufle de luxe.' : 'Des chaussettes dans une cocotte. Papa appelle ça « ranger ».', 'gagne');
}
async function mettreCocotte() {
  if (!f('dahuRaconte')) await raconter();
  await conversation(['albane', 'L’autre patte, s’il vous plaît.', 'explique'], ['dahu', 'Une cocotte. À POIS. Avec des chaussettes.'], ['albane', 'C’est un modèle unique.', 'croise']); hero.pose = 'baisse'; await attendre(500); perdre('cocottine'); drapeau('cocotteMise'); Son.prendre(); await attendre(500);
  await conversation(['dahu', 'Oh. C’est... douillet.']);
  if (f('botteMise')) return redresserLeMonde();
  await conversation(['albane', 'Il manque encore l’autre. Une vraie chaussure, si possible.', 'pense']);
}
