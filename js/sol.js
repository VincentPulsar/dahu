'use strict';
// Les petites choses qui traînent par terre. Elles roulent quand la maison penche, rebondissent, et restent en bas de la pente.
// Elles ne servent pas aux énigmes : on peut seulement les pousser, et elles reviennent.
const SOL = (() => {
  // pièce : [image, de x, à x, y du sol, elle roule ou elle glisse, nom, ce qu'Albane en dit]
  const CHOSES = {
    chambre: [['balle', 70, 236, 191, 1, 'ma balle', 'Ma balle. Elle a choisi un côté de la chambre, et elle s’y tient.'], ['crayon', 262, 408, 194, 0, 'un crayon', 'Mon crayon jaune. Je le cherchais. Depuis la rentrée.'], ['voiture', 318, 452, 188, 0, 'une petite voiture', 'Ma petite voiture rouge. Elle se gare toute seule, en bas de la pente.']],
    couloir: [['boule', 92, 268, 193, 1, 'une boule de Noël', 'Une boule de Noël évadée. Le sapin n’est même pas encore fait.']],
    palier: [['pelote', 52, 196, 191, 1, 'une pelote de laine', 'Une pelote bleue. Bagheera dit que c’est une pièce à conviction. Cacahouète dit que c’est un ami.']],
    bain: [['rouleau', 62, 244, 190, 1, 'le papier toilette', 'Le papier toilette s’est sauvé. Avec tout ce qu’il a vu, je le comprends.']],
    salon: [['pomme', 120, 352, 188, 1, 'une pomme', 'Une pomme de la table. Elle a préféré voyager.'], ['clementine', 250, 470, 193, 1, 'une clémentine', 'Une clémentine en fuite. Elle a pris de l’avance sur le goûter.']],
    jeux: [['brique', 104, 262, 188, 0, 'une brique', 'Une brique verte. Regarde-la bien : la nuit, elle attend les pieds de papa.'], ['toupie', 270, 430, 192, 1, 'une toupie', 'Ma toupie. D’habitude, c’est elle qui tourne et la maison qui reste droite.'], ['de', 372, 540, 186, 0, 'un gros dé', 'Un dé en mousse. Il est tombé sur quatre. Comme quatre pattes. Coïncidence ?']],
    papa: [['tasse', 100, 224, 189, 1, 'la tasse de papa', 'La tasse de papa. Vide. Il y a encore du café sur le parquet. Enfin, moi, je n’ai rien vu.']],
  };
  let ici = null, l = [];
  const pret = () => etat && f('penche') && !f('gouter');
  // En entrant dans une pièce, tout est déjà posé en bas de la pente.
  function poser() { ici = null; }
  function installer() {
    ici = etat.salle; const p = jeu.tilt;
    l = (CHOSES[ici] || []).map(([n, a1, b, y, rond, nom, dit]) => ({ n, a: a1, b, y, rond, nom, dit, v: 0, rot: 0, dort: true, x: p < -0.5 ? a1 : b }));
  }
  function tic(dt) {
    if (ici !== etat.salle) installer();
    const g = jeu.tilt * 62;
    for (const o of l) {
      if (!pret()) continue;
      if (jeu.secousse > 2.5 || Math.abs(o.v) > 1 || Math.abs(g) > 60 && (g > 0 ? o.x < o.b - 1 : o.x > o.a + 1)) o.dort = false;
      if (o.dort) continue;
      o.v += (g * (o.rond ? 1 : 0.75) - o.v * (o.rond ? 0.5 : 1.1)) * dt; if (Math.abs(g) < 30) o.v *= 1 - Math.min(1, dt * 1.6);
      o.x += o.v * dt; if (o.rond) o.rot += o.v * dt / (img['sol-' + o.n].width / 2);
      for (const [bord, s] of [[o.a, -1], [o.b, 1]]) if ((o.x - bord) * s > 0) {
        o.x = bord; const choc = Math.abs(o.v); o.v *= -0.36; if (choc > 34) Son.pof(); if (Math.abs(o.v) < 7) { o.v = 0; o.dort = true; }
      }
      if (Math.abs(g) < 30 && Math.abs(o.v) < 2) { o.v = 0; o.dort = true; }
    }
    // Albane aussi glisse un peu, quand la maison bascule sous ses pieds.
    const G = jeu.glisse; if (!G) return; const u = (jeu.t - G.t0) / 0.8;
    if (jeu.scene || hero.cible || hero.fige || jeu.passe) { jeu.glisse = null; return; }
    if (u >= 1) { if (jeu.parole || jeu.occupe) return; if (hero.pose === 'surprise') hero.pose = 'face'; jeu.glisse = null; return; }
    hero.pose = 'surprise'; hero.dir = G.s; [hero.x, hero.y] = borneSol(hero.x + G.s * 46 * (1 - u) * dt, hero.y);
  }
  function dessiner(g, o) {
    const i = img['sol-' + o.n], X = Math.round(o.x - jeu.camX), r = i.height / 2, tourne = o.rond ? Math.round(o.rot * 4 / Math.PI) * Math.PI / 4 : 0;
    ombre(g, o.x, o.y, i.width * 0.46); g.save(); g.translate(X, Math.round(o.y - r) + 1); g.rotate(tourne); g.drawImage(i, -Math.round(i.width / 2), -Math.round(r)); g.restore();
  }
  const voir = o => () => pret() && l.some(x => x.n === o);
  for (const [id, choses] of Object.entries(CHOSES)) {
    const s = SALLES[id], avant = s.acteurs;
    s.acteurs = () => (avant ? avant.call(s) : []).concat(pret() && ici === id ? l.map(o => ({ y: o.y, d: g => dessiner(g, o) })) : []);
    s.objets.unshift(...choses.map(([n, , , y, rond, nom, dit]) => {
      const la = () => l.find(x => x.n === n);
      return { id: 'sol-' + n, nom, decor: true, petit: true, vivant: true, si: voir(n), zone: () => { const o = la(), i = img['sol-' + n]; return o ? [o.x - i.width / 2, o.y - i.height, i.width, i.height] : [-99, 0, 1, 1]; },
        pos: () => { const o = la(); return [o.x - 30 > s.solX[0] ? o.x - 30 : o.x + 30, y - 2, o.x - 30 > s.solX[0] ? 1 : -1]; }, regarder: dit,
        prendre: async () => {
          const o = la(), d = jeu.tilt > 0.5 ? -1 : jeu.tilt < -0.5 ? 1 : hero.dir; hero.pose = 'baisse'; await attendre(260); o.v = d * 125; o.dort = false; Son.pof(); await attendre(1100);
          await alb(jeu.tilt ? hasard([rond ? 'Je la pousse... et elle revient.' : 'Je le pousse... et ça revient.', 'Ça monte, et puis ça redescend. C’est toute ma vie, depuis ce matin.', 'Inutile. Dans cette maison, tout finit toujours du même côté.']) : 'Maintenant, ça reste où on le met. C’est presque triste.', 'hausse');
        }, parler: 'Ça roule ? ... Oui. C’est bien le problème.' };
    }));
  }
  return { tic, poser };
})();
