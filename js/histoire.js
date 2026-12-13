'use strict';
// Personnages, dialogues, indices, énigmes, début et fin.
const PENTE = 2.2;
const penteVoulue = () => f('plat') ? 0 : dehors() || chat() ? 4 : f('pente') || (f('fini') ? 4 : PENTE);      // à l'acte 2, c'est la télécommande qui décide

PERSOS.albane = { couleur: '#7fe8dc', voix: 430, tete: () => jeu.scene && jeu.scene.lit ? [328, 108] : [hero.x, hero.y - 104 - (jeu.scene && jeu.scene.vol || 0)] };
PERSOS.bagheera = { couleur: '#c9a8ff', voix: 130, tete: () => [188, 128] };
PERSOS.cacahouete = { couleur: '#ffb04a', voix: 300, tete: () => etat.salle === 'couloir' ? (f('reveilMarche') ? [cacaX(), 141] : [160, 14]) : f('reveilMarche') ? [240, 60] : [452, 139] };
PERSOS.loir = { couleur: '#dfe8f5', voix: 210, tete: () => [522, 132] };
PERSOS.trou = { couleur: '#dfe8f5', voix: 210, tete: () => [496, 140] };
PERSOS.papa = { couleur: '#ffe27a', voix: 170, tete: () => etat.salle === 'couloir' ? [190, 60] : [240, 60] };
PERSOS.moi = { couleur: '#ffffff', voix: 0, tete: () => [L / 2 + jeu.camX, 70] };

OBJETS.bille = { nom: 'la bille', texte: 'Une bille bleue et verte. On dirait une planète qui a avalé une glace.', partout: 'Elle roulerait n’importe où. Il faut la poser par terre, dans ma chambre.' };
OBJETS.raclette = { nom: 'la raclette', texte: 'Une demi-raclette. Avec des TROUS. Papa s’est encore fait avoir au marché.', avec: { seche: 'Fondre, oui ! Mais pas dans ma poche. Il faut d’abord la poser au bon endroit.', cocotte: 'Cuisiner une raclette dans une dînette ? Le loir mérite mieux.' } };
OBJETS.seche = { nom: 'le sèche-cheveux', texte: 'Un sèche-cheveux rose. Puissance : ouragan. Il lui faut une prise.', partout: 'Ici, il n’y a pas de prise. Et l’air froid, la montagne en fournit déjà.' };
OBJETS.canard = { nom: 'le canard', texte: 'Un canard de bain en mousse. Tout mou. Il a l’air de savoir quelque chose. Mais quoi ?', avec: { cocotte: 'Canard à la cocotte. ... Pardon, canard.' } };
OBJETS.plan = { nom: 'le plan du Penchotron', texte: 'Le plan du Penchotron. C’est signé « D. ». Avec une trace de sabot. Deux petites, deux grandes.' };
OBJETS.cintre = { nom: 'le cintre tordu', texte: 'Un cintre tout tordu. C’est comme un bras, mais en plus maigre. Et avec un crochet.', avec: { cocotte: 'J’ai fabriqué une louche. Elle est nulle.' } };
OBJETS.pile = { nom: 'la pile', texte: 'Une pile verte. Elle sent le biscuit et le dessous de fauteuil.', avec: { seche: 'Il faudrait environ quatre mille piles.', canard: 'Il n’est pas électrique. J’ai vérifié. Deux fois.' } };
OBJETS.reveil = { nom: 'le réveil', texte: 'Mon pire ennemi. Aujourd’hui, on fait équipe.', partout: 'Le faire sonner ici ? Pour réveiller qui ? Je le garde éteint. Pour la paix dans le monde.' };
OBJETS.cocotte = { nom: 'la cocotte', texte: 'Ma cocotte de dînette. Ronde, dure, à pois. Exactement la taille de ma tête. Enfin, j’imagine.', avec: { bille: 'Je viens juste de la sortir de là. Elle a besoin de voir du pays.' } };

const DAHU = ['#.#.....', '.##.....', '####..#.', '..#####.', '..#####.', '..#...#.', '......#.'];
const cacaX = () => f('canardDonne') ? 172 + 42 * borne((jeu.t - (jeu.cacaPas || -9)) / 0.62, 0, 1) : 172;      // il va s'installer plus loin avec son canard

// ------------------------------------------------------------------ les chats
const AVEC_BAGHEERA = {
  bille: () => conversation(['bagheera', 'Une bille. Ronde. Donc imprévisible. Pose-la par terre, et suis-la.']),
  canard: () => conversation(['bagheera', 'Je connais ce canard. Il trempe dans toutes les affaires.'], ['albane', 'Dans toutes les baignoires, surtout.']),
  raclette: () => conversation(['bagheera', 'Éloigne cette preuve. Elle coule.']),
  seche: () => conversation(['bagheera', 'Pas le chapeau.'], ['albane', 'Juste un petit coup de...'], ['bagheera', 'Pas. Le. Chapeau.']),
  plan: () => conversation(['bagheera', 'Un plan. Signé d’un sabot. L’affaire ne fait que commencer, petite.']),
  cintre: () => conversation(['bagheera', 'Un crochet. L’arme de ceux qui ont le bras court et les idées longues.']),
  pile: () => conversation(['bagheera', 'De l’énergie. Je n’en ai jamais eu besoin. Je suis un chat.']),
  cocotte: () => conversation(['bagheera', 'Un chapeau rond, rigide, à pois. Je ne juge pas. Enfin si. Beaucoup.']),
  reveil: () => conversation(['bagheera', 'Ne fais pas ça.'], ['albane', 'Je n’ai rien fait.'], ['bagheera', 'Tu y as pensé. Très fort.']),
};
const AVEC_CACAHOUETE = {
  bille: () => conversation(['cacahouete', 'Déjà goûtée ! Deux sur dix.']),
  canard: () => donnerCanard(),
  raclette: () => conversation(['cacahouete', 'C’est pour MOI ?'], ['albane', 'Non.'], ['cacahouete', 'Même le bord ?'], ['albane', 'Cacahouète. Tu es EN TRAIN de manger le bord.']),
  seche: () => conversation(['cacahouete', 'La dernière fois, j’ai triplé de volume.'], ['albane', 'Tu es resté comme ça, en fait.']),
  plan: () => conversation(['cacahouete', 'Ça se mange ?'], ['albane', 'Non.'], ['cacahouete', 'Alors je ne comprends pas ce document.']),
  cintre: () => conversation(['albane', 'Allez, avance. Je te pousse...'], ['cacahouete', 'Oh oui, là ! Un peu plus à gauche !'], ['albane', 'Il croit que je le gratte.']),
  pile: () => conversation(['cacahouete', 'J’en ai mangé une, une fois. J’ai couru trois jours.'], ['albane', 'C’était un bonbon. Les piles, ça ne se mange PAS.']),
  cocotte: () => conversation(['cacahouete', 'ON MANGE ?'], ['albane', 'Elle est vide.'], ['cacahouete', 'Pourquoi tu me fais ça ?']),
  reveil: () => conversation(['cacahouete', 'Fais-le sonner ! Fais-le sonner !'], ['albane', 'Non. Tu vas encore courir.'], ['cacahouete', 'C’est mon seul sport.']),
};
async function donnerCanard() {
  Son.canard();
  if (!f('reveilMarche')) return conversation(['cacahouete', 'OH ! Il est à quoi, celui-là ? Citron ?'], ['albane', 'À la mousse. Ne lèche p...'], ['cacahouete', 'Trop tard. Tiens, reprends-le. Il est meilleur dans les courants d’air.']);
  await conversation(['cacahouete', 'OH ! Un truc MOU ! Il est à quoi ? Citron ?'], ['albane', 'À la mousse. Ne lèche p...'], ['cacahouete', 'Trop tard ! Je vais le finir là-bas. Tranquille. Ne me regarde pas.']);
  perdre('canard'); drapeau('canardDonne'); jeu.cacaPas = jeu.t; Son.canard(); await attendre(620); Son.canard(); await attendre(600);
  await conversation(['cacahouete', 'Ça fait des bulles !'], ['albane', 'Il en a pour la journée.']);
}

// Où en est-on ? Sert à donner le bon indice.
const etapeJardin = () => !f('taoLibre') ? (a('savon') ? 'tirer' : f('taoVu') ? 'laver' : f('terrasseVue') ? 'jarre' : 'sortir') : !f('preVu') ? 'pre' : f('dahuFeuilles')
  ? (!f('dahuRaconte') ? 'ecouter' : !f('botteMise') ? 'chausser' : a('cocottine') ? 'douillet' : f('cocotteEssayee') ? 'rembourrer' : 'deuxieme')
  : !f('rateauPris') ? (f('taoGateau') ? 'ressemble' : 'manche') : !f('feuillesTas') ? 'ratisser' : !f('chaussettesPrises') ? 'boucher4' : !f('mailletPris') ? (f('mailletVu') ? 'souris' : 'maillet') : 'cloches';
const etapePapa = () => f('fini3') ? etapeJardin() : f('clePrise') ? 'aplat' : f('ebloui') ? 'secouer' : f('echarpeMise') ? (a('appareil') ? 'flash' : 'boite') : f('dahuSorti') ? (a('echarpe') ? 'habiller' : 'laine') : a('moustache') ? 'reporter' : f('revueLue') ? 'grimer' : 'vedette';
function etape() {
  if (f('fini')) {                                     // acte 2
    if (!f('lettreLue')) return 'acte2';
    const palier = f('rouagePris') ? null : f('tabouretPose') || a('tabouret') ? 'grimper' : f('livreVu') ? 'haut' : 'livres';
    const bain = f('antennePrise') ? null : f('buee') ? 'robinet' : f('vmcBouchee') ? 'buee' : a('serviettemouillee') ? 'boucher' : a('serviette') && f('vmcVue') ? 'mouiller' : f('vmcVue') ? 'avaler' : f('miroirVu') ? 'vapeur' : 'eau';
    const salon = f('boitierPris') ? null : f('miettesPosees') ? (a('ballonelec') ? 'coller' : a('ballon') ? 'frotter' : 'ballon') : !f('moutonVu') ? 'poussiere' : a('miettes') ? 'appat' : a('biscuit') || f('biscuitPose') ? 'casser' : 'biscuit';
    if (f('fini2')) return !f('dahuFui') ? 'monter' : f('porteLibre') ? etapePapa() : !f('rideauOuvert') ? (f('chaiseVue') ? 'trembler' : 'espion') : !f('hublotPalier') ? 'rond' : !f('hublotHaut') ? 'remonter' : !f('hublotMis') ? 'traverser' : !f('chaussureMise') ? 'lourd' : 'essorer';      // acte 3
    const ordre = { bain: [bain, palier, salon], salon: [salon, palier, bain], palier: [palier, bain, salon] }[etat.piste] || [palier, bain, salon];
    return ordre.find(Boolean) || 'suite';      // on aide sur la dernière pièce visitée
  }
  if (f('loirReveille')) return 'fini';
  if (f('loirSorti')) return 'rendort';
  if (f('courant')) return 'fondre2';
  if (f('panne')) return f('casqueVu') ? a('cocotte') ? 'skate' : 'casque' : f('disjoncteurVu') ? 'elan' : 'panne';
  if (!f('reveilMarche')) return a('pile') ? 'sonner' : a('cintre') ? 'crochet' : 'pile';
  if (!f('loirVu')) return a('bille') ? 'lacher' : 'bille';
  if (!f('fromagePose') && !a('raclette')) return f('codeTrouve') ? (f('canardDonne') ? 'cave' : 'gardien') : 'code';
  if (!f('secheVu')) return 'seche';
  return 'fondre';
}
// Deux indices par étape : le premier fait réfléchir, le second aide vraiment. Cacahouète ne lâche le morceau que si on insiste.
const INDICES = {
  bagheera: {
    pile: ['Un gros chat roux est assis pile devant le trou qui ronfle. Coïncidence ? Il ne bouge que pour une seule chose. Le bruit du matin.', 'Le réveil est muet depuis ta claque. Quelque chose de rond en est sorti. Et ici, tout ce qui est rond finit du même côté.'],
    crochet: ['Tu as un crochet. Cherche un endroit trop bas, trop sombre et trop poussiéreux pour ton bras.', 'Le fauteuil bleu cache quelque chose. Les fauteuils cachent toujours quelque chose.'],
    sonner: ['Tu as la pile. Le réveil a un trou de la même forme. Je te laisse conclure.'],
    bille: ['Le trou est libre. Envoie-lui un messager. Petit. Rond. Discret.', 'Moi, je chercherais du côté de la dînette. On cuisine toujours quelque chose de louche, là-dedans.'],
    lacher: ['Tu as l’objet rond. Tu as la pente. Le sol attend, petite.'],
    code: ['Le dormeur réclame du fromage. Je connais une planque. En bas. Froide. Vitrée. Verrouillée.', 'Lis bien le mot de ton père. Jusqu’au bout. Les gens importants cachent tout dans la dernière phrase.'],
    gardien: ['Tu as ouvert le coffre, mais il y a un témoin. Roux. Affamé. Il faut lui donner une occupation.', 'Il réclame toujours la même chose. « Un truc mou. » Il y en a un dans la salle de bain. Il flotte.'],
    cave: ['La voie est libre. Sers-toi avant qu’il ait fini sa mousse.'],
    seche: ['Un fromage froid ne parle pas. Il faut le faire transpirer.', 'Dans la salle de bain, on souffle du chaud sur les têtes mouillées. Si ton bras est trop court, prends-en un autre.'],
    fondre: ['Le fromage. La chaleur. Le trou. Réunis-les tous les trois, et quelqu’un passera aux aveux.'],
    panne: ['Plus de lumière. Quelque part, un levier est tombé. Dans cette maison, les leviers vivent près des escaliers.'],
    elan: ['Trop haut, dis-tu ? Alors il te faut de la vitesse. Cette maison penche, petite. Profites-en.', 'J’ai vu une planche à roulettes, en bas de l’escalier. Je dis ça, je ne dis rien.'],
    casque: ['Ton père a raison, pour le casque. Regarde le mien. Il te faut quelque chose de rond, de dur, et de ta taille.', 'La dînette, petite. On y revient toujours.'],
    skate: ['Tu as le casque. Tu as la planche. Je préfère ne pas regarder.'],
    fondre2: ['La lumière est revenue, et ton père ne consomme plus rien. C’est le moment de finir cette raclette.'],
    rendort: ['Le témoin s’endort au moment d’avouer. Classique. Il lui faut un bruit insupportable.', 'Tu connais un bruit insupportable. Il te réveille tous les matins à la même heure.'],
    fini: ['Un dahu... Je savais qu’il y avait un animal là-dessous. Il y a toujours un animal.'],
    acte2: ['Le dahu a forcément laissé une piste. Commence par le palier, petite. Toutes les pistes de cette maison passent par là.'],
    livres: ['« Un dans les livres. » Dans une bibliothèque, cherche celui qui ne fait pas comme les autres.', 'Avec la pente, tous les livres ont glissé du même côté. Presque tous. Lève les yeux.'],
    haut: ['Trop haut ? Il te faut une marche de plus. La salle de jeu en a une qui ne sert à rien.', 'Un petit tabouret, au bord de la salle de jeu. Attrape-le depuis l’escalier.'],
    grimper: ['Tu as ta marche. Pose-la devant les livres, et prends de la hauteur. Au sens propre.'],
    eau: ['« Un dans l’eau. » La porte de la salle de bain a glissé. Les traces les plus intéressantes ne sont pas par terre.', 'Regarde bien le miroir, petite. Quelqu’un y a laissé son écriture.'],
    vapeur: ['Un message invisible sur un miroir. Du travail de professionnel. Il apparaît quand la pièce transpire.', 'De l’eau chaude, petite. Beaucoup. Et de la vapeur partout.'],
    avaler: ['Quelque chose avale ta vapeur. Ferme-lui la bouche. De loin, puisque c’est haut.', 'Trop haut pour toi, mais pas pour une chose qu’on lance. Une chose molle. Regarde ce qui sèche sur le radiateur.'],
    mouiller: ['Une serviette sèche, ça plane. J’ai mené l’expérience. Il faut qu’elle soit lourde, et qu’elle colle.', 'De l’eau, petite. La baignoire en a plein.'],
    boucher: ['Une serviette trempée. Une bouche d’aération. Vise bien. Je recule de trois mètres.'],
    buee: ['La bouche est fermée. Fais couler l’eau chaude, et laisse parler le miroir.'],
    robinet: ['Quatre lettres. Deux boutons, un rouge et un bleu. Le C n’est pas pour « chat », hélas.', 'C comme chaud. F comme froid. Tourne les boutons dans l’ordre du miroir, petite.'],
    poussiere: ['« Un dans la poussière. » Descends au salon. La poussière aime les endroits où l’on ne passe jamais l’aspirateur.', 'Sous le canapé, petite. J’y ai vu deux yeux. Ce n’étaient pas les miens.'],
    biscuit: ['Ton témoin est affamé. Trouve-lui quelque chose de sec et de vieux. Fouille les poches des manteaux, au palier.'],
    casser: ['Un biscuit trop dur, un témoin sans dents. Il faut passer à la méthode forte.', 'Pose le biscuit sur l’îlot de la cuisine. Et frappe avec ce qu’il y a de plus lourd au mur.'],
    appat: ['Tu as les miettes. Sème-les devant le canapé. Puis, ne bouge plus.'],
    ballon: ['Il fuit les mains. Il te faut quelque chose qui attire la poussière sans la toucher. Regarde au plafond du salon.', 'Le ballon. Sa ficelle pend. Et dans la cuisine, il y a une louche avec un crochet.'],
    frotter: ['Un ballon seul n’attire personne. Frotte-le sur une fourrure. Une grosse. Pas la mienne.'],
    coller: ['Le ballon crépite. Approche-le du mouton. La science fera le reste.'],
    suite: ['Tu as les trois morceaux, petite. Mets-les les uns sur les autres. Et tiens-toi au mur.'],
    monter: ['Le suspect est tombé au milieu des jouets. Monte à la salle de jeu, petite. Par le palier.', 'L’escalier ne te laisse passer que s’il penche à gauche. Et la pente, c’est toi qui la tiens. Bouton rouge.'],
    espion: ['Une porte fermée, ça ne s’ouvre pas. Ça s’étudie. Il y a toujours une petite fenêtre quelque part.', 'Le store de la chambre a des lames. Les lames pendent. Fais pencher la maison à gauche, et regarde au travers.'],
    trembler: ['Cette chaise a un ennemi : les vibrations. Cherche ce qui vibre, derrière le rideau rouge de la salle de jeu.'],
    rond: ['La machine a perdu son hublot. Rond, solide, étanche. Tu en croises un chaque fois que tu descends de ta chambre.', 'Le hublot du couloir. Trop lourd à porter, petite. Mais ce qui est rond, ça roule. Fais pencher à droite.'],
    remonter: ['Ton hublot attend au palier. Une maison qui penche dans l’autre sens, et il changera d’avis.', 'Va au palier, et appuie sur le bouton rouge. Il prendra l’escalier. Ne me demande pas comment.'],
    traverser: ['Le hublot est en haut, à gauche. La machine est à droite. Tu as une télécommande. Je ne vais pas te faire un dessin.'],
    lourd: ['Ton père a écrit ce qu’il ne faut surtout pas mettre dans la machine. C’est ce qu’on appelle une recette.', 'Une chaussure de rando, petite. Il en traîne une au palier, sous les manteaux.'],
    essorer: ['Tout est prêt. Choisis bien ton moment. Un dahu debout tient sa chaise. Un dahu couché tient le parquet.', 'Penche à gauche, qu’il tombe. Puis l’essorage, 1400 tours. Et bouche-toi les oreilles.'],
    vedette: ['Le suspect s’est enfermé dans un placard. Il a un point faible, petite. Ils en ont tous un. Fais-le parler de lui.', 'Il rêve d’un journaliste. Ton père lit « Cornes et Montagnes », à côté de son lit. Va voir qui signe les photos.'],
    grimer: ['Un reporter dont on ne voit que la moustache. Tu n’as pas besoin du reporter. Tu as besoin de la moustache.', 'La commode de la salle de jeu. Les déguisements. Ne prends pas la tortue.'],
    reporter: ['Montre-lui la moustache. Mais attends qu’il soit debout. La presse, ça se reçoit debout. Donc, la pente à droite.'],
    laine: ['Il veut du chic, au cou. En laine. Il y a un tiroir coincé dans la commode de ton père. Coincé d’un seul côté.', 'Fais pencher la maison à droite. Le tiroir s’ouvrira tout seul. Prends l’écharpe.'],
    habiller: ['Donne-lui l’écharpe. Un cou ne porte pas deux choses à la fois. Tu vois où je veux en venir.'],
    boite: ['Pas de photo sans appareil. Derrière le rideau rouge de la salle de jeu, il y a une étagère. Sur l’étagère, un carton.'],
    flash: ['Il ne quitte pas la clé des yeux. Alors occupe-toi de ses yeux. Un bon flash, en pleine face.'],
    secouer: ['Il n’y voit plus rien. La clé ne tient qu’à une ficelle. Bouton rouge, petite. Et ouvre bien les mains.'],
    aplat: ['Tu as la clé. Il y a une serrure sur ta télécommande. Même moi, là, je n’ai plus rien à ajouter.', 'Touche la clé, puis la télécommande. Et fais-le devant lui, dans la chambre de ton père. Pour le plaisir.'],
    sortir: ['La machine est au jardin. La porte du salon est ouverte. Prends ton manteau, petite. Métaphoriquement.'],
    jarre: ['Rita garde le chemin. On ne passe pas devant Rita. Mais une jarre qui aboie, ça, c’est une piste.', 'Regarde dans la grande jarre, sur la terrasse. Rita a peur d’une seule chose au monde. Elle est coincée dedans.'],
    laver: ['Un chien dans une jarre. Tirer ne suffit pas. C’est un bouchon, petite. Un bouchon qui remue la queue.', 'Il faut que ça glisse. Il y a un flacon de savon sur le lavabo de la salle de bain.'],
    tirer: ['Tu as le savon. Il y a un chien à savonner. Je reste loin de cette enquête.'],
    pre: ['Rita a pris de la hauteur. Le chemin du pré est libre. Sur la terrasse, tout à gauche.'],
    manche: ['Ce dahu ne se retourne jamais. La légende dit : s’il entend du bruit derrière lui, il se retourne. Et il roule. Regarde le carillon.', 'Le carillon est bouché, et trop haut. Il te faut un râteau. Ce chien rapporte tout ce qu’on lui demande. Enfin, presque.'],
    ressemble: ['Tu demandes un râteau, il rapporte un gâteau. Il confond les mots qui se ressemblent. Réfléchis à l’envers.', 'Demande-lui un GÂTEAU, petite.'],
    ratisser: ['Si le dahu se retourne, il roulera jusqu’en bas. Tu ne veux pas qu’il se casse une corne. Prévois du mou.', 'Les feuilles mortes, à droite, près de la terrasse. Avec le râteau, fais un gros tas.'],
    boucher4: ['Quelqu’un a bâillonné le carillon. Avec les chaussettes de ton père. Un crime dans le crime.', 'Passe le râteau dans les tubes du carillon. Les chaussettes tomberont.'],
    cloches: ['Le tas est prêt. Le carillon est libre. Il est derrière lui. Je me bouche les oreilles.', 'Fais sonner le carillon, petite. Un bon coup de maillet.'],
    maillet: ['Un carillon sans maillet, c’est une porte sans sonnette. Ton père en avait un gros, en bois. Il a disparu cette nuit.', 'Des traces de sabots devant mon bureau. Jette un œil par la chatière de la chaufferie, petite.'],
    souris: ['Le maillet est au fond de mon bureau. Moi, je ne porte pas les pièces à conviction. Trouve quelqu’un de mou.', 'Il te faut un chat. Pas moi. L’autre. Parle à Cacahouète. Et que les étoiles nous gardent.'],
    ecouter: ['Il est tombé dans le mou. C’est le moment de l’interroger. Doucement. Les coupables ont souvent une raison.'],
    chausser: ['Deux pattes trop courtes. Tu transportes une chaussure de rando rétrécie depuis ce matin. Je dis ça, je ne dis rien.', 'Donne-lui la chaussure de rando.'],
    deuxieme: ['Il reste une patte trop courte. Il faut du rond, du solide, du petit. Tu l’as déjà porté sur la tête.', 'Essaie ta cocotte de dînette.'],
    rembourrer: ['La cocotte est trop grande. Il faut la rembourrer. Avec du tissu volé, par exemple.', 'Mets les chaussettes dans la cocotte, dans tes poches. Touche l’une, puis l’autre.'],
    douillet: ['Une cocotte à chaussettes. J’aurai tout vu. Donne-la-lui, petite. Qu’on en finisse avec dignité.'],
  },
  cacahouete: {
    pile: ['Je suis TRÈS bien, ici. Je ne bouge pas. Sauf si ça sonne. Quand ça sonne, c’est les croquettes.', 'Ce matin, un truc vert a roulé jusque sous le fauteuil bleu. J’ai voulu le goûter. Mon ventre ne passait pas.'],
    crochet: ['Oh, un crochet ! Moi, je gratterais sous le fauteuil avec. Il y a un truc vert. Et un vieux biscuit.'],
    sonner: ['Tu ne vas pas remettre la pile dans le réveil, hein ? Parce que si ça sonne, je COURS.'],
    bille: ['J’ai léché une bille, hier. Zéro goût. Elle était dans un truc rond. Orange. À pois.', 'La cocotte ! Sur la commode ! Deux sur dix, la bille. La cocotte, quatre.'],
    lacher: ['Pose la bille PAR TERRE, dans ta chambre ! Elle ira voir le petit monsieur du trou.'],
    code: ['Je monte la garde ! Ça sent la raclette, derrière cette vitre.', 'Papa tape le code en marmonnant « deux, quatre... ». Moi, je connais l’heure de ton réveil. C’est pareil, mais dans l’autre sens.'],
    gardien: ['Ouvre ! Ouvre ! Je ne toucherai à rien ! Enfin, à rien de ce qui restera.', 'Je pourrais m’en aller... si j’avais un truc mou. Très mou. Un truc jaune de la baignoire, par exemple.'],
    cave: ['Bulle. Pardon. Je voulais dire : vas-y, je ne regarde pas. Bulle.'],
    seche: ['Dans la salle de bain, il y a une machine rose qui souffle du chaud. Mais elle est loin, loin.', 'Attrape-la avec ton bras en métal ! Celui avec le crochet !'],
    fondre: ['La raclette, ça se mange chaud. Même les loirs le savent.', 'Pose-la devant le trou, et souffle dessus avec la machine rose ! Et après on partage. Hein ? Hein ?'],
    panne: ['Il fait nuit ? On dîne ? ... Ah, non. C’est la boîte avec le levier rouge qui a fait CLAC. Là-haut, sur le mur.'],
    elan: ['Moi, quand c’est trop haut, je cours et je saute. Et je me rate. Mais je vais VITE.', 'Prends la planche qui roule ! La maison penche, ça descend tout seul !'],
    casque: ['Un casque ? Mets un truc sur ta tête. Moi, une fois, j’ai mis une cocotte. C’était pour lécher le fond.'],
    skate: ['VAS-Y ! Je compte les points !'],
    fondre2: ['Le courant est revenu ! Retourne faire fondre le fromage, avant que papa rallume tout !'],
    rendort: ['Il dort encore ? Moi aussi, je dors tout le temps. Sauf quand ça sonne.', 'Ramène-lui ton réveil ! Mais préviens-moi avant. Que je m’étire.'],
    fini: ['Il a TOUT mangé. Le loir. Tout. Je ne pleure pas, j’ai une miette dans l’œil.'],
    acte2: ['Il y a eu un BZZZ au palier ! Une machine qui crache des feuilles ! Ça se mange, les feuilles ?'],
    livres: ['Papa a plein de livres. Aucun ne se mange. Sauf peut-être le violet, tout en haut. Il penche bizarre.', 'Le livre violet ! Tout en haut ! Il penche dans l’autre sens. Comme moi après le dîner.'],
    haut: ['Moi, pour monter haut, je saute. Toi, tu sautes mal. Prends le petit tabouret de la salle de jeu !'],
    grimper: ['Pose le tabouret devant la bibliothèque, et monte dessus ! Je te tiens. Enfin non. Mais je regarde.'],
    eau: ['Va voir la salle de bain ! Il y a un miroir avec des gribouillis. J’ai voulu les lécher. Trop haut.'],
    vapeur: ['Quand tu prends ta douche, le miroir devient tout blanc. Et moi, je deviens tout frisé.', 'Tourne le bouton ROUGE de la baignoire ! Le bleu, c’est pour les gens tristes.'],
    avaler: ['Le trou du mur a mangé ta fumée ? Le goinfre ! Moi, je lui lancerais un truc dans la bouche.', 'La serviette VERTE ! Sur le radiateur ! Elle est molle, elle est moche, elle est parfaite !'],
    mouiller: ['Mouille-la ! Moi, quand je suis mouillé, je pèse trois fois plus. Et je colle.', 'Mets la serviette sous le robinet de la baignoire ! Sans moi !'],
    boucher: ['Lance la serviette mouillée sur le trou qui mange la fumée ! SPLOTCH !'],
    buee: ['Remets de l’eau chaude ! Bouton rouge ! Je veux voir la pièce disparaître !'],
    robinet: ['C, F, F, C ? Facile. Croquettes, fromage, fromage, croquettes. C’est mon menu du mardi.', 'Ah, pour un ROBINET ? Alors chaud, froid, froid, chaud. C’est moins nourrissant.'],
    poussiere: ['La poussière ? Il y en a partout où je dors ! Surtout au salon !', 'Sous le canapé du salon, il y a quelqu’un qui éternue. Ce n’est pas moi. Moi, je suis dessus.'],
    biscuit: ['Il a faim ? Papa cache un biscuit dans son manteau, au palier ! Je ne peux pas l’atteindre. J’ai essayé. Beaucoup.'],
    casser: ['Tu vas TAPER sur un biscuit ? Fais-le sur l’îlot. Comme ça, les miettes restent en l’air. Plus facile à lécher.', 'Prends la poêle ! La lourde ! Et BONG ! Et appelle-moi !'],
    appat: ['Mets les miettes devant le canapé. Et garde m’en une. Deux. Garde-les toutes.'],
    ballon: ['Il y a un ballon au plafond du salon ! J’ai sauté pour l’attraper. J’ai attrapé le sapin.', 'Attrape la ficelle avec la louche ! Celle qui a un crochet !'],
    frotter: ['Tu as un ballon ? Frotte-le sur moi ! Ça gratouille ! Et après, je fais des étincelles !'],
    coller: ['Le ballon attire la poussière ! Il m’a déjà pris trois poils. Va voir ton mouton !'],
    suite: ['Trois morceaux ! Comme un puzzle ! Assemble-les ! Assemble-les ! Assemble-les !'],
    monter: ['Le dahu est tombé dans les jouets ! J’ai tout entendu ! Ça a fait BADABOUM ! C’est en haut, après le palier !', 'L’escalier glisse ? Appuie sur le bouton rouge de ta boîte ! Moi, quand c’est rouge, j’appuie.'],
    espion: ['Moi, quand une porte est fermée, je miaule deux heures. Ou alors, je regarde par la petite fenêtre, au-dessus du meuble blanc.', 'Le store se ferme quand ça penche à droite ! Et il s’ouvre quand ça penche à gauche ! Comme ma bouche !'],
    trembler: ['Derrière le rideau rouge, il y a un monstre blanc. Il mange les chaussettes et il fait VROUM. Je ne l’aime pas.'],
    rond: ['Le monstre blanc n’a plus de couvercle ? Il y en a un ici, au-dessus du fromage ! Ce n’est pas un hublot, c’est un beignet en fer.', 'Pousse le beignet quand la maison penche à droite ! Il va ROULER ! Et préviens-moi, que je le rattrape !'],
    remonter: ['Mon beignet est au palier ! Penche dans l’autre sens, et il remonte l’escalier. Les beignets, ça monte.'],
    traverser: ['Penche à droite, dans la salle de jeu ! Et SCHLOP, le beignet dans le trou !'],
    lourd: ['Papa a mis une chaussure dans la machine, une fois. J’ai eu peur pendant une semaine. Enfin, jusqu’au dîner.', 'Il y a une grosse chaussure au palier ! Elle sent le fromage ! C’est comme ça que je l’ai trouvée.'],
    essorer: ['Il faut que le cornu soit PAR TERRE ! Bouton rouge d’abord ! Et après, 1400 tours ! Moi, je serai sous le lit.'],
    vedette: ['Le cornu est dans le placard ? Dis-lui qu’il est beau ! Moi, quand on me dit que je suis beau, je viens tout de suite.', 'Papa a un journal avec une chèvre dessus, à côté de son lit ! Je me suis assis dessus. Il est confortable.'],
    grimer: ['La moustache ? Elle est dans la commode aux déguisements, dans la salle de jeu ! Je l’ai prise pour une souris. Deux fois.'],
    reporter: ['Mets la moustache et va dire bonjour au rideau à cornes ! Mais d’abord, bouton bleu, pour qu’il soit debout !'],
    laine: ['Il y a un long poisson rayé dans le tiroir de papa ! Le tiroir s’ouvre quand ça penche à droite ! Bouton bleu !'],
    habiller: ['Mets-lui le long poisson autour du cou ! Il va enlever son collier !'],
    boite: ['La boîte qui fait FLASH ? Elle est dans le carton, sur l’étagère, à côté du monstre blanc qui mange les chaussettes !'],
    flash: ['Fais FLASH dans ses yeux ! Moi, la dernière fois, j’ai vu des croquettes voler pendant une heure.'],
    secouer: ['Il ne voit plus rien ? Bouton rouge ! Bouton rouge ! Tout va tomber, même la clé !'],
    aplat: ['Mets la clé dans ta boîte à boutons ! Devant le cornu ! Je veux tout savoir après !'],
    sortir: ['Il y a une marmite GÉANTE dans le jardin ?! Vas-y par la porte du salon ! Et garde-moi une place !'],
    jarre: ['Rita a peur de Tao ! Tao, c’est le chien qui fait des bisous ! Il était dans le coin, ce matin.', 'La grande jarre, dehors ! Elle aboie ! Je croyais que c’était normal !'],
    laver: ['Il est coincé ? Moi, quand je suis coincé, papa me met du savon. C’est arrivé souvent.', 'Sur le lavabo ! Il y a un flacon vert ! Je n’y ai PAS goûté. Pas beaucoup.'],
    tirer: ['Savonne Tao ! Il va adorer ! Il adore TOUT !'],
    pre: ['Rita est dans l’arbre ! Cours ! Le chemin, à gauche !'],
    manche: ['Il a mis des chaussettes dans le carillon ! Je l’ai vu ! Il a peur des bruits derrière lui !', 'Il te faut un truc long avec des dents. Un râteau ! Demande à Tao ! Il rapporte plein de choses ! Même moi !'],
    ressemble: ['Tu as dit râteau, il a rapporté un gâteau ?! C’est le MEILLEUR chien du monde !', 'Et si tu demandes un gâteau, il rapporte quoi ? Essaie !'],
    ratisser: ['Les feuilles, par là, à droite ! Fais un tas ! Un ÉNORME tas ! Et après, on saute !'],
    boucher4: ['Les chaussettes sont dans les tubes ! Gratte-les avec le râteau ! Garde-moi la bleue !'],
    cloches: ['Fais DONG ! Fais DONG dans son dos ! J’ai déjà les pattes sur les oreilles !'],
    maillet: ['Le carillon fait « ting » ! C’est tout petit, « ting » ! Il faut TAPER dessus !', 'Le monsieur à cornes a poussé un gros truc par la chatière ! La petite porte, en bas de la chaufferie !'],
    souris: ['Moi, je passe PARTOUT ! Demande-moi ! Demande-moi ! C’était quoi, la question ?'],
    ecouter: ['Il est tout triste, le cornu. Va lui parler. Moi, quand je suis triste, je mange. Ou on me parle. Mais surtout, je mange.'],
    chausser: ['Il a deux petites pattes ! Comme des tabourets ratés ! Mets-lui ta petite chaussure !'],
    deuxieme: ['Il lui faut une autre chaussure ! Ronde ! Comme une casserole ! Comme TA casserole ! Celle à pois !'],
    rembourrer: ['La cocotte fait ding ding ? Mets un truc mou dedans ! Des chaussettes ! Dans ta poche, mélange-les !'],
    douillet: ['Donne-lui la cocotte aux chaussettes ! Vite ! Avant que je la goûte !'],
  },
};
function indice(chat) {
  const e = etape(), l = INDICES[chat][e]; etat.indices = etat.indices || {}; const c = chat[0] + e, n = etat.indices[c] || 0;
  etat.indices[c] = n + 1; return l[Math.min(n, l.length - 1)];
}

async function parlerBagheera() {
  Son.miaou('noir');
  await conversation(['bagheera', hasard(['Petite.', 'Je t’attendais. J’attends toujours quelqu’un. C’est le métier.', 'Ferme la porte. Les murs écoutent. Celui-là, surtout, ronfle.'])]);
  for (;;) {
    const c = await choisir(['Tu as un indice ?', 'Qu’est-ce qui se passe, ici ?', 'Pourquoi tu portes un chapeau ?', 'Rien, continue à être mystérieux.']);
    if (c === 0) await conversation(['bagheera', indice('bagheera')]);
    else if (c === 1) await conversation(['bagheera', 'Il était 7 h 42. La maison a fait BOUM. Puis elle a penché.'], ['albane', 'Ça, je sais. J’étais dedans.'], ['bagheera', 'Moi aussi. C’est ce qui fait de nous des suspects.']);
    else if (c === 2) await conversation(['bagheera', 'Sous ce chapeau, il y a des secrets.'], ['albane', 'Il y a surtout tes oreilles qui dépassent.'], ['bagheera', 'Ce sont des secrets qui dépassent.']);
    else { await conversation(['bagheera', 'Je n’ai jamais arrêté.']); return; }
  }
}
async function parlerCacahouete() {
  Son.miaou('roux');
  const bulles = f('canardDonne');
  await conversation(['cacahouete', bulles ? hasard(['Bulle. Salut. Bulle.', 'Il n’a plus beaucoup de goût. Mais il a du caractère.']) : hasard(['Salut ! On mange ?', 'Albane ! Albane ! Albane ! ... J’ai oublié.', 'J’ai pas touché à la plante. Laquelle ? Aucune.'])]);
  for (;;) {
    const c = await choisir(['Tu sais quelque chose ?', 'Tu n’as pas peur, dans une maison qui penche ?', etat.salle === 'pre' ? 'Tu fais quoi, devant cette marmite ?' : f('reveilMarche') ? 'Tu fais quoi, dans ce couloir ?' : 'Tu peux te pousser du trou ?', 'À tout à l’heure, Cacahouète.']);
    if (c === 0) { await conversation(['cacahouete', 'Moi ? Non, rien du tout.'], ['cacahouete', indice('cacahouete')], ['albane', 'Merci, Cacahouète.'], ['cacahouete', 'De quoi ? J’ai rien dit !']); }
    else if (c === 1) await conversation(['cacahouete', 'C’est super ! Les croquettes viennent à moi toutes seules.']);
    else if (c === 2 && etat.salle === 'pre') await conversation(['cacahouete', 'Il y a soixante litres de fondue là-dedans. J’attends l’accident.'], ['albane', 'Il n’y aura pas d’accident.'], ['cacahouete', 'On peut rêver.']);
    else if (c === 2 && f('reveilMarche')) await conversation(['cacahouete', 'Ça a sonné, alors j’ai couru. Mais la gamelle est en bas, et l’escalier penche.'], ['cacahouete', 'Alors j’attends qu’elle monte.']);
    else if (c === 2) await conversation(['cacahouete', 'Non ! Il sort un petit vent chaud de là. Ça sent la noisette et la vieille chaussette.'], ['albane', 'Il va falloir une très bonne raison pour le faire bouger.']);
    else { await conversation(['cacahouete', 'Ramène un truc ! N’importe quoi ! Un truc mou !']); return; }
  }
}

// ------------------------------------------------------------------ énigme 1 : le réveil muet et le gros chat
async function chercherSousFauteuil(id) {
  if (f('pilePrise')) return alb('Il ne reste que le biscuit. On se regarde. Je le laisse.');
  hero.pose = 'baisse'; await attendre(500);
  if (id !== 'cintre') { drapeau('dessousVu'); await alb('Je me baisse... Il y a un truc vert qui brille, tout au fond.', 'baisse'); return alb('Mais mon bras est trop court. Il me faudrait un bras plus long. Et plus maigre.'); }
  await alb('Je pêche... je pêche... ça mord !', 'baisse'); Son.fouille(); await attendre(500);
  drapeau('pilePrise'); await gagner('pile');
  await conversation(['albane', 'Une pile ! Et un biscuit. Je ne prends que la pile.']); rangerCintre();
}
function rangerCintre() { if (f('pilePrise') && f('secheVu')) perdre('cintre'); }
async function faireSonner() {
  perdre('pile'); await alb('Une pile neuve... enfin, une pile poussiéreuse. Et on appuie !');
  jeu.sonne = true; const t = setInterval(() => Son.reveil(), 900); Son.reveil(); await attendre(1300);
  jeu.focus = 400; await dire('cacahouete', 'CROQUETTES !!!');
  drapeau('reveilMarche'); jeu.fuite = jeu.t; Son.fuite();
  await attendre(600); jeu.focus = 250; await attendre(1400); Son.porte(); clearInterval(t); jeu.sonne = false; jeu.focus = null; await attendre(400);
  await conversation(['albane', 'Je n’ai jamais vu autant de chat aller aussi vite.'], ['bagheera', 'La voie est libre, petite. Le trou n’a plus de bouchon.']);
}

// ------------------------------------------------------------------ énigme 2 : la bille
async function lacherBille() {
  if (etat.salle !== 'chambre') return alb('Pas ici.');
  if (f('loirVu')) return;
  hero.dir = hero.x > 470 ? -1 : 1; await alb('Voyons de quel côté cette maison penche VRAIMENT.', 'pense');
  const bouchon = !f('reveilMarche');
  if (bouchon && hero.x > 400) await allerVers(380, 194);
  hero.pose = 'baisse'; hero.dir = 1; await attendre(350); perdre('bille');
  const e = { type: 'bille', x: hero.x + 22 * hero.dir, y: hero.y - 4, v: 15, t0: jeu.t, duree: 60 };
  const x0 = e.x, y0 = e.y, x1 = bouchon ? 430 : 496, y1 = bouchon ? 196 : 166;
  e.dessin = g => { g.save(); g.translate(Math.round(e.x - jeu.camX), Math.round(e.y)); g.rotate(Math.round(e.x / 5) * Math.PI / 4); g.drawImage(img['bille-petite'], -4, -4); g.restore(); };
  jeu.effets.push(e); let son = 0, av = jeu.t;
  await new Promise(fin => {
    const pas = () => {
      const dt = Math.min(0.05, jeu.t - av); av = jeu.t;
      const s = x1 > e.x ? 1 : -1; e.v = Math.min(125, e.v + 54 * dt); e.x += s * e.v * dt; jeu.focus = e.x;
      const u = borne((e.x - x0) / ((x1 - x0) || 1), 0, 1); e.y = y0 + (y1 - y0) * Math.max(0, (u - 0.6) / 0.4);
      if (++son % 4 === 0) Son.bille();
      if (Math.abs(e.x - x1) < 4) { jeu.effets = jeu.effets.filter(z => z !== e); fin(); } else setTimeout(pas, 16);
    }; pas();
  });
  hero.pose = 'face';
  if (bouchon) {
    Son.toc(); await attendre(300);
    await conversation(['cacahouete', 'OH ! Une bille ! ... Ah, non, je la connais. Deux sur dix. Je te la rends.']); await gagner('bille');
    return alb('Elle roulait droit vers le trou. Mais il y a un gros chat dans le passage.');
  }
  Son.toc(); await attendre(500);
  Son.loir(); await dire('trou', 'AÏE !'); await attendre(300);
  await conversation(['trou', 'Qui a fait ÇA ? ... Mmmh... Revenez au printemps.'], ['trou', 'Ou alors... avec une raclette... bien fondue... zzz...']);
  drapeau('loirVu'); await dire('cacahouete', 'RACLETTE ?! Quelqu’un a dit RACLETTE ?!'); await attendre(300);
  Son.ronfle(); jeu.focus = null; await allerVers(440, 194); hero.dir = 1;
  await conversation(['albane', 'Il y a un LOIR dans mon mur !'], ['albane', 'S’il vit là-dedans, il a forcément vu ce qui s’est passé cette nuit.'], ['albane', 'Pour le réveiller, il faut une raclette bien fondue. C’est noté.', 'pense']);
}
// ------------------------------------------------------------------ énigme 3 : la cave et son gardien
async function ouvrirCave() {
  if (f('racletteOk')) return alb('J’ai pris tout ce qu’il fallait. Le reste, c’est pour les urgences.');
  if (!f('codeTrouve')) {
    await alb('Trois chiffres. À moi de jouer.', 'pense');
    const ok = await demanderCode('247');
    if (!ok) return alb(jeu.essai742 ? '7, 4, 2 ne marche pas. J’ai dû lire le mot trop vite.' : f('codeVu') ? 'Je devrais relire le mot de papa. En entier.' : 'Il me faudrait un indice. Je devrais mieux regarder ce cadenas.');
    drapeau('codeTrouve'); await alb('2, 4, 7. 7:42 à l’envers. Papa, tu me sous-estimes.', 'gagne');
  }
  if (!f('loirVu')) {                      // sans le loir, pas de raison de se servir : l'énigme du gardien reste entière
    await alb('Du FROMAGE ! Dans la cave à VIN ! Je le SAVAIS.', 'surprise');
    return alb('Papa compte les tranches. Je ne toucherai à rien sans une très bonne excuse.', 'croise');
  }
  if (!f('canardDonne')) {
    await conversation(['cacahouete', 'C’est ouvert ? C’est OUVERT ?'], ['albane', 'Non non ! C’est... un placard. À légumes.'], ['cacahouete', 'Je ne bouge pas. J’ai confiance.'], ['albane', 'Si j’ouvre devant lui, il n’en restera que l’odeur. Il faut l’occuper.', 'pense']);
    return;
  }
  drapeau('caveOuverte'); drapeau('racletteOk'); await gagner('raclette');
  await alb('Une raclette ! « Absolument aucun fromage », hein, papa ?', 'gagne');
}
// ------------------------------------------------------------------ énigme 4 : la salle de bain
async function fouillerBain(id) {
  const n = (f('bras') || 0) + 1;
  if (id === 'cintre') {
    if (f('secheVu')) return alb('J’ai déjà pêché tout ce qu’il y avait à pêcher.');
    await alb('Avec un crochet, maintenant. C’est de la pêche au gros.', 'tend'); Son.fouille(); await attendre(600);
    drapeau('secheVu'); await gagner('seche'); await alb('Le sèche-cheveux ! Celui qui fait sauter les plombs. Parfait.'); return rangerCintre();
  }
  if (n === 1) { drapeau('bras', 1); await alb('Je passe le bras et j’attrape...', 'tend'); Son.fouille(); await attendre(500); return conversation(['albane', 'La brosse des toilettes.', 'surprise'], ['albane', 'Je la remets. Cette conversation n’a jamais eu lieu.']); }
  if (n === 2) { drapeau('bras', 2); await alb('Deuxième essai. J’attrape...', 'tend'); Son.fouille(); await attendre(500); Son.canard(); await gagner('canard'); return alb('Un canard en mousse ! Il n’a pas l’air content. On dirait que je le dérange.'); }
  if (f('secheVu')) return alb('J’ai assez fouillé. La prochaine fois, c’est le siphon qui me serre la main.');
  await alb('Je touche un truc lisse... avec un fil... rose ! Mais je n’arrive pas à l’attraper.', 'tend');
  await alb(a('cintre') ? 'Si seulement mon bras avait un crochet au bout...' : 'Il me manque vingt centimètres de bras.');
}
// ------------------------------------------------------------------ énigme 5 : la raclette fondue, et les plombs
async function poserRaclette() {
  if (!f('loirVu')) return alb('Je ne vais pas gâcher une raclette pour un trou. Il me faudrait une bonne raison.');
  hero.pose = 'baisse'; await attendre(350); perdre('raclette'); drapeau('fromagePose'); await alb('Et voilà. Servi devant la porte.'); Son.ronfle(); await attendre(700);
  await conversation(['trou', 'Mmmh... froide... zéro étoile... zzz...'], ['albane', 'Il est difficile, en plus. Il faut la faire FONDRE.']);
}
function souffler(D, fonte) {            // le sèche-cheveux en action
  const e = { type: 'seche', t0: jeu.t, duree: D + 0.1 };
  e.dessin = (g, t) => {
    const x = Math.round(hero.x - jeu.camX) + 38, y = Math.round(hero.y - 62);
    g.fillStyle = '#ffd9a0'; for (let i = 0; i < 12; i++) { const u = (t * 2 + i / 12) % 1; g.fillRect(Math.round(x + u * 22), Math.round(y + (i % 4) * 3 + u * u * 42), 3, 1); }
    const m = Math.min(1, t / fonte); g.fillStyle = '#ffe45c'; g.fillRect(Math.round(492 - jeu.camX - m * 12), 184, Math.round(6 + m * 24), 2); for (let i = 0; i < 5; i++) g.fillRect(Math.round(487 - jeu.camX + i * 5), 178, 2, Math.round(m * (5 + (i * 7) % 4)));
    g.fillStyle = '#e8ff8a'; for (let i = 0; i < 12; i++) { const u = (t * 0.5 + i / 12) % 1; if (u < m) g.fillRect(Math.round(496 - jeu.camX + Math.sin(u * 9 + i) * 8), Math.round(164 - u * 46), 2, 2); }
  };
  jeu.effets.push(e); Son.souffle(D); return attendre(D * 1000);
}
async function faireFondre() {
  if (f('loirSorti')) return alb('Il a déjà tout mangé. Même la croûte. Même l’étiquette.');
  if (!f('fromagePose')) {
    if (f('loirVu') && a('raclette')) return alb('Il faut d’abord poser la raclette devant le trou. L’ordre, c’est important, en cuisine.');
    return alb('Je souffle de l’air chaud dans un trou. Voilà ma vie. Il manque quelque chose à faire fondre.');
  }
  if (f('panne') && !f('courant')) return alb('Plus de courant, plus de sèche-cheveux. C’est un sèche-rien.');
  await alb('Le câble du mur... une prise... et on allume !'); await allerVers(442, 194); hero.dir = 1; hero.fige = true; hero.pose = 'seche'; jeu.focus = 470;
  if (!f('courant')) {                    // premier essai : la maison disjoncte
    await souffler(1.8, 8); Son.disjoncteur(); jeu.yeux = true; jeu.focus = 318; drapeau('panne'); hero.fige = false; hero.pose = 'face'; hero.dir = -1; await attendre(1600);
    await conversation(['bagheera', 'Qui a éteint ?'], ['albane', 'Pas moi. Enfin si. Un peu.'], ['cacahouete', 'IL FAIT NUIT ? ON DÎNE ?'], ['papa', 'Allô ? ALLÔ ? ... J’ai perdu la visio !'], ['albane', 'Quel drame.']);
    jeu.yeux = false; jeu.nuit = 1; await attendre(500);
    return conversation(['albane', 'Bon. Heureusement qu’il fait jour dehors.'], ['albane', 'Le sèche-cheveux a fait sauter les plombs. Comme à chaque fois que papa est en visio.', 'croise'], ['albane', 'Il faut remettre le courant.', 'pense']);
  }
  await souffler(4.2, 3); hero.fige = false; hero.pose = 'face';
  perdre('seche'); Son.loir(); await conversation(['trou', '... snif ?'], ['trou', '... SNIF SNIF ?!']);
  jeu.secousse = 2; drapeau('loirSorti'); jeu.loirT0 = jeu.t; jeu.loirPose = 'loir-content'; Son.gagne(); await attendre(900); jeu.focus = 485;
  await conversation(
    ['loir', 'QUI a fait fondre cette merveille ?'], ['albane', 'Moi. Bonjour. Vous habitez dans mon mur ?'], ['loir', 'Nuance. C’est toi qui habites devant mon trou.']);
  jeu.loirPose = 'loir-mache'; Son.macher(); await attendre(900);
  await conversation(['albane', 'Vous savez pourquoi la maison penche ?']); jeu.loirPose = 'loir-raconte';
  await conversation(['loir', 'Évidemment ! Il est passé cette nuit, avec sa machine. C’est le... le... D...']);
  jeu.loirPose = null; Son.ronfle(); await attendre(900);
  await conversation(['albane', 'Le QUOI ?']); jeu.loirPose = 'loir-raconte'; await conversation(['loir', 'Hein ? Oui ! C’est le D...']); jeu.loirPose = null; Son.ronfle(); await attendre(700);
  await conversation(['albane', 'Il s’endort PILE au moment important. Comme papa devant un film.', 'croise'], ['albane', 'Il me faut quelque chose de plus fort que le sommeil d’un loir.', 'pense']);
}
// ------------------------------------------------------------------ énigme 6 : le disjoncteur
const JOUE_SKATE = { x: 0, seul: null };
async function regarderDisjoncteur() {
  if (!f('panne')) return alb('Le disjoncteur. Quand papa branche trop de trucs, ça fait CLAC, et tout s’éteint.');
  if (f('courant')) return alb('Levier en haut, tout va bien. Je suis pratiquement électricienne.');
  drapeau('disjoncteurVu'); await alb('Le disjoncteur a sauté. Il suffit de remonter le levier rouge.');
}
async function toucherDisjoncteur() {
  if (!f('panne')) return alb('Tout marche. Je n’y touche pas. C’est la règle numéro un de l’électricité.');
  if (f('courant')) return alb('Ah non. Je ne refais pas ça sans échauffement.');
  drapeau('disjoncteurVu'); hero.fige = true;
  for (let i = 0; i < 2; i++) { hero.pose = 'attrape'; jeu.scene = { vol: 0 }; for (let k = 0; k <= 12; k++) { jeu.scene.vol = Math.sin(k / 12 * Math.PI) * 14; await attendre(28); } jeu.scene = null; Son.atterri(); await attendre(160); }
  hero.fige = false; hero.pose = 'face';
  await alb('Trop haut. Il me manque trente centimètres. Ou deux ans.'); await alb('Il faudrait arriver avec de l’élan. BEAUCOUP d’élan.', 'pense');
}
async function prendreSkate() {
  if (!f('panne') || f('courant')) { Son.planche(); return alb(f('courant') ? 'Plus jamais. Enfin, plus jamais aujourd’hui.' : 'Si je le pose par terre, il part tout seul vers la droite. Je le laisse debout, pour l’instant.'); }
  if (!f('disjoncteurVu')) return alb('Ce n’est pas le moment de faire du skate. Il faut d’abord trouver comment remettre le courant.');
  if (!a('cocotte')) { drapeau('casqueVu'); await alb('Une planche, une pente... J’ai mon élan !', 'gagne'); await alb('Mais papa l’a dit : JAMAIS sans casque. Et le mien est à l’école.', 'croise'); return alb('Il me faut un truc rond et dur, de la taille de ma tête.', 'pense'); }
  // La grande descente
  await conversation(['albane', 'Casque : cocotte. Genoux : pliés. Cerveau : en pause.', 'gagne'], ['cacahouete', 'Oh, elle va faire un truc idiot ! J’ADORE !']);
  await allerVers(66, 196); Son.planche(); jeu.musique = 'descente'; drapeau('skateParti'); hero.fige = true; hero.dir = 1; hero.pose = 'skate'; jeu.scene = { vol: 0, rot: 0 }; await attendre(700);
  await dire('albane', 'C’était une mauvaise idéééééée...');
  let t = jeu.t, u = 0, son = 0; const x0 = hero.x;
  while (hero.x < 224) { u = jeu.t - t; hero.x = Math.min(224, x0 + 30 * u + 85 * u * u); if (++son % 4 === 0) Son.skate(); await attendre(16); }
  const pl = { x: hero.x, t0: jeu.t };
  jeu.effets.push({ type: 'planche', t0: jeu.t, duree: 1.2, dessin: (g, s) => { const X = Math.round(pl.x + s * 210), Y = 196; g.fillStyle = '#12091c'; g.fillRect(X - 19, Y - 9, 38, 5); g.fillStyle = '#f4e3b8'; g.fillRect(X - 18, Y - 8, 36, 3); g.fillStyle = '#7d55a8'; g.fillRect(X - 14, Y - 5, 6, 6); g.fillRect(X + 8, Y - 5, 6, 6); } });
  hero.pose = 'saut'; Son.saut(); t = jeu.t; let clac = false;
  while ((u = (jeu.t - t) / 1.15) < 1) {
    jeu.scene.vol = Math.sin(Math.min(1, u) * Math.PI) * 58; hero.x = 224 + Math.min(1, u * 2) * 30 + Math.max(0, u - 0.5) * 60; hero.y = 196 + 2 * u;
    if (!clac && u > 0.48) { clac = true; Son.courant(); drapeau('courant'); jeu.secousse = 2; jeu.effets.push({ type: 'eclat', t0: jeu.t, duree: 0.35, dessin: (g, s) => { g.fillStyle = '#fffbe0'; for (let i = 0; i < 10; i++) { const q = i * 0.63, d = 8 + s * 70; g.fillRect(Math.round(298 + Math.cos(q) * d), Math.round(52 + Math.sin(q) * d), 3, 3); } } }); }
    await attendre(16);
  }
  jeu.scene.vol = 0; Son.crash(); jeu.musique = ''; jeu.secousse = 5; hero.x = 284; hero.y = 198; hero.dir = -1; hero.pose = 'ebouriffee'; jeu.lampes.v += 3;
  const et = { type: 'etoiles', t0: jeu.t, duree: 6, dessin: (g, s) => { for (let i = 0; i < 4; i++) { const q = s * 4 + i * Math.PI / 2; g.fillStyle = i % 2 ? '#fff27a' : '#ffffff'; const X = Math.round(hero.x + Math.cos(q) * 22), Y = Math.round(hero.y - 108 + Math.sin(q) * 5); g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 1, 1, 3); } } };
  jeu.effets.push(et); await attendre(1300);
  await conversation(['cacahouete', 'ENCORE ! ENCORE !'], ['albane', 'La lumière est revenue. Mes jambes, pas encore.']);
  jeu.effets = jeu.effets.filter(z => z !== et); hero.pose = 'secoue'; await attendre(800); hero.fige = false; hero.pose = 'face'; jeu.scene = null; jeu.musique = null;
  await conversation(['papa', 'Ah ! Ça redémarre. Alors... « Mise à jour 1 sur 47 ».'], ['albane', 'Quarante-sept ! Tant qu’il attend, il ne consomme rien.'], ['albane', 'C’est maintenant ou jamais pour le sèche-cheveux.']);
  Son.planche(); drapeau('skateParti', false); await alb('Je range la planche. Et ce qu’il me reste de dignité.');
}
// ------------------------------------------------------------------ énigme 7 : le loir se rendort
function dessinLoir(g) {
  const t = jeu.loirT0 ? Math.min(1, (jeu.t - jeu.loirT0) * 3) : 1, parle = jeu.parole && jeu.parole.qui === 'loir';
  const nom = jeu.loirPose || 'loir-dort', u = jeu.loirPose === 'loir-peur' ? Math.abs(Math.sin(jeu.t * 9)) * 12 : 0, y = 187 - Math.round(Math.sin(t * Math.PI) * 22 + u) - (parle ? Math.round(Math.abs(Math.sin(jeu.t * 12)) * 1.5) : 0);
  const ferme = nom === 'loir-raconte' && !bouche('loir') ? [['#fdeed2', 13, 21, 7, 6], ['#3a1820', 14, 23, 5, 1]] : [];
  ombre(g, 522, 187, 18); pose(g, nom, 522, y, { souffle: respire(0.2), rects: ferme });
  if (nom === 'loir-dort') for (let i = 0; i < 3; i++) { const w = (jeu.t * 0.4 + i / 3) % 1; texte(g, i === 1 ? 'Z' : 'z', 506 + Math.sin(w * 6 + i) * 4 - jeu.camX, 134 - w * 30, '#c9d6ff', { k: i === 1 ? 2 : 1 }); }
}
async function parlerLoir() {
  if (f('loirReveille')) return conversation(['albane', 'Vous dormez ?'], ['loir', 'Oui. Ça se voit, non ?']);
  const q = hasard([['Le dentiste ?', 'zzz... non... le D...'], ['Le dimanche ?', 'zzz... pire... le D...'], ['Le dessert ?', 'zzz... mmmh... non... le D...'], ['Le directeur de l’école ?', 'zzz... hi hi... non... le D...']]);
  await conversation(['albane', 'C’est le D... quoi ? ' + q[0]], ['loir', q[1]], ['albane', 'On ne va jamais y arriver.', 'hausse']);
}
async function prendreReveil() {
  if (f('loirSorti')) { drapeau('reveilPris'); await gagner('reveil'); return alb('Toi, tu viens avec moi. Pour une fois, tu vas servir à quelque chose.'); }
  if (!f('reveilMarche')) return alb('Je le secoue. Ça fait « cling ». Il y a un trou vide derrière, en forme de pile.');
  return alb('Je ne le prends pas sur moi. Il serait capable de sonner dans ma poche.');
}
async function reveillerLoir() {
  if (f('loirReveille')) return alb('Laissons-le dormir. Il a fait sa part.');
  await conversation(['albane', 'Monsieur le loir, je suis désolée. Vraiment.']); hero.fige = true; hero.pose = 'tend'; Son.reveil(); await attendre(500);
  jeu.loirPose = 'loir-peur'; jeu.secousse = 3; Son.reveil(); Son.loir(); jeu.musique = ''; await attendre(1100); hero.fige = false; hero.pose = 'surprise';
  await conversation(['loir', 'LE DAHU ! C’EST LE DAHU !'], ['cacahouete', 'CROQUETTES ?!']);
  perdre('reveil'); drapeau('loirReveille'); await finale();
}

// ------------------------------------------------------------------ début : le réveil
async function claque(angle1, ms) {       // un bras sort de la couette et cherche le réveil à tâtons
  const b = jeu.scene.bras, d = b.a, t = jeu.t; b.vu = true;
  while (jeu.t - t < ms / 1000 && !jeu.passe) { const u = (jeu.t - t) / (ms / 1000); b.a = d + (angle1 - d) * u * u * (3 - 2 * u); await attendre(16); }
  b.a = angle1;
}
async function paupieres(fermees, ms = 260) {
  const d = jeu.paupiere, c = fermees ? 1 : 0, t = jeu.t; while (jeu.t - t < ms / 1000 && !jeu.passe) { jeu.paupiere = d + (c - d) * (jeu.t - t) / (ms / 1000); await attendre(16); } jeu.paupiere = c;
}
async function voler(x, y, h, ms, fin = 0) {       // un saut, en cloche ; « fin » : la hauteur où elle se pose (un tabouret, une marche)
  const x0 = hero.x, y0 = hero.y, v0 = jeu.scene.vol || 0, t = jeu.t;
  while (jeu.t - t < ms / 1000 && !jeu.passe) { const u = (jeu.t - t) / (ms / 1000); hero.x = x0 + (x - x0) * u; hero.y = y0 + (y - y0) * u; jeu.scene.vol = v0 + (fin - v0) * u + Math.sin(u * Math.PI) * h; await attendre(16); }
  hero.x = x; hero.y = y; jeu.scene.vol = fin;
}
async function intro() {
  jeu.mode = 'jeu'; jeu.tilt = jeu.tiltCible = 0; jeu.camX = 212; jeu.effets = []; jeu.loirPose = null; jeu.fuite = 0; jeu.yeux = false; jeu.sonne = false;
  jeu.scene = { passer: true, lit: true, cachee: true, vol: 0, pile: null, bras: { a: 0.5, vu: false } }; jeu.nuit = jeu.nuitCible = 1; jeu.focus = 372;
  Object.assign(hero, { x: 372, y: 190, dir: -1, pose: 'assise', cible: null, fini: null, fige: true }); jeu.gros = { heure: '7:41', sonne: false };
  let sonnerie = 0;
  await lancer(async () => {
    jeu.focus = 372; jeu.noir = 1; await fondu(false);
    for (let i = 0; i < 4; i++) { if (!jeu.passe) Son.tic(i % 2); await attendre(620); }
    jeu.gros.heure = '7:42'; if (!jeu.passe) Son.tic(0); await attendre(500);
    if (!jeu.passe) { jeu.gros.sonne = true; jeu.sonne = true; Son.reveil(); sonnerie = setInterval(() => { if (jeu.sonne) Son.reveil(); }, 900); }
    await attendre(1700); jeu.gros = null; await attendre(700);
    jeu.peur = jeu.passe ? 0 : jeu.t + 1.4; await dire('cacahouete', 'CROQUETTES !');
    await dire('albane', 'Mmmmh... Pas là... Revenez demain...');
    await claque(-0.5, 500); await attendre(250); await claque(0.55, 130); Son.table(); jeu.secousse = 1; await attendre(500);      // la table
    await claque(-1.1, 500); await attendre(250); await claque(0.5, 130); Son.table(); jeu.secousse = 1; await attendre(450);
    await dire('albane', 'Où... il est...');
    await claque(-1.35, 650); await attendre(350); await claque(0.16, 90);
    clearInterval(sonnerie); jeu.sonne = false; Son.taire(); Son.claque(); jeu.secousse = 4; jeu.lampes.v += 1;
    const p = jeu.scene.pile = { x: 289, y: 126, a: 0 }, t = jeu.t;                                                         // la pile saute
    while (jeu.t - t < 0.8 && !jeu.passe) { const u = (jeu.t - t) / 0.8; p.x = 289 + 62 * u; p.y = 126 + 66 * u * u - Math.sin(u * Math.PI) * 34; p.a = u * 9; await attendre(16); }
    p.x = 351; p.y = 192; p.a = 0; Son.pile(); await attendre(600); await claque(0.9, 500); jeu.scene.bras.vu = false;
    await conversation(['cacahouete', 'Ah. Fausse alerte.'], ['albane', 'Voilà. Encore cinq minutes.']); Son.ronfle(); await attendre(1300);
    await conversation(['bagheera', 'Petite. Debout. J’ai un mauvais pressentiment.'], ['albane', 'Tu as TOUJOURS un mauvais pressentiment.'], ['bagheera', 'Et j’ai toujours raison. C’est épuisant.']);
    jeu.nuitCible = 0; await paupieres(true, 500); jeu.focus = 318; jeu.camX = 158; jeu.scene.lit = false; jeu.scene.cachee = false; hero.x = 392; hero.y = 184; hero.pose = 'assise'; await attendre(350);
    await paupieres(false, 300); await paupieres(true, 160); await paupieres(false, 350);
    await dire('albane', 'D’accord... d’accord...'); hero.pose = 'baille'; Son.baille(); await attendre(1500); hero.pose = 'assise'; await attendre(350);
    hero.pose = 'ebouriffee'; Son.saut(); await voler(330, 195, 26, 480); Son.pas(); jeu.secousse = 1; await attendre(450);
    await dire('albane', 'J’ai dormi en blouson. On gagne un temps fou.');
    hero.pose = 'secoue'; Son.ebroue(); await attendre(900); hero.pose = 'gagne'; await dire('albane', 'Et voilà. Coiffée.'); hero.pose = 'explique';
    await dire('albane', 'Encore une journée parfaitement norm...');
    if (!jeu.passe) boumGeneral(PENTE); hero.pose = 'surprise'; drapeau('penche');
    const t2 = jeu.t; let v = 0, son = 0; while (p.x < 600 && !jeu.passe) { const dt = Math.min(0.04, jeu.t - (p.t || t2)); p.t = jeu.t; v = Math.min(190, v + 95 * dt); p.x += v * dt; p.a = p.x / 5; p.y = 192 - borne((p.x - 480) / 100, 0, 1) * 12; if (++son % 4 === 0) Son.bille(); await attendre(16); }
    jeu.scene.pile = null; hero.fige = false;
    await conversation(['albane', 'La maison PENCHE.'], ['bagheera', 'Elle penche depuis exactement quatre secondes. J’ai tout noté.'], ['albane', 'Pourquoi ?'], ['bagheera', 'Quelqu’un le sait. Quelqu’un de petit. Quelqu’un qui ronfle... dans ces murs.']);
    Son.ronfle(); await attendre(900);
    await conversation(['albane', 'On doit réparer ça avant le goûter. Boire un chocolat dans une maison qui penche, c’est IMPOSSIBLE.'], ['moi', 'Touche le sol pour marcher. Touche un objet pour choisir quoi en faire.']);
  });
  // Même fin, que l'on ait tout regardé ou appuyé sur « Passer ».
  clearInterval(sonnerie); Object.assign(jeu, { scene: null, gros: null, sonne: false, paupiere: 0, nuitCible: 0, tiltCible: PENTE, noirCible: 0, focus: null });
  Object.assign(hero, { x: 330, y: 195, fige: false, pose: 'face', dir: 1, repos: 0 }); drapeau('penche'); sauver();
}
// ------------------------------------------------------------------ porte de papa
async function toquerPapa() {
  Son.toquer(); await attendre(350); const n = f('papa') || 0; drapeau('papa', n + 1);
  if (f('courant')) return conversation(['papa', hasard(['Mise à jour 3 sur 47. Ne touche à rien. Ne respire pas trop fort.', '« Ne pas éteindre l’ordinateur. » Je ne l’éteins pas. C’est lui qui m’éteint.'])], ['albane', 'Ça va prendre des siècles. C’est parfait.']);
  if (f('panne')) return conversation(['albane', 'Papa, il n’y a plus de courant !'], ['papa', 'Niccolo ? C’est toi ? Tu es devenu tout noir !'], ['albane', 'Il parle à son écran éteint.']);
  if (n === 0) await conversation(['albane', 'Papa ? La maison penche !'], ['papa', 'Deux minutes, je suis en visio !'], ['papa', 'Niccolo, on ne t’entend pas. Tu es en MUTE.'], ['albane', 'Il a dit « deux minutes ». On le reverra dans trois jours.']);
  else if (n === 1) await conversation(['albane', 'Papa, il y a un problème avec la gravité !'], ['papa', 'Très bien, mets-le dans un tableau !'], ['albane', 'Il ne m’écoute pas DU TOUT.']);
  else await conversation(['papa', hasard(['Je partage mon écran. Vous voyez mon écran ? ... Et là ?', 'Pardon, c’est le chat. Non, pas le tien, Niccolo.', 'On refait un point sur le point de ce matin ?'])], ['albane', 'Il faudra vraiment qu’on vienne le libérer.']);
}
// ------------------------------------------------------------------ fin de l'acte
async function finale() {
  jeu.musique = 'dahu';
  jeu.focus = 485; jeu.loirPose = 'loir-raconte';
  await conversation(['albane', 'Le quoi ?'], ['loir', 'Le dahu ! Deux pattes courtes, deux pattes longues. Parfait en montagne. Ridicule sur du plat.'], ['loir', 'Et chaque matin, il voit Grenoble. Si plate. Si LISSE. Ça le rend fou.']);
  jeu.loirPose = 'loir-enorme';
  await conversation(['loir', 'Alors il a construit le Penchotron. D’abord cette maison. Ensuite, le monde entier.'], ['albane', 'Le monde ENTIER ?'], ['loir', 'Avec les piscines et tout.']);
  jeu.loirPose = 'loir-plan'; await conversation(['loir', 'Tiens. Il a perdu son plan. Je m’en servais de couverture.']);
  await gagner('plan'); await regarderPlan(true);
  await conversation(['albane', 'Il faut l’arrêter avant le goûter !', 'gagne']); jeu.loirPose = 'loir-endormi'; await conversation(['loir', 'Bon courage. Moi, j’ai un printemps à attendre. Bonne nuit.']); jeu.loirPose = null;
  drapeau('fini'); await attendre(500); boumGeneral(4); await attendre(1600);
  await conversation(['albane', 'Et ça penche de PLUS EN PLUS !', 'surprise']);
  await fondu(true); jeu.occupe = false; sauver(); jeu.mode = 'fin'; jeu.finT0 = jeu.t; jeu.tilt = jeu.tiltCible = 0;
}

// ------------------------------------------------------------------ titre, parties sauvegardées et carton de fin
const MENU = { un: [85, 170, 150, 22], deux: [85, 196, 150, 22], cartes: [0, 1, 2].map(i => [30, 48 + i * 48, 260, 42]), retour: [110, 200, 100, 22] };
const croix = i => { const r = MENU.cartes[i]; return [r[0] + r[2] - 30, r[1] + 8, 24, 26]; };
const duree = s => { const m = Math.floor((s || 0) / 60); return m < 1 ? 'moins d’une minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const avancement = s => { const o = ['pilePrise', 'reveilMarche', 'billePrise', 'loirVu', 'codeTrouve', 'canardDonne', 'racletteOk', 'secheVu', 'fromagePose', 'panne', 'courant', 'loirSorti', 'loirReveille']; return Math.round(o.filter(x => s.f[x]).length / o.length * 100); };
// Après le carton de fin de l'acte 1 : on reprend la même partie, là où on était.
function acte2() {
  Son.clic(); drapeau('acte2'); Object.assign(jeu, { mode: 'jeu', musique: null, noir: 1, noirCible: 0, focus: null, scene: null });
  jeu.tilt = jeu.tiltCible = 4; hero.fige = false; hero.pose = 'face';
  lancer(async () => { await attendre(700); await alb('Bon. Trouver ce dahu. Arrêter son Penchotron. Et tout ça avant le goûter.', 'pense'); });
}
// Après le carton de fin de l'acte 2 : direction la salle de jeu.
function acte3() {
  Son.clic(); drapeau('acte3'); Object.assign(jeu, { mode: 'jeu', musique: null, noir: 1, noirCible: 0, focus: null, scene: null });
  jeu.tilt = jeu.tiltCible = penteVoulue(); hero.fige = false; hero.pose = 'face';
  lancer(async () => { await attendre(700); await alb('Le dahu est dans la salle de jeu, en haut du petit escalier du palier.', 'pense'); await alb('Et moi, j’ai une télécommande. On va voir qui penche le mieux.', 'croise'); });
}
function versTitre() {
  jeu.mode = 'titre'; jeu.musique = null; jeu.ecranTitre = 'accueil'; jeu.noir = jeu.noirCible = 0; jeu.nuit = jeu.nuitCible = 0; jeu.scene = null; jeu.coin = null; jeu.tilt = jeu.tiltCible = 0; jeu.effacer = -1; lireParties();
}
function lireParties() { jeu.parties = Array.from({ length: PLACES }, (_, i) => charger(i)); jeu.derniere = jeu.parties.reduce((m, s, i) => s && (m < 0 || (s.quand || 0) > (jeu.parties[m].quand || 0)) ? i : m, -1); }
async function ouvrirMenu() {
  sauver();
  await lancer(async () => {
    const c = await choisir(['La partie est sauvegardée. Continuer à jouer', 'Revenir à l’écran titre']);
    if (c === 1) { await fondu(true); jeu.menuDemande = true; }
  });
  if (jeu.menuDemande) { jeu.menuDemande = false; versTitre(); }
}
function dessinerCarton() {
  const g = U; g.imageSmoothingEnabled = false; if (jeu.mode === 'fin' && f('fini4')) { dessinerFin(g); jeu.noir = 0; return composer(); } g.fillStyle = '#1b1230'; g.fillRect(0, 0, L, H);
  const gros = (t, y, c, k) => { let x = L / 2 - Police.largeur(t) * k / 2; [...t].forEach((l, i) => { const w = Police.largeur(l); texte(g, l, x, y + Math.round(Math.sin(jeu.t * 2 + i * 0.9) * 2 + Math.sin(i * 2.3) * 4), c, { centre: false, k }); x += w * k; }); };
  const s = r => jeu.souris && dans(...jeu.souris, r);
  const bouton = (r, t) => { boite(g, r, s(r) ? '#7a5bd0' : '#2a1d49', '#fff27a'); texte(g, t, L / 2, r[1] + 8, '#ffffff'); };
  if (jeu.mode === 'titre') {
    g.drawImage(img['vue-titre'], 0, 0); VIE.titre(g);
    if (jeu.ecranTitre === 'parties') {
      g.fillStyle = 'rgba(18,9,28,0.78)'; g.fillRect(0, 0, L, H); texte(g, 'Choisis une partie', L / 2, 22, '#fff27a', { k: 2 });
      MENU.cartes.forEach((r, i) => {
        const p = jeu.parties[i], sup = jeu.effacer === i; boite(g, r, sup ? '#5a1d35' : s(r) && !s(croix(i)) ? '#4b3577' : '#2a1d49', sup ? '#ff6b6b' : '#7a5bd0');
        if (sup) { texte(g, 'Effacer cette partie ? Touche encore la croix.', r[0] + 10, r[1] + 17, '#ffd0d0', { centre: false }); }
        else if (p) { texte(g, 'Partie ' + (i + 1) + (p.f.fini4 ? ' : terminée ! Voir la photo' : p.f.acte4 ? ' : acte 4, le jardin' : p.f.fini3 ? ' : acte 3 terminé !' : p.f.porteLibre ? ' : acte 3, la porte est ouverte !' : p.f.fini2 ? ' : acte 3, la salle de jeu' : p.f.fini ? ' : acte 2, ' + (n => n + (n > 1 ? ' morceaux' : ' morceau'))(MORCEAUX.filter(m => p.f[m]).length) + ' sur 3' : ' : ' + avancement(p) + ' % de l’acte 1'), r[0] + 10, r[1] + 10, '#ffffff', { centre: false }); texte(g, 'Temps de jeu : ' + duree(p.temps), r[0] + 10, r[1] + 25, '#7fe8dc', { centre: false }); }
        else texte(g, 'Partie ' + (i + 1) + ' : vide. Commencer ici', r[0] + 10, r[1] + 17, '#b9a6e0', { centre: false });
        if (p) { const c = croix(i); boite(g, c, s(c) || sup ? '#a83248' : '#3a2a63', '#7a5bd0'); g.fillStyle = '#ffffff'; for (let k = 0; k < 9; k++) { g.fillRect(c[0] + 7 + k, c[1] + 8 + k, 2, 1); g.fillRect(c[0] + 15 - k, c[1] + 8 + k, 2, 1); } }
      });
      bouton(MENU.retour, 'Retour');
    } else {
      const b = Math.round(jeu.t * 6) % 40 === 0 ? 1 : 0; gros('Le Jour', 28, '#fff3d6', 5); gros('du Dahu', 80, '#ffd23f', 6);
      g.drawImage(img.bagheera, 30, 168 - b); const c = poseChat('cacahouete', 4.4), q = c.startsWith('cacahouete-queue') || c.startsWith('cacahouete-leche') ? c : 'cacahouete'; g.drawImage(img[q], 278 - APPUIS[q][0], 236 - img[q].height);
      if (jeu.derniere >= 0) { bouton(MENU.un, 'Continuer'); bouton(MENU.deux, 'Choisir une partie'); } else bouton(MENU.deux, 'Jouer');
    }
  } else if (f('fini3')) {
    g.drawImage(img.penchotron, 0, 0); g.fillStyle = 'rgba(18,9,28,0.62)'; g.fillRect(0, 0, L, H); gros('Fin de l’acte 3', 44, '#ffd23f', 3);
    texte(g, 'La maison était droite. Pendant deux minutes.', L / 2, 96, '#7fe8dc'); texte(g, 'Mais le Penchotron est au jardin,', L / 2, 110, '#7fe8dc'); texte(g, 'et maintenant, il penche le monde entier.', L / 2, 124, '#7fe8dc');
    texte(g, 'Temps de jeu : ' + duree(etat && etat.temps), L / 2, 142, '#ffb04a'); g.drawImage(img['dahu-toupie'], 115, 146 + Math.round(Math.sin(jeu.t * 3) * 2));
    if (jeu.t - jeu.finT0 > 2 && Math.floor(jeu.t * 2) % 2) texte(g, 'Touche l’écran pour la suite', L / 2, 228, '#b9a6e0');
  } else if (f('fini2')) {
    gros('Fin de l’acte 2', 48, '#ffd23f', 3);
    texte(g, 'Albane pilote la maison.', L / 2, 100, '#7fe8dc'); texte(g, 'Le dahu est tombé dans les jouets.', L / 2, 114, '#7fe8dc'); texte(g, 'Et Flocon a retrouvé sa famille.', L / 2, 128, '#7fe8dc');
    texte(g, 'Temps de jeu : ' + duree(etat && etat.temps), L / 2, 146, '#ffb04a');
    g.drawImage(img['mouton-ballon'], 131, 158 + Math.round(Math.sin(jeu.t * 1.5) * 3)); if (jeu.t - jeu.finT0 > 2 && Math.floor(jeu.t * 2) % 2) texte(g, 'Touche l’écran pour la suite', L / 2, 230, '#b9a6e0');
  } else {
    gros('Fin de l’acte 1', 60, '#ffd23f', 3);
    texte(g, 'Albane a le plan du Penchotron.', L / 2, 116, '#7fe8dc'); texte(g, 'Mais la maison penche de plus en plus,', L / 2, 130, '#7fe8dc'); texte(g, 'et le goûter approche...', L / 2, 144, '#7fe8dc');
    texte(g, 'Acte 1 terminé en ' + duree(etat && etat.temps) + ' !', L / 2, 162, '#ffb04a');
    g.drawImage(img['loir-content'], 136, 178); if (jeu.t - jeu.finT0 > 2 && Math.floor(jeu.t * 2) % 2) texte(g, 'Touche l’écran pour la suite', L / 2, 232, '#b9a6e0');
  }
  jeu.noir = 0; composer();
}
function ouvrirPartie(i) {
  Son.clic(); jeu.place = i; jeu.musique = null; jeu.objetEnMain = null; jeu.effets = []; jeu.fuite = 0; jeu.loirPose = null; jeu.loirT0 = 0; jeu.peur = 0; jeu.sonne = false; jeu.essai742 = false; Object.assign(jeu, { disque: null, dahuDroit: null, dahuRoule: false, dahuSaisi: false, taoLoin: false, taoVole: false, ritaPerchee: 0, carillon: 0, gouter: false, gateau: false, montre: null, flashFin: 0 }); ronde.u = 0.1; pleinEcran();
  const s = jeu.parties[i]; if (!s) { etat = neuf(); intro(); return; }
  etat = s; if (f('fini2')) { perdre('poele'); perdre('louche'); }      // anciennes parties : elles ne servent plus, et les poches sont pleines
  perdre('ventouse'); if (!f('fini3')) perdre('savon'); jeu.main = null; jeu.glisse = null; SOL.poser();      // anciennes parties : la ventouse n'existe plus, le savon ne sert qu'au jardin
  Object.assign(hero, { x: etat.x, y: etat.y, pose: 'face', cible: null, fini: null, fige: false, repos: 0 });
  jeu.camX = borne(hero.x - L / 2, 0, salle().largeur - L); jeu.tilt = jeu.tiltCible = penteVoulue(); jeu.noir = 1; jeu.noirCible = 0; jeu.mode = 'jeu'; if (f('fini4')) rouvrirFin();
}
function toucherTitre(x, y) {
  if (jeu.ecranTitre !== 'parties') {
    if (jeu.derniere >= 0 && dans(x, y, MENU.un)) return ouvrirPartie(jeu.derniere);
    if (dans(x, y, MENU.deux)) { if (jeu.derniere < 0) return ouvrirPartie(0); Son.clic(); jeu.ecranTitre = 'parties'; }
    return;
  }
  if (dans(x, y, MENU.retour)) { Son.clic(); jeu.ecranTitre = 'accueil'; jeu.effacer = -1; return; }
  for (let i = 0; i < PLACES; i++) {
    if (jeu.parties[i] && dans(x, y, croix(i))) { Son.clic(); if (jeu.effacer === i) { oublier(i); lireParties(); jeu.effacer = -1; } else jeu.effacer = i; return; }
    if (dans(x, y, MENU.cartes[i])) { if (jeu.effacer === i) { jeu.effacer = -1; return; } return ouvrirPartie(i); }
  }
  jeu.effacer = -1;
}
function pleinEcran() { if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
