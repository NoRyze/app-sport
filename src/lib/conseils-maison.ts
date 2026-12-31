// Conseils propres à chaque exercice faisable à la maison (poids du corps ou objets du quotidien).
// Ils passent avant les conseils par famille de conseils.ts, qui restent pour les autres exercices.
import type { Conseils } from './conseils';

const c = (engager: string[], securite: string[], erreurs: string[], respiration: string): Conseils => ({
  engager,
  securite,
  erreurs,
  respiration,
});

export const CONSEILS_MAISON: Record<string, Conseils> = {
  // ---------- Jambes ----------
  'Squat poids du corps': c(
    ['Fessiers et quadriceps : pousse le sol avec tout le pied pour remonter.', 'Gainage : ventre serré, poitrine fière.'],
    ['Genoux dans l’axe des pieds, ils peuvent dépasser un peu les orteils.', 'Talons au sol du début à la fin.'],
    ['Laisser les genoux rentrer vers l’intérieur en remontant.', 'Descendre à moitié : vise au moins les cuisses parallèles au sol.'],
    'Inspire en descendant, souffle en remontant.',
  ),
  'Squat sauté': c(
    ['Fessiers et quadriceps pour l’explosion.', 'Mollets pour finir la poussée, puis pour amortir.'],
    ['Atterris sur l’avant du pied puis déroule, genoux fléchis.', 'Surface stable et non glissante, pas sur un tapis épais qui bouge.'],
    ['Atterrir jambes tendues : ça fait mal aux genoux.', 'Enchaîner trop vite et perdre la position du squat.'],
    'Inspire en descendant, souffle fort au moment du saut.',
  ),
  'Split squat': c(
    ['Fessier et quadriceps de la jambe avant : c’est elle qui travaille.', 'Gainage pour garder le buste droit.'],
    ['Pieds écartés en largeur, comme sur deux rails, pour l’équilibre.', 'Le genou arrière descend à la verticale et frôle le sol sans taper.'],
    ['Pousser avec la jambe arrière.', 'Pieds trop proches l’un de l’autre : le genou avant part loin devant.'],
    'Inspire en descendant, souffle en remontant.',
  ),
  'Squat révérence': c(
    ['Fessier de la jambe avant (surtout le côté de la hanche).', 'Gainage pour ne pas tourner les épaules.'],
    ['Le genou avant reste aligné avec le pied avant, il ne rentre pas.', 'Bassin face à l’avant pendant tout le mouvement.'],
    ['Croiser trop loin et perdre l’équilibre.', 'Se pencher sur le côté au lieu de descendre.'],
    'Inspire en croisant et en descendant, souffle en revenant.',
  ),
  'Pistol squat': c(
    ['Quadriceps et fessier de la jambe d’appui.', 'Abdos et fléchisseurs de hanche pour tenir l’autre jambe devant.'],
    ['Débute en descendant sur une chaise ou en tenant un cadre de porte.', 'Talon d’appui au sol, genou dans l’axe du pied.'],
    ['Se laisser tomber en bas sans contrôle.', 'Arrondir fortement le dos pour compenser.'],
    'Inspire en descendant lentement, souffle en remontant.',
  ),
  'Sissy squat': c(
    ['Quadriceps : ils freinent la descente et te ramènent.', 'Fessiers et abdos serrés pour garder les hanches tendues.'],
    ['Tiens un appui solide d’une main.', 'Petite amplitude au début : c’est dur pour les genoux.'],
    ['Plier les hanches et s’asseoir en arrière (ça devient un squat classique).', 'Descendre trop bas dès la première séance.'],
    'Inspire en descendant, souffle en remontant.',
  ),
  'Hip thrust au sol': c(
    ['Fessiers : serre-les fort en haut 1 seconde.', 'Abdos pour garder le bassin légèrement rentré.'],
    ['Pousse dans les talons, pieds assez proches des fesses.', 'En haut, épaules-hanches-genoux alignés, sans creuser le dos.'],
    ['Monter trop haut en cambrant le bas du dos.', 'Pousser avec la pointe des pieds : les cuisses travaillent à la place des fessiers.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Pont fessier une jambe': c(
    ['Fessier de la jambe au sol.', 'Abdos pour garder le bassin horizontal.'],
    ['Le bassin ne doit pas pencher du côté de la jambe en l’air.', 'Talon au sol bien aligné sous le genou.'],
    ['Se pousser avec les bras posés au sol.', 'Monter vite sans tenir en haut.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Nordic curl': c(
    ['Ischio-jambiers (arrière des cuisses) : ils freinent la chute.', 'Fessiers et abdos serrés pour garder le corps droit.'],
    ['Chevilles vraiment bloquées (canapé lourd ou partenaire), tapis sous les genoux.', 'Mains prêtes à te rattraper, comme une pompe.'],
    ['Plier les hanches et casser la ligne du corps.', 'Faire trop de reps d’un coup : les courbatures sont fortes, commence par 3 à 5.'],
    'Inspire avant de descendre, souffle en te rattrapant et en remontant.',
  ),
  'Pont fessier pieds surélevés': c(
    ['Fessiers et ischios : pousse dans les talons.', 'Abdos engagés pour ne pas creuser le dos.'],
    ['Appui stable : canapé ou chaise contre un mur pour qu’il ne glisse pas.', 'Monte jusqu’à l’alignement épaules-genoux, pas plus haut.'],
    ['Pieds posés trop loin : les crampes aux ischios arrivent vite.', 'Redescendre en laissant tomber le bassin.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Good morning poids du corps': c(
    ['Ischio-jambiers et fessiers : ils ramènent le bassin vers l’avant.', 'Dos gainé, omoplates serrées.'],
    ['Dos plat : tu te penches en poussant les fesses en arrière.', 'Genoux légèrement fléchis, jamais verrouillés.'],
    ['Arrondir le dos pour descendre plus bas.', 'Plier les genoux comme pour un squat.'],
    'Inspire en te penchant, souffle en te redressant.',
  ),
  'Pont fessier marché': c(
    ['Fessiers des deux côtés pour tenir le bassin en l’air.', 'Abdos pour que le bassin reste horizontal quand un pied décolle.'],
    ['Monte le pont d’abord, puis lève un genou sans laisser le bassin tomber.', 'Mouvement lent et contrôlé.'],
    ['Laisser le bassin pencher ou descendre à chaque pas.', 'Aller trop vite.'],
    'Respire calmement, souffle à chaque genou levé.',
  ),
  'Fentes arrière': c(
    ['Fessier et quadriceps de la jambe avant.', 'Gainage pour garder le buste droit.'],
    ['Grand pas en arrière, le genou arrière frôle le sol.', 'Le poids reste sur le talon avant.'],
    ['Faire un petit pas : le genou avant part loin devant.', 'Pencher le buste en avant.'],
    'Inspire en reculant, souffle en revenant.',
  ),
  'Fentes avant': c(
    ['Quadriceps et fessier de la jambe avant.', 'Gainage pour rester droit.'],
    ['Pose le talon en premier, genou avant au-dessus de la cheville.', 'Freine la descente, ne tombe pas sur le genou arrière.'],
    ['Pas trop court : le genou dépasse beaucoup l’avant du pied.', 'Revenir en se jetant en arrière avec le buste.'],
    'Inspire en avançant, souffle en poussant pour revenir.',
  ),
  'Step-up sur banc': c(
    ['Fessier et quadriceps de la jambe sur le banc : c’est elle qui te monte.', 'Gainage pour ne pas te pencher.'],
    ['Support solide et stable (marche ou banc, pas une chaise qui bascule).', 'Pied entier posé sur le support.'],
    ['Pousser avec la jambe restée au sol.', 'Redescendre en se laissant tomber.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Fentes sautées': c(
    ['Quadriceps et fessiers pour l’explosion.', 'Gainage pour atterrir stable.'],
    ['Atterris en douceur, genoux fléchis, directement en fente.', 'Ralentis ou fais des fentes normales dès que tu perds l’équilibre.'],
    ['Atterrir jambes tendues.', 'Laisser le genou avant rentrer à l’atterrissage.'],
    'Souffle à chaque saut, respire vite mais régulièrement.',
  ),
  'Skater hops': c(
    ['Fessiers (côté de la hanche) pour pousser et freiner.', 'Gainage et chevilles pour la stabilité.'],
    ['Atterris sur une jambe fléchie et tiens 1 seconde au début.', 'Sol non glissant.'],
    ['Atterrir genou tendu ou genou qui rentre.', 'Sauter trop loin avant de maîtriser l’atterrissage.'],
    'Souffle à chaque saut.',
  ),
  'Mollets sur une marche': c(
    ['Mollets : monte le plus haut possible.', 'Gainage pour rester droit.'],
    ['Tiens-toi à la rampe ou au mur.', 'Descends le talon sous la marche lentement, sans rebond.'],
    ['Faire des petits rebonds rapides.', 'Plier les genoux pour aider.'],
    'Souffle en montant, inspire en descendant.',
  ),
  'Mollets une jambe': c(
    ['Mollet de la jambe d’appui.', 'Fessier pour garder le bassin stable.'],
    ['Une main au mur pour l’équilibre.', 'Contrôle la descente.'],
    ['Pousser avec la main sur le mur.', 'Monter à moitié.'],
    'Souffle en montant, inspire en descendant.',
  ),
  'Abduction couché sur le côté': c(
    ['Moyen fessier (le côté de la hanche).', 'Abdos pour que le bassin ne bascule pas.'],
    ['Pointe du pied vers l’avant, pas vers le plafond.', 'Corps bien aligné, jambe légèrement en arrière.'],
    ['Monter trop haut en basculant le bassin vers l’arrière.', 'Lancer la jambe avec élan.'],
    'Souffle en montant la jambe, inspire en la redescendant.',
  ),

  // ---------- Pectoraux, épaules, triceps ----------
  Pompes: c(
    ['Pectoraux et triceps pour pousser.', 'Abdos et fessiers serrés : le corps est une planche.'],
    ['Mains un peu plus larges que les épaules, coudes à 45° du corps.', 'Tête dans l’alignement, regard vers le sol.'],
    ['Laisser le bassin tomber ou les fesses monter.', 'Coudes écartés à 90° : les épaules souffrent.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes pieds surélevés': c(
    ['Haut des pectoraux et épaules.', 'Gainage fort : le bassin a tendance à tomber.'],
    ['Pieds sur un support stable (canapé, banc).', 'Plus les pieds sont hauts, plus les épaules travaillent : commence bas.'],
    ['Creuser le dos.', 'Descendre la tête avant la poitrine.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes larges': c(
    ['Pectoraux : ils travaillent plus que dans une pompe classique.', 'Gainage abdominal.'],
    ['Mains nettement plus larges que les épaules, doigts vers l’avant.', 'Descends jusqu’où les épaules restent confortables.'],
    ['Mains trop larges : douleur à l’avant de l’épaule.', 'Amplitude trop courte.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes archer': c(
    ['Pectoraux et triceps du bras qui plie.', 'Gainage pour ne pas tourner le bassin.'],
    ['Le bras tendu sert d’aide, il reste presque droit.', 'Commence avec une petite amplitude de chaque côté.'],
    ['Pencher le bassin vers le côté qui travaille.', 'Plier les deux bras autant : ça redevient une pompe large.'],
    'Inspire en descendant d’un côté, souffle en remontant.',
  ),
  'Pompes inclinées': c(
    ['Pectoraux et triceps.', 'Gainage : corps droit des talons à la tête.'],
    ['Appui solide (table, plan de travail, banc) qui ne glisse pas.', 'Plus l’appui est haut, plus c’est facile.'],
    ['Fesses en arrière, corps cassé.', 'Coudes très écartés.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes claquées': c(
    ['Pectoraux et triceps : pousse le plus vite possible.', 'Gainage fort pour décoller tout le corps.'],
    ['Maîtrise d’abord 15 pompes classiques.', 'Rattrape-toi coudes souples, sur un tapis.'],
    ['Atterrir bras tendus.', 'Continuer quand la poussée devient molle : arrête la série.'],
    'Souffle fort pendant la poussée.',
  ),
  'Pompes sur les genoux': c(
    ['Pectoraux et triceps.', 'Abdos et fessiers pour garder la ligne genoux-épaules.'],
    ['Tapis sous les genoux.', 'Même technique que la pompe classique, coudes à 45°.'],
    ['Plier les hanches (fesses en l’air).', 'Descendre seulement la tête.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes piquées': c(
    ['Épaules (avant et milieu) et triceps.', 'Gainage pour garder les hanches hautes.'],
    ['Corps en V inversé, la tête descend devant les mains, pas entre elles.', 'Coudes vers l’arrière, pas sur les côtés.'],
    ['Laisser les hanches descendre : ça devient une pompe.', 'Se cogner la tête : descends doucement.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes pike surélevées': c(
    ['Épaules et triceps : on se rapproche du poirier.', 'Gainage fort.'],
    ['Pieds sur un support stable, hanches au-dessus des épaules.', 'Maîtrise d’abord les pompes piquées au sol.'],
    ['Cambrer le dos.', 'Descendre trop vite.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes hindoues': c(
    ['Épaules, pectoraux et triceps.', 'Abdos pour contrôler la vague du corps.'],
    ['Mouvement fluide et lent, poitrine qui frôle le sol.', 'Si tu as mal au bas du dos en fin de mouvement, relève moins le buste.'],
    ['Faire le mouvement d’un bloc, sans passer près du sol.', 'Aller trop vite.'],
    'Inspire en plongeant, souffle en remontant le buste.',
  ),
  'Dips sur banc': c(
    ['Triceps : ce sont eux qui tendent les bras.', 'Épaules basses, poitrine ouverte.'],
    ['Fesses près du banc, coudes vers l’arrière.', 'Descends jusqu’à 90° aux coudes, pas plus.'],
    ['Descendre trop bas : l’avant de l’épaule souffre.', 'Pousser avec les jambes.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Dips au sol': c(
    ['Triceps.', 'Fessiers pour garder les hanches décollées.'],
    ['Doigts vers les pieds ou sur le côté, comme c’est confortable pour les poignets.', 'Épaules loin des oreilles.'],
    ['Hausser les épaules.', 'Bouger avec les hanches au lieu des coudes.'],
    'Inspire en pliant les coudes, souffle en tendant les bras.',
  ),
  'Extension triceps au sol': c(
    ['Triceps : seuls les coudes bougent.', 'Gainage pour garder le corps droit.'],
    ['Sur les genoux pour commencer, tapis sous les coudes.', 'Mains un peu devant les épaules.'],
    ['Pousser avec les hanches.', 'Laisser tomber les avant-bras au sol.'],
    'Souffle en poussant, inspire en redescendant.',
  ),
  'Pompes diamant': c(
    ['Triceps et intérieur des pectoraux.', 'Gainage : corps droit.'],
    ['Mains sous la poitrine, pouces et index qui se touchent.', 'Coudes le long du corps.'],
    ['Coudes qui s’écartent.', 'Bassin qui tombe.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Pompes serrées': c(
    ['Triceps et pectoraux.', 'Gainage abdominal.'],
    ['Mains largeur d’épaules, coudes qui frôlent le corps.', 'Poignets sous les épaules.'],
    ['Coudes qui partent sur les côtés.', 'Amplitude trop courte.'],
    'Inspire en descendant, souffle en poussant.',
  ),
  'Y-T-W au sol': c(
    ['Bas des trapèzes et arrière des épaules.', 'Omoplates serrées vers le bas à chaque position.'],
    ['Allongé sur le ventre, front sur une serviette.', 'Pouces vers le plafond, mouvements lents.'],
    ['Lever le buste avec le bas du dos.', 'Hausser les épaules vers les oreilles.'],
    'Souffle en montant les bras, inspire en les reposant.',
  ),
  'Élévations latérales bouteilles': c(
    ['Milieu de l’épaule (deltoïde moyen).', 'Gainage pour ne pas balancer.'],
    ['Bouteilles bien fermées et légères.', 'Coudes légèrement fléchis, montée jusqu’à l’horizontale.'],
    ['Hausser les épaules.', 'Prendre de l’élan avec le buste.'],
    'Souffle en montant, inspire en descendant.',
  ),
  'Pompes scapulaires': c(
    ['Muscle sous l’omoplate (dentelé) et trapèzes : seules les omoplates bougent.', 'Gainage : corps en planche.'],
    ['Bras tendus tout le temps.', 'Petite amplitude, mouvement lent.'],
    ['Plier les coudes.', 'Laisser le bassin tomber.'],
    'Inspire en rapprochant les omoplates, souffle en les écartant.',
  ),
  'Planche épaules touchées': c(
    ['Abdos et obliques pour que le bassin ne tourne pas.', 'Épaules : la main au sol pousse fort.'],
    ['Pieds plus écartés pour plus de stabilité.', 'Sur les genoux pour débuter.'],
    ['Basculer le bassin à chaque touche.', 'Aller trop vite.'],
    'Respire régulièrement, une respiration toutes les 2 touches.',
  ),

  // ---------- Dos, biceps ----------
  'Rowing inversé sous une table': c(
    ['Dos : serre les omoplates en tirant.', 'Fessiers et abdos pour garder le corps droit.'],
    ['Vérifie que la table est lourde et solide avant tout.', 'Prise sur le bord, poitrine sous le bord.'],
    ['Laisser les hanches tomber.', 'Tirer avec le cou.'],
    'Souffle en tirant, inspire en redescendant.',
  ),
  'Rowing inversé jambes fléchies': c(
    ['Dos et biceps.', 'Fessiers pour garder les hanches hautes.'],
    ['Table ou barre solide, vérifie avant de t’y suspendre.', 'Pieds à plat, genoux à 90°.'],
    ['Hanches qui tombent.', 'Haussement d’épaules en tirant.'],
    'Souffle en tirant, inspire en redescendant.',
  ),
  'Rowing serviette': c(
    ['Dos : rapproche les omoplates à chaque tirage.', 'Gainage pour garder le corps droit.'],
    ['Porte fermée et tu tires vers toi (elle se plaque contre le cadre), ou un poteau solide.', 'Serviette épaisse et bien tenue.'],
    ['Tirer avec les bras seulement, sans serrer les omoplates.', 'Plier les hanches.'],
    'Souffle en tirant, inspire en revenant.',
  ),
  'Rowing un bras serviette': c(
    ['Dos du côté qui tire.', 'Abdos pour ne pas tourner le buste.'],
    ['Point d’accroche solide.', 'Pieds écartés pour l’équilibre.'],
    ['Tourner les épaules pour tirer.', 'Relâcher d’un coup en revenant.'],
    'Souffle en tirant, inspire en revenant.',
  ),
  'Superman rowing': c(
    ['Muscles du dos et arrière des épaules.', 'Fessiers pour soulager le bas du dos.'],
    ['Petite amplitude : le buste décolle à peine.', 'Front aligné avec le dos.'],
    ['Lever la tête vers le plafond.', 'Cambrer fortement.'],
    'Souffle en tirant les coudes, inspire en tendant les bras.',
  ),
  Superman: c(
    ['Muscles du bas du dos, fessiers et arrière des épaules.', 'Tout le corps se décolle en même temps.'],
    ['Petite amplitude, tiens 2 secondes en haut.', 'Regard vers le sol.'],
    ['Lever la tête vers le plafond.', 'Faire des mouvements rapides.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  Tractions: c(
    ['Grand dorsal : tire les coudes vers les hanches.', 'Abdos pour ne pas te balancer.'],
    ['Barre de porte bien fixée et testée.', 'Descends bras presque tendus, épaules engagées.'],
    ['Se balancer pour monter.', 'Monter à moitié, menton loin de la barre.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Tractions négatives': c(
    ['Grand dorsal : il freine la descente.', 'Abdos serrés, jambes immobiles.'],
    ['Monte avec une chaise, puis descends en 3 à 5 secondes.', 'Barre bien fixée.'],
    ['Lâcher en bas d’un coup.', 'Descendre trop vite.'],
    'Respire lentement pendant la descente.',
  ),
  'Tractions supination': c(
    ['Biceps et dos : paumes vers toi.', 'Abdos pour ne pas te balancer.'],
    ['Barre bien fixée.', 'Descends presque bras tendus.'],
    ['Se balancer.', 'Monter en avançant le menton.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Curl serviette isométrique': c(
    ['Biceps : tire comme pour monter un poids.', 'Coudes collés au corps.'],
    ['Pied sur le milieu de la serviette, tire contre le pied.', 'Pousse fort mais progressivement.'],
    ['Bloquer la respiration.', 'Tirer avec le dos en se penchant.'],
    'Respire calmement pendant la tenue, ne bloque pas.',
  ),
  'Curl sac à dos': c(
    ['Biceps.', 'Coude fixe contre le corps.'],
    ['Sac bien fermé, poignée solide, charge pesée.', 'Monte et descends en contrôle.'],
    ['Balancer le buste.', 'Avancer le coude en montant.'],
    'Souffle en montant, inspire en redescendant.',
  ),
  'Curl contre la jambe': c(
    ['Biceps : il tire contre ta jambe.', 'La jambe résiste pour doser la difficulté.'],
    ['Assis bien droit, pied opposé à plat.', 'Résistance progressive.'],
    ['Résister trop peu : le biceps ne travaille pas.', 'Tirer avec l’épaule.'],
    'Souffle en montant, inspire en redescendant.',
  ),

  // ---------- Abdos, gainage ----------
  'Gainage planche': c(
    ['Abdos profonds : rentre le nombril.', 'Fessiers serrés pour ne pas creuser le dos.'],
    ['Coudes sous les épaules.', 'Arrête si tu sens le bas du dos.'],
    ['Fesses trop hautes ou bassin qui tombe.', 'Regarder devant soi : la nuque se tord.'],
    'Respire calmement et régulièrement pendant la tenue.',
  ),
  'Hollow hold': c(
    ['Abdos : colle le bas du dos au sol.', 'Jambes et bras tendus, loin du corps.'],
    ['Si le bas du dos décolle, plie les genoux ou monte les jambes.', 'Menton légèrement rentré.'],
    ['Creuser le dos.', 'Bloquer la respiration.'],
    'Petites respirations régulières, le ventre reste serré.',
  ),
  'Mountain climber': c(
    ['Abdos et fléchisseurs de hanche.', 'Épaules qui poussent le sol.'],
    ['Mains sous les épaules, bassin bas.', 'Ralentis si tes hanches montent.'],
    ['Fesses en l’air.', 'Genoux qui ne viennent pas jusqu’à la poitrine.'],
    'Respire vite mais régulièrement, souffle tous les 2 genoux.',
  ),
  'Gainage latéral': c(
    ['Obliques et côté des fessiers.', 'Corps bien aligné.'],
    ['Coude sous l’épaule.', 'Sur les genoux pour débuter.'],
    ['Laisser les hanches tomber.', 'Tourner le buste vers le sol.'],
    'Respire calmement pendant la tenue.',
  ),
  'Dead bug': c(
    ['Abdos : le bas du dos reste collé au sol.', 'Coordination bras et jambe opposés.'],
    ['Va lentement, amplitude réduite si le dos décolle.', 'Genoux à 90° au départ.'],
    ['Aller trop vite.', 'Creuser le dos en tendant la jambe.'],
    'Souffle en tendant bras et jambe, inspire en revenant.',
  ),
  'Flutter kicks': c(
    ['Bas des abdos et fléchisseurs de hanche.', 'Ventre serré.'],
    ['Bas du dos collé au sol, mains sous les fesses.', 'Monte les jambes plus haut si le dos décolle.'],
    ['Jambes trop basses avec le dos creusé.', 'Bloquer la respiration.'],
    'Respire régulièrement, sans bloquer.',
  ),
  'Relevés de jambes au sol': c(
    ['Bas des abdos : ils montent le bassin en fin de mouvement.', 'Fléchisseurs de hanche pour monter les jambes.'],
    ['Bas du dos collé au sol à la descente.', 'Plie un peu les genoux si c’est trop dur.'],
    ['Laisser tomber les jambes.', 'Prendre de l’élan.'],
    'Souffle en montant les jambes, inspire en descendant.',
  ),
  'Bear crawl': c(
    ['Abdos et épaules.', 'Cuisses pour garder les genoux juste au-dessus du sol.'],
    ['Dos plat, hanches basses.', 'Petits pas.'],
    ['Fesses en l’air.', 'Genoux qui touchent le sol.'],
    'Respire régulièrement.',
  ),
  'Crunch vélo': c(
    ['Obliques et abdos.', 'Rotation du buste vers le genou.'],
    ['Mains derrière la tête sans tirer sur la nuque.', 'Mouvement contrôlé.'],
    ['Tirer la tête avec les mains.', 'Aller trop vite.'],
    'Souffle à chaque rotation.',
  ),
  'Russian twist': c(
    ['Obliques.', 'Abdos pour garder le buste incliné.'],
    ['Dos droit, pas arrondi.', 'Pieds au sol pour débuter.'],
    ['Bouger seulement les bras.', 'Arrondir le dos.'],
    'Souffle à chaque rotation.',
  ),
  'Planche avec rotation': c(
    ['Obliques et abdos.', 'Épaule d’appui stable.'],
    ['Épaule au-dessus du coude ou de la main.', 'Hanches hautes pendant la rotation.'],
    ['Hanches qui tombent en tournant.', 'Aller trop vite.'],
    'Souffle en tournant, inspire en revenant.',
  ),
};
