'use strict';
// Décor 4 : la salle de bain. Deuxième morceau de la télécommande : « Un dans l'eau ».
// Le code du robinet est écrit au sabot sur le miroir : il faut de la buée pour le lire. Mais la bouche
// d'aération avale la vapeur. On la bouche en lui lançant la serviette verte du radiateur, bien mouillée.

const savonLa = () => !f('fini3') || !f('taoLibre') && !a('savon');      // il ne sert qu'à l'acte 4
const servietteLa = () => !f('servietteTiree') && !f('vmcBouchee');
OBJETS.savon = { nom: 'le savon', texte: 'Du savon liquide. Ça lave, ça mousse, et surtout ça GLISSE.', partout: 'Je ne vais pas savonner toute la maison. Elle glisse déjà bien assez comme ça.',
  avec: { biscuit: 'Un biscuit au savon. Même Cacahouète dirait non. ... Enfin, je crois.' } };
OBJETS.serviette = { nom: 'la serviette verte', texte: 'La serviette verte. Sèche, molle et légère. Comme une crêpe, en moins bon.', partout: 'Je pourrais l’essuyer. Mais papa croirait que je suis malade.' };
OBJETS.serviettemouillee = { nom: 'la serviette mouillée', texte: 'La serviette verte, trempée, roulée en boule. Lourde, et très, très collante.', partout: 'Non ! Ça ferait SPLOTCH, et après il faudrait tout essuyer. Avec quoi ? Avec elle ?' };
OBJETS.antenne = { nom: 'l’antenne à cornes', texte: 'Le deuxième morceau de la télécommande. Une antenne en forme de cornes. Une courte, une longue. Il fait vraiment TOUT comme ça.',
  avec: { rouage: 'Le rouage et l’antenne vont ensemble, c’est sûr. Mais il manque la boîte pour les tenir.', plan: 'Sur le plan, les cornes sont tout en haut. Avec écrit : « pour capter la montagne ».', lettre: '« Un dans l’eau. » Trouvé ! Et j’ai les manches trempées.' } };

Object.assign(AVEC_BAGHEERA, {
  savon: () => conversation(['bagheera', 'Je me lave à la langue. C’est plus long, mais je contrôle la situation.']),
  serviette: () => conversation(['bagheera', 'Je ne m’essuie pas. Je sèche avec dignité.']),
  serviettemouillee: () => conversation(['bagheera', 'Pose ça. Doucement. Personne n’a besoin d’être mouillé aujourd’hui.']),
  antenne: () => conversation(['bagheera', 'Des cornes. Une courte, une longue. Le portrait du suspect se précise.']),
});
Object.assign(AVEC_CACAHOUETE, {
  savon: () => conversation(['cacahouete', 'J’en ai déjà bu. C’est comme du sirop, mais avec des conséquences.'], ['albane', 'C’est pour ça que tu fais des bulles ?'], ['cacahouete', 'Bulle.']),
  serviette: () => conversation(['cacahouete', 'C’est une couverture ?'], ['albane', 'Une serviette.'], ['cacahouete', 'Donc une couverture qui travaille.']),
  serviettemouillee: () => conversation(['cacahouete', 'De l’EAU ! Elle a un tissu plein d’EAU !'], ['albane', 'Ce n’est pas pour toi.'], ['cacahouete', 'C’est ce que papa dit avant CHAQUE bain.']),
  antenne: () => conversation(['cacahouete', 'On dirait deux croissants.'], ['albane', 'Ce sont des cornes.'], ['cacahouete', 'Tu m’as donné faim, puis tu m’as déçu. En deux phrases.']),
});
PERSOS.dahu = { couleur: '#ff9a7a', voix: 105, cri: t => Son.dahu(/JAMAIS|ha ha|hé hé|MONDE|TOUJOURS|génie|gagn|chez MOI/i.test(t)), tete: () => [186, 74] };

const CODE_ROBINET = [0, 1, 1, 0];          // chaud, froid, froid, chaud : « C F F C »
const SABOT = ['..#...#..', '.##...##.', '###...###', '###...###', '####.####', '.###.###.', '..#...#..'];
function sabot(g, x, y, k, c) { g.fillStyle = c; SABOT.forEach((l, j) => [...l].forEach((p, i) => { if (p === '#') g.fillRect(x + i * k, y + j * k, k, k); })); }
function goutte(g, x, y, c) { g.fillStyle = '#12091c'; g.fillRect(x - 1, y + 1, 9, 7); g.fillRect(x + 1, y - 2, 5, 11); g.fillStyle = c; g.fillRect(x, y + 2, 7, 5); g.fillRect(x + 2, y - 1, 3, 9); g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 3, 1, 2); }
// Volutes de vapeur : des paquets de boules au bord tramé, comme dans les vieux jeux, dessinés une fois pour toutes.
const VOLUTES = [];
function volute(n) {
  if (VOLUTES[n]) return VOLUTES[n];
  const w = [14, 30, 64][n], h = [12, 20, 34][n], c = toile(w, h), g = c.getContext('2d'), boules = Array.from({ length: 5 + n * 2 }, (_, i) => [w * (0.24 + 0.52 * ((i * 0.618) % 1)), h * (0.42 + 0.2 * Math.sin(i * 2.1)), h * (0.26 + 0.12 * Math.sin(i * 3.7 + n))]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.min(...boules.map(([a1, b, k]) => Math.hypot((x - a1) * 0.8, y - b) / k));
    if (d < 0.75 || d < 1 && (x + y) % 2 || d < 1.25 && x % 2 && y % 2) { g.fillStyle = y < h * 0.45 ? '#ffffff' : '#e9eef2'; g.fillRect(x, y, 1, 1); }
  }
  return VOLUTES[n] = c;
}
function nuage(g, x, y, n, o) { const c = volute(n); g.globalAlpha = borne(o, 0, 1); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); g.globalAlpha = 1; }

SALLES.bain = {
  image: 'bain', musique: 'bain', ambiance: 'bain', largeur: 320, solX: [24, 298],
  sol: x => [x < 44 ? 186 : x > 272 ? 188 : 179, 208],
  dessin: g => {
    // Rita, derrière le verre dépoli : elle monte, elle regarde, elle redescend.
    const r = jeu.t - (jeu.ritaT0 || -99); if (r < 5) {
      const h = Math.round(44 * borne(Math.min(r / 0.7, (5 - r) / 0.5), 0, 1)), i = img['rita-fenetre'];
      g.save(); g.beginPath(); g.rect(115, 58, 28, 46); g.clip(); g.drawImage(i, 115, 104 - h);
      if (!clin(1)) { g.fillStyle = '#f6f27a'; g.fillRect(123, 117 - h, 4, 2); g.fillRect(131, 117 - h, 4, 2); g.fillStyle = '#2a2140'; g.fillRect(125, 117 - h, 1, 2); g.fillRect(132, 117 - h, 1, 2); }
      g.restore();
    }
    g.fillStyle = '#e0407f'; g.fillRect(191, 72, 4, 1); g.fillRect(192, 71, 1, 1); g.fillRect(194, 71, 1, 1);      // la crête du canard
    if (savonLa()) g.drawImage(img['savon-lavabo'], 222, 97);
    if (!servietteLa()) g.drawImage(img['bain-radiateur'], 13, 37);
    if (f('buee')) {
      g.fillStyle = '#d5dfdc'; g.fillRect(224, 55, 36, 43); nuage(g, 237, 61, 1, 0.7); nuage(g, 246, 91, 1, 0.7);
      texteNu(g, 'C F F C', 242, 72, '#2c6570', 1); sabot(g, 238, 82, 1, '#2c6570');
    }
    if (f('vmcBouchee')) g.drawImage(img['serviette-mur'], 178, 21);
  },
  dessus: g => {
    if (f('buee')) for (let i = 0; i < 10; i++) nuage(g, (i * 43 + jeu.t * (3 + i % 3)) % 390 - 35, 14 + (i * 29) % 60 + Math.sin(jeu.t * 0.5 + i) * 4, 2, 0.28);
    if (jeu.gouttes) for (let i = 0; i < 4; i++) { const c = jeu.gouttes[i]; goutte(g, 176 + i * 12, 104, c === undefined ? '#6d5f86' : c ? '#4aa3ff' : '#ff4a3d'); }
  },
  entree: async () => {
    etat.piste = 'bain'; if (f('bainVu')) return; drapeau('bainVu');
    await alb('Enfin ! J’y suis entrée tout entière. Pas juste le bras.');
    await alb('« Un dans l’eau. » S’il y a un endroit où chercher, c’est ici.', 'pense');
  },
  objets: [
    { id: 'serviette-rose', nom: 'la serviette rose', zone: [5, 34, 33, 138], pos: [34, 190, -1], regarder: () => alb(servietteLa() ? 'La rose à pois, c’est pour moi. La verte, au-dessus, c’est pour les mains. Papa s’essuie avec ce qui reste.' : 'Il reste la rose à pois. C’est la mienne. Elle ne fera pas d’héroïsme.'),
      prendre: 'Pas la rose à pois. J’ai besoin de rester propre ET élégante.', parler: 'Toi, tu ne bouges pas. Tu es la seule qui me comprend, après le bain.' },
    { id: 'serviettes', nom: 'la serviette verte', zone: [17, 37, 22, 55], petit: true, si: servietteLa, pos: [34, 190, -1], regarder: 'La verte, c’est pour les mains. Elle sèche là depuis toujours. Elle est molle, elle est légère, elle est libre.',
      prendre: async () => { Son.rideau(); drapeau('servietteTiree'); await gagner('serviette'); await alb(f('vmcVue') ? 'La verte. Toute sa vie, elle a essuyé des mains. Aujourd’hui, elle part en mission.' : 'La verte. Une exploratrice a toujours une serviette. Je l’ai lu quelque part.', 'gagne'); }, parler: 'Vous séchez quoi, au juste ? ... Les cours, peut-être.' },
    { id: 'etagere', nom: 'l’étagère', zone: [40, 27, 36, 140], pos: [58, 188, 1, 'dos'], regarder: 'Des serviettes pliées, des petits flacons, et tout en haut, des casseroles. Personne n’a jamais su pourquoi.', prendre: async () => { Son.fouille(); await alb('Je tire une serviette du milieu... Non. C’est une tour. Si j’en enlève une, tout tombe.'); }, parler: 'Bonjour les petits flacons. Vous sentez tous très fort.' },
    { id: 'panier', nom: 'le panier à linge', zone: [71, 121, 31, 48], pos: [90, 188, 1], vivant: true, regarder: 'Le panier à linge. Il déborde. Une manche essaie de s’évader.', prendre: async () => { Son.fouille(); await attendre(400); await conversation(['albane', 'Une chaussette. Une autre chaussette. Encore une. Aucune ne va avec une autre.'], ['albane', 'C’est peut-être le dahu. Il lui en faut deux petites et deux grandes.', 'pense']); }, parler: 'Courage, la manche. Moi aussi, j’essaie de sortir d’ici.' },
    { id: 'fenetre', nom: 'la fenêtre', zone: [98, 40, 60, 77], pos: [126, 184, 1, 'dos'], regarder: () => regarderFenetre(), prendre: 'Si je l’ouvre, la chaleur sort et Rita rentre. Mauvais échange.', parler: () => regarderFenetre() },
    { id: 'baignoire', nom: 'la baignoire', zone: [100, 126, 120, 45], pos: [160, 182, 1, 'dos'],
      regarder: () => alb(f('antennePrise') ? 'La baignoire. Elle ne parle plus. C’est bizarre, mais ça me manque un peu.' : 'La baignoire est vide. Mais tout au fond du trou, il y a quelque chose de doré qui brille.'),
      prendre: async () => { if (f('antennePrise')) return alb('Je ne mets plus la main là-dedans. Je sais QUI est au bout.'); Son.fouille(); await alb('Je passe un doigt dans le trou... Trop profond. Il faudrait que ça remonte tout seul.'); },
      parler: () => alb(f('antennePrise') ? 'Ohé, le dahu ! ... Il boude. Les tuyaux aussi.' : 'Il y a quelqu’un, là-dedans ? ... « Glou. » Je n’aime pas quand la baignoire répond.'),
      avec: { savon: 'Un bain moussant ? Après. Je suis en pleine enquête.', serviette: () => mouillerServiette(), serviettemouillee: 'Elle est déjà trempée. Si j’en rajoute, il lui faudra une bouée.', canard: 'Il a déjà donné.' } },
    { id: 'canardbain', nom: 'l’autre canard', zone: [186, 69, 16, 14], petit: true, pos: [196, 184, 1, 'dos'], regarder: 'Un canard en plastique, avec une crête rose. Il fait semblant de ne pas connaître celui en mousse.', prendre: () => { Son.canard(); return alb('Il a dit « coin » d’un air très menaçant. Je le laisse tranquille.'); }, parler: () => { Son.canard(); return alb('Il dit qu’il n’a rien vu. Il le dit un peu trop vite.'); } },
    { id: 'vmc', nom: 'la bouche d’aération', zone: () => f('vmcBouchee') ? [178, 21, 34, 39] : [185, 26, 20, 18], petit: true, pos: [192, 182, 1, 'dos'],
      regarder: () => { if (f('vmcBouchee')) return alb('Une serviette sur une bouche d’aération. C’est de l’art moderne.'); drapeau('vmcVue'); return alb('La bouche d’aération. Elle avale la vapeur, les odeurs, et une fois, une chaussette.'); },
      prendre: () => { if (f('vmcBouchee')) return alb('Je ne la décolle pas. J’ai besoin de toute la buée possible.'); drapeau('vmcVue'); return alb('Trop haut ! Je pourrais lui LANCER un bouchon. Quelque chose de mou, qui s’écrase bien.', 'attrape'); },
      parler: () => alb(f('vmcBouchee') ? 'Mmmf mmmf. Elle parle la bouche pleine.' : 'Tu avales tout sans mâcher, toi.'),
      avec: { serviette: () => lancerSeche(), serviettemouillee: () => boucherVMC(), savon: 'Laver la bouche au savon, c’est une punition. Elle n’a rien dit de mal.', tabouret: 'Un tabouret sur un sol mouillé ? Non. C’est la règle numéro un de la salle de bain.', biscuit: 'Elle l’avalerait. Et après, toute la maison sentirait le biscuit. Je le garde.' } },
    { id: 'miroir', nom: 'le miroir', zone: [221, 45, 43, 56], pos: [238, 184, 1, 'dos'],
      regarder: async () => {
        if (f('buee')) return lireMiroir();
        await alb('Il y a des traces sur le miroir. Pas des traces de doigts. Des traces de SABOT.', 'surprise'); drapeau('miroirVu');
        await alb('Quelqu’un a écrit quelque chose, mais sur un miroir sec, on ne peut rien lire.', 'pense');
      },
      prendre: async () => {
        if (f('buee')) return alb('Surtout ne pas essuyer. C’est la première fois de ma vie que je dis ça.');
        drapeau('miroirVu'); await alb('Je souffle dessus. Hhhhhh...', 'tend'); await alb('Oh ! Une lettre ! Un « C » ! ... Et pouf, disparue.', 'surprise'); await alb('Il faudrait de la buée. Beaucoup plus de buée que moi.', 'pense');
      },
      parler: 'Miroir, mon beau miroir, qui est la plus... Bon, il y a du dentifrice dessus.',
      avec: { serviette: 'Si je l’essuie, j’efface les traces. Les vrais détectives ne font jamais le ménage.', serviettemouillee: 'Ça ferait des coulures. Et le message serait perdu.', savon: 'Si je le lave, j’efface les traces. Les vrais détectives ne font jamais le ménage.' } },
    { id: 'lavabo', nom: 'le lavabo', zone: [219, 110, 50, 60], pos: [244, 186, 1, 'dos'], regarder: 'Le lavabo. Avec la pente, l’eau coule de travers et rate le trou.', prendre: async () => { Son.fouille(); await alb('Dans le tiroir : un peigne, un autre peigne, et douze échantillons que papa garde « au cas où ».'); }, parler: 'Il fait « ploc ». Je réponds « ploc ». On s’entend bien.', avec: { serviette: () => mouillerServiette(), serviettemouillee: 'Elle est déjà trempée. Si j’en rajoute, il lui faudra une bouée.' } },
    { id: 'brosses', nom: 'les brosses à dents', zone: [249, 94, 14, 18], petit: true, pos: [250, 186, 1, 'dos'], regarder: 'Les brosses à dents. Elles penchent toutes. Pour une fois, c’est normal.', prendre: 'Deux minutes matin et soir. Là, il n’est ni matin ni soir, il est Penchotron.', parler: 'Alors, les filles, on se serre les poils ? ... Elles ne sont pas du matin.' },
    { id: 'savon', nom: 'le savon', zone: [221, 95, 13, 20], petit: true, si: savonLa, pos: [232, 186, 1, 'dos'], regarder: 'Un flacon de savon liquide. Vert. Il sent la forêt, mais une forêt très propre.',
      prendre: async () => { if (!f('fini3')) return alb('Je me suis lavé les mains hier. Ou avant-hier. Elles sont encore presque propres.'); await gagner('savon'); await alb(f('taoVu') ? 'Du savon ! Un labrador, ça se savonne en combien de flacons ?' : 'Du savon. Ça fait glisser n’importe quoi. On ne sait jamais. Je le prends.'); }, parler: 'Pschitt ? ... Pschitt.' },
    { id: 'robinet', nom: 'le robinet', zone: [186, 114, 25, 25], petit: true, pos: [188, 182, 1, 'dos'],
      regarder: async () => { await alb('Le robinet de la baignoire. Un bouton rouge, un bouton bleu.'); if (!f('antennePrise')) await alb(f('buee') ? 'Et il fait « clic » quand on le tourne. Comme un coffre-fort.' : 'Bizarre. Il fait « clic » à chaque tour. Un robinet normal ne fait pas « clic ».', 'pense'); },
      prendre: () => toucherRobinet(), parler: 'Dis quelque chose. ... « Ploc. » Merci pour ta collaboration.',
      avec: { serviette: () => mouillerServiette(), serviettemouillee: 'Elle est déjà trempée. Si j’en rajoute, il lui faudra une bouée.', savon: 'Il brille, maintenant. Ça ne fait pas avancer l’enquête, mais il brille.' } },
    { id: 'sortir', fleche: [302, 112, 'droite'], nom: 'le couloir', zone: [277, 20, 42, 166], pos: [286, 194, 1], sortie: () => changerSalle('couloir', 250, 198, -1) },
  ],
};

// ------------------------------------------------------------------ la serviette : sèche, elle plane ; mouillée, elle colle
const ICI = [142, 190], PRISE = [197, 35];      // d'où Albane lance, et la bouche d'aération
const surTete = () => [hero.x, hero.y - 92];
// Un lancer en cloche. « haut » est le sommet de la courbe.
async function lancerBoule(de, vers, haut, duree, nom = 'serviette-boule') {
  const i = img[nom]; Son.lancer();
  jeu.effets.push({ type: 'lancer', t0: jeu.t, duree: duree + 0.02, dessin: (g, s) => {
    const u = Math.min(1, s / duree), x = de[0] + (vers[0] - de[0]) * u, y = de[1] + (vers[1] - de[1]) * u - 4 * haut * u * (1 - u);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round(u * 9) * 0.785); g.drawImage(i, -Math.round(i.width / 2), -Math.round(i.height / 2)); g.restore();
    g.fillStyle = '#5cc0e0'; for (let k = 1; k < 5; k++) { const w = u - k * 0.06; if (w > 0) g.fillRect(Math.round(de[0] + (vers[0] - de[0]) * w), Math.round(de[1] + (vers[1] - de[1]) * w - 4 * haut * w * (1 - w) + k * 3), 2, 2); }
  } });
  await attendre(duree * 1000);
}
function eclabousse(x, y, n = 14) {
  Son.splotch(); jeu.secousse = 1;
  for (let i = 0; i < n; i++) { const a1 = Math.PI * 2 * i / n, v = 26 + (i * 37) % 30; jeu.effets.push({ type: 'goutte', t0: jeu.t, duree: 0.6, dessin: (g, s) => { g.fillStyle = i % 3 ? '#5cc0e0' : '#e9fbff'; g.fillRect(Math.round(x + Math.cos(a1) * v * s), Math.round(y + Math.sin(a1) * v * s * 0.7 + 90 * s * s), 2, 3); } }); }
}
async function mouillerServiette() {
  hero.pose = 'tend'; Son.robinet(); await attendre(1100); perdre('serviette'); await gagner('serviettemouillee');
  await alb('Elle pèse le poids d’un chat. Un chat mouillé. Et elle colle.', 'gagne');
}
// Sèche : elle redescend en parachute, sans se presser.
async function lancerSeche() {
  drapeau('vmcVue'); await allerVers(...ICI); hero.dir = 1; await alb('Attention là-haut... HOP !', 'gagne'); hero.pose = 'attrape'; Son.lancer();
  jeu.effets.push({ type: 'plane', t0: jeu.t, duree: 3, dessin: (g, s) => { const i = img['serviette-vole'], h = Math.min(1, s / 0.5), d = Math.max(0, s - 0.5) / 2.5, x = 150 + 38 * h - 8 * d + Math.sin(d * 11) * 13 * (d > 0 ? 1 : 0), y = 104 - 58 * h + 128 * d; g.drawImage(i, Math.round(x - i.width / 2), Math.round(y)); } });
  await attendre(3000); hero.pose = 'face';
  await alb('Elle redescend comme une plume. Une serviette sèche, ça PLANE.', 'hausse'); await alb('Il faudrait qu’elle soit bien plus lourde. Et qu’elle colle.', 'pense');
}
// Mouillée : deux ratés, puis en plein dans le mille.
async function boucherVMC() {
  drapeau('vmcVue'); await allerVers(...ICI); hero.dir = 1; const fini = t => { jeu.effets = jeu.effets.filter(e => e.type !== t); };
  try {
    await alb('Je la roule en boule. Je vise la bouche. Un, deux...', 'tend'); hero.pose = 'attrape';
    const t = surTete(); await lancerBoule([hero.x + 8, t[1] + 10], [hero.x, t[1] + 6], 62, 1); eclabousse(...t);
    jeu.effets.push({ type: 'capuche', t0: jeu.t, duree: 60, dessin: g => { const i = img['serviette-tete'], [x, y] = surTete(), X = Math.round(x - i.width / 2), Y = Math.round(y - 9 + Math.sin(jeu.t * 9));
      g.fillStyle = '#10301c'; g.fillRect(X + 10, Y + 12, 27, 27); g.fillStyle = '#1c7a3a'; g.fillRect(X + 11, Y + 12, 25, 25); g.fillStyle = '#145c2b'; for (const k of [4, 10, 17, 22]) g.fillRect(X + 11 + k, Y + 18, 2, 19); g.fillStyle = '#7fdc98'; g.fillRect(X + 11, Y + 31, 25, 3); g.fillStyle = '#2fa04e'; g.fillRect(X + 18, Y + 16, 2, 12); g.fillRect(X + 25, Y + 16, 2, 12);
      g.drawImage(i, X, Y); } });
    hero.pose = 'hausse'; await attendre(700); await alb('Mmmf. Qui a éteint la lumière ?', 'hausse'); fini('capuche'); Son.schlop(); await attendre(300);
    await alb('Deuxième essai. Cette fois, les yeux ouverts.', 'croise'); hero.pose = 'attrape';
    await lancerBoule([hero.x + 8, t[1] + 10], [194, 74], 18, 0.55); eclabousse(194, 76); Son.canard();
    jeu.effets.push({ type: 'canard', t0: jeu.t, duree: 60, dessin: g => g.drawImage(img['serviette-tas'], 179, 67) }); await attendre(700);
    await alb('COIN ! ... Pardon, le canard. Tu n’étais pas la cible.', 'surprise'); fini('canard'); Son.canard(); await attendre(300);
    await alb('Troisième essai. Je pense très fort au dahu.', 'croise'); hero.pose = 'attrape';
    await lancerBoule([hero.x + 8, t[1] + 10], PRISE, 12, 0.4);
  } finally { fini('capuche'); fini('canard'); }
  perdre('serviettemouillee'); drapeau('vmcBouchee'); eclabousse(PRISE[0], PRISE[1], 22); jeu.secousse = 3; await attendre(800);
  await alb('SPLOTCH ! En plein dans la bouche ! Plus rien ne sort par là. Même pas une odeur.', 'gagne');
}

// ------------------------------------------------------------------ la fenêtre et Rita
async function regarderFenetre() {
  jeu.ritaT0 = jeu.t;
  if (f('ritaVue')) return alb(hasard(['Encore elle. Elle n’a pas bougé. Enfin, si : elle a bougé pour montrer qu’elle ne bougeait pas.', 'Deux yeux jaunes et beaucoup de poils. Bonjour, Rita.']));
  await attendre(800);
  await alb('Le verre est flou exprès. On ne voit rien, à part une énorme boule de poils grise...', 'pense');
  await alb('... avec des YEUX ! C’est RITA ! La chatte des voisins !', 'surprise'); drapeau('ritaVue');
  jeu.ritaT0 = Math.min(jeu.ritaT0, jeu.t - 4.4);
  await alb('Elle m’espionne. Et je parie qu’elle ne travaille pas pour les voisins.', 'croise');
}

// ------------------------------------------------------------------ le robinet, la buée et le code
function vapeur(duree, aspiree) {
  const n = aspiree ? 20 : 34;
  jeu.effets.push({ type: 'vapeur', t0: jeu.t, duree, dessin: (g, s) => {
    for (let i = 0; i < n; i++) {
      const u = (s * 0.55 + i / n) % 1; if (s < u * 1.4) continue;
      const o = 0.85 * Math.min(1, (duree - s) / 0.6);
      if (aspiree) nuage(g, 195 + Math.sin(u * 8 + i) * 16 * (1 - u), 132 - u * 97, u > 0.75 || u < 0.1 ? 0 : 1, o);
      else nuage(g, 195 + Math.sin(i * 2.4) * 190 * u, 132 - u * (60 + (i * 31) % 70), u < 0.12 ? 0 : u < 0.35 ? 1 : 2, o * (1.1 - u * 0.5));
    }
  } });
}
async function toucherRobinet() {
  if (f('antennePrise')) return alb('Non merci. La dernière fois que j’y ai touché, la baignoire m’a insultée.');
  const couleurs = ['Tourner le bouton rouge', 'Tourner le bouton bleu', 'Laisser le robinet tranquille'];
  if (!f('buee')) {
    const c = await choisir(couleurs);
    if (c === 2) return;
    Son.cran(); Son.robinet();
    if (c === 1) { await attendre(900); return alb('De l’eau froide. Très froide. Je suis réveillée, mais pas plus avancée.'); }
    return eauChaude();
  }
  try {
    jeu.gouttes = [];
    while (jeu.gouttes.length < 4) {
      const c = await choisir(couleurs); if (c === 2) return;
      Son.cran(); jeu.gouttes.push(c); await attendre(250);
    }
    await attendre(350);
    if (jeu.gouttes.join() === CODE_ROBINET.join()) { jeu.gouttes = null; return await reveilTuyau(); }
    Son.non(); etat.rates = (etat.rates || 0) + 1;
    await alb(etat.rates > 1 ? 'Toujours pas. Quatre lettres, quatre tours. C comme... et F comme...' : 'Rien. Les tuyaux ont ricané, je crois. Je devrais relire le miroir.', 'pense');
  } finally { jeu.gouttes = null; }
}
async function eauChaude() {
  if (!f('vmcBouchee')) {
    vapeur(3.6, true); Son.vapeur(); await attendre(1500);
    await alb('De l’eau bien chaude. On ne met pas les doigts. Ça fait plein de vapeur...');
    drapeau('vmcVue'); return alb('... et la bouche d’aération avale tout ! Il faudrait la boucher. Mais elle est perchée là-haut.', 'croise');
  }
  vapeur(4, false); Son.vapeur(); await attendre(1800);
  await alb('La vapeur ne sort plus ! On se croirait dans la mer de nuages.');
  drapeau('buee'); drapeau('miroirVu'); await attendre(500); await alb('Le MIROIR ! Regardez le MIROIR !', 'surprise');
  await lireMiroir();
}
function grosMiroir(g) {
  g.save(); g.beginPath(); g.rect(0, 0, L, HS); g.clip(); g.fillStyle = '#143f49'; g.fillRect(0, 0, L, HS); g.fillStyle = '#1d5a66'; for (let y = 6; y < HS; y += 36) for (let x = -20 + (y / 36 % 2 | 0) * 40; x < L; x += 82) g.fillRect(x, y, 78, 32);
  g.fillStyle = '#12091c'; g.fillRect(48, 64, 224, 140); g.fillStyle = '#c3d1cf'; g.fillRect(52, 68, 216, 132); for (let i = 0; i < 11; i++) nuage(g, 88 + (i * 53) % 146, 88 + (i * 37) % 94, 2, 0.45);
  [...'CFFC'].forEach((l, i) => texteNu(g, l, 88 + i * 48, 106 + (i % 2) * 5, '#2c6570', 6));
  g.fillStyle = '#2c6570'; [[84, 20], [128, 13], [176, 18], [234, 22]].forEach(([x, h]) => { const n = Math.round(h * (0.75 + 0.25 * Math.sin(jeu.t * 0.6 + x))); g.fillRect(x, 150, 2, n); });
  sabot(g, 146, 174, 3, '#2c6570'); g.restore();
}
async function lireMiroir() {
  jeu.gros = { dessin: grosMiroir };
  try {
    await attendre(700);
    await alb('« C, F, F, C. » Et une trace de sabot. Il a noté son code secret sur le MIROIR.');
    if (!f('codeLu')) { drapeau('codeLu'); await alb('Croquettes, fromage, fromage, croquettes ? Non. Ça, ce serait le code de Cacahouète.', 'pense'); }
    await alb('C, F, F, C... Dans une salle de bain...', 'pense');
  } finally { jeu.gros = null; }
}
async function reveilTuyau() {
  Son.cadenas(); await alb('CLIC !', 'surprise');
  Son.glouglou(); jeu.secousse = 2;
  jeu.effets.push({ type: 'bulles', t0: jeu.t, duree: 60, dessin: (g, s) => { for (let i = 0; i < 9; i++) { const u = (s * 0.7 + i / 9) % 1, r = 1 + i % 4; g.fillStyle = '#dff6ff'; disque(g, 168 + (i * 13) % 34 + Math.sin(s * 3 + i) * 2, 135 - u * 24, r); g.fillStyle = '#5bb8d8'; disque(g, 168 + (i * 13) % 34 + Math.sin(s * 3 + i) * 2, 135 - u * 24, r - 1); } } });
  await attendre(900); await allerVers(108, 190); hero.dir = 1; await attendre(200); jeu.musique = 'dahu';
  try {
    await conversation(['dahu', 'QUI A TOUCHÉ À MON ROBINET ?!'], ['albane', 'La baignoire PARLE !', 'surprise'],
      ['dahu', 'Pas la baignoire, petite humaine. MOI. Je suis au bout du tuyau. J’aime les tuyaux. Ça monte, ça descend. Rien n’est plat.'],
      ['albane', 'Vous êtes le dahu ! Redressez ma maison TOUT DE SUITE !', 'croise'],
      ['dahu', 'Jamais ! Le plat, c’est affreux. On n’y tient même pas deb... Je veux dire : c’est MOCHE.'],
      ['albane', 'Vous ne tenez pas debout sur du plat ?', 'hausse'], ['dahu', 'JE N’AI RIEN DIT. Rendez-moi mon antenne ! J’arrive !'],
      ['dahu', 'Je prends à droite, et... Ah. Non. Je ne sais pas tourner à droite. Je vais faire le tour de la montagne.'], ['albane', 'Prenez votre temps.', 'explique'], ['dahu', 'GLOUB !']);
  } finally { jeu.musique = null; jeu.effets = jeu.effets.filter(e => e.type !== 'bulles'); }
  Son.geyser(); jeu.secousse = 2;
  jeu.effets.push({ type: 'geyser', t0: jeu.t, duree: 1.7, dessin: (g, s) => {
    const h = Math.round(88 * Math.sin(Math.min(1, s / 1.7) * Math.PI)), x = 180;
    for (const [c, w] of [['#12091c', 9], ['#4aa8cc', 8], ['#a8e4f5', 5], ['#ffffff', 2]]) { g.fillStyle = c; for (let y = 0; y < h; y++) g.fillRect(x - w + Math.round(Math.sin(y * 0.2 + s * 20) * 2), 136 - y, 2 * w, 1); }
    g.fillStyle = '#dff6ff'; for (let i = 0; i < 14; i++) { const u = (s * 1.3 + i / 14) % 1; g.fillRect(Math.round(x + Math.sin(i * 2.4) * 50 * u), Math.round(136 - h + u * u * 60 - u * 20), 2, 3); }
    const a1 = img.antenne; g.drawImage(a1, x - Math.round(a1.width / 2), 136 - h - a1.height);
  } });
  await attendre(1500); drapeau('antennePrise'); await gagner('antenne');
  await alb('Une antenne en forme de cornes. Une courte, une longue. Forcément.');
  Son.gagne(); await annoncerMorceaux();
  jeu.ritaT0 = jeu.t; await attendre(800);
  await alb(f('ritaVue') ? 'Et à la fenêtre... RITA ! Elle a tout vu !' : 'Et à la fenêtre... cette grosse boule de poils, c’est RITA ! La chatte des voisins ! Elle a tout vu !', 'surprise'); drapeau('ritaVue');
  jeu.ritaT0 = Math.min(jeu.ritaT0, jeu.t - 4.4); await attendre(600);
  await alb('Elle file prévenir son chef. Il faut que je trouve le reste avant eux.', 'croise');
}
