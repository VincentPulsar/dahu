'use strict';
// Le mot au dos de la photo, à la toute fin du jeu. C'est ici qu'on le change, avec n'importe quel éditeur de texte.
// Règles : garder les accents graves ` au début et à la fin. Une ligne vide fait un espace. Le jeu coupe les lignes trop longues tout seul,
// et passe à une deuxième page si le mot est long. Si le jeu ne démarre plus après un changement, c'est qu'un accent grave a disparu.
const MOT_DE_PAPA = `Albane,

Tu as cru que c’était le dahu qui avait construit la machine. C’était moi.

J’ai mis toute notre maison dedans, avec les chats, le bazar, et même la chaussette.

La seule chose que je n’ai pas eu à inventer, c’est l’héroïne.

Joyeux Noël.
Papa

P.-S. : J’ai fini ma visio. On va goûter ?`;

// Le générique. Une ligne qui commence par # est un titre. Même règle pour les accents graves.
const GENERIQUE = `# Le Jour du Dahu

# Albane
dans le rôle d’Albane

# Bagheera
Enquêtes, chapeaux et silences

# Cacahouète
Contrôle qualité des aliments

# Rita
Voisine. N’a signé aucun contrat.

# Tao
Va chercher le café. A rapporté un buffet.

# Flocon
Il s’est construit tout seul, sous le canapé

# Le loir
A dormi pendant tout le générique

# Le dahu
Dans le rôle du méchant. Il s’excuse.

# La chaussette de droite
Dans son propre rôle

# Construction de la machine
Papa

# Mises à jour
47 sur 47

Aucune plante n’a été blessée.
Une seule a été goûtée.

La maison est à peu près droite.

# Fin`;
