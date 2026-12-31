// Conseils d'exécution affichés sur la fiche exercice : quels muscles engager,
// les points de sécurité, les erreurs fréquentes et la respiration.
// Les conseils sont rangés par famille de mouvement (squat, soulevé de terre,
// développé, tirage…) : chaque exercice prend ceux de la première famille
// qui correspond à son nom, sinon ceux de son groupe musculaire.
import type { FicheExercice, Groupe } from './exercices';
import { typeExercice } from './exercices';
import { CONSEILS_MAISON } from './conseils-maison';
import { CONSEILS_SALLE } from './conseils-salle';

export type Conseils = {
  engager: string[]; // ce qu'il faut contracter ou activer
  securite: string[]; // points pour éviter la blessure
  erreurs: string[]; // erreurs fréquentes
  respiration: string;
};

type Famille = { motif: RegExp; conseils: Conseils };

const FAMILLES: Famille[] = [
  {
    motif: /romanian|kettlebell swing|good morning|jambes tendues|hyperextension|glute ham|superman/i,
    conseils: {
      engager: [
        'Ischio-jambiers et fessiers : ce sont eux qui ramènent le bassin vers l’avant.',
        'Gainage abdominal serré pour garder le dos fixe.',
        'Dorsaux engagés (« plie la barre ») pour garder la charge collée aux jambes.',
      ],
      securite: [
        'Dos plat du début à la fin : le mouvement vient des hanches, pas du bas du dos.',
        'Genoux légèrement fléchis, jamais verrouillés.',
        'Descends seulement tant que le dos reste plat, souvent vers le milieu des tibias.',
      ],
      erreurs: ['Arrondir le bas du dos pour descendre plus bas.', 'Transformer le mouvement en squat en pliant trop les genoux.'],
      respiration: 'Inspire et bloque en haut, descends, puis souffle en revenant debout.',
    },
  },
  {
    motif: /deadlift|soulevé de terre|rack pull|power clean|clean and jerk|snatch/i,
    conseils: {
      engager: [
        'Jambes : pousse le sol avec les pieds plutôt que de tirer avec le dos.',
        'Gainage abdominal fort, comme si tu allais prendre un coup dans le ventre.',
        'Dorsaux serrés pour garder la barre contre les jambes.',
      ],
      securite: [
        'Dos neutre (ni creusé, ni arrondi) avant de décoller la barre.',
        'Barre au-dessus du milieu du pied, au contact des tibias puis des cuisses.',
        'Ne te penche pas en arrière en haut : finis simplement debout, fessiers serrés.',
      ],
      erreurs: ['Arracher la barre d’un coup sec, bras pliés.', 'Laisser les hanches monter avant les épaules.'],
      respiration: 'Grande inspiration et ventre bloqué avant de tirer, souffle une fois debout.',
    },
  },
  {
    motif: /hip thrust|pont fessier|kickback fessier/i,
    conseils: {
      engager: [
        'Fessiers : serre-les fort en haut et tiens 1 seconde.',
        'Abdos engagés pour bloquer le bassin (bassin légèrement rentré).',
      ],
      securite: [
        'Ne creuse pas le bas du dos en haut : le mouvement s’arrête quand les hanches sont alignées.',
        'Menton rentré, regard vers l’avant plutôt que vers le plafond.',
        'Protège tes hanches avec un coussin sous la barre.',
      ],
      erreurs: ['Pousser avec les lombaires au lieu des fessiers.', 'Pieds trop loin, qui font travailler surtout les ischios.'],
      respiration: 'Souffle en montant, inspire en redescendant.',
    },
  },
  {
    motif: /fente|split squat|step-up|walking lunge/i,
    conseils: {
      engager: [
        'Fessiers et quadriceps de la jambe avant : c’est elle qui fait le travail.',
        'Gainage abdominal pour garder le buste droit et stable.',
      ],
      securite: [
        'Genou avant dans l’axe du pied, sans rentrer vers l’intérieur.',
        'Grand pas : le genou avant ne doit pas partir loin devant les orteils.',
        'Descends avec contrôle, le genou arrière frôle le sol sans le taper.',
      ],
      erreurs: ['Pousser avec la jambe arrière.', 'Pieds sur une même ligne, ce qui fait perdre l’équilibre.'],
      respiration: 'Inspire en descendant, souffle en remontant.',
    },
  },
  {
    motif: /squat|presse à cuisses|thruster|wall ball|pistol/i,
    conseils: {
      engager: [
        'Quadriceps et fessiers : pousse le sol avec tout le pied.',
        'Gainage abdominal serré pour garder le buste solide.',
        'Haut du dos engagé (omoplates serrées) quand la barre est sur le dos.',
      ],
      securite: [
        'Genoux dans l’axe des pieds : ils ne doivent pas rentrer vers l’intérieur.',
        'Dos neutre : descends seulement tant que le bas du dos ne s’arrondit pas.',
        'Talons au sol pendant tout le mouvement.',
      ],
      erreurs: ['Genoux qui se rapprochent en remontant.', 'Se pencher trop en avant et remonter avec le dos.'],
      respiration: 'Inspire et bloque avant de descendre, souffle en fin de montée.',
    },
  },
  {
    motif: /leg extension/i,
    conseils: {
      engager: ['Quadriceps : contracte-les fort en haut, 1 seconde.'],
      securite: [
        'Axe de la machine aligné avec tes genoux.',
        'Rouleau posé sur le bas des tibias, au-dessus des chevilles.',
        'Pas d’à-coups : monte et descends avec contrôle.',
      ],
      erreurs: ['Lancer la charge et laisser retomber.', 'Décoller les fesses du siège.'],
      respiration: 'Souffle en tendant les jambes, inspire en revenant.',
    },
  },
  {
    motif: /leg curl/i,
    conseils: {
      engager: ['Ischio-jambiers : ramène les talons vers les fesses.', 'Abdos engagés pour garder le bassin collé.'],
      securite: [
        'Axe de la machine aligné avec tes genoux.',
        'Bassin plaqué contre le banc : s’il se soulève, la charge est trop lourde.',
      ],
      erreurs: ['Cambrer le dos pour finir le mouvement.', 'Laisser la charge remonter vite.'],
      respiration: 'Souffle en pliant les jambes, inspire en revenant.',
    },
  },
  {
    motif: /mollets/i,
    conseils: {
      engager: ['Mollets : monte le plus haut possible sur la pointe des pieds et tiens 1 seconde.'],
      securite: [
        'Descends lentement pour bien étirer, sans rebond.',
        'Genoux fixes (légèrement fléchis), ce ne sont pas eux qui bougent.',
      ],
      erreurs: ['Faire des rebonds rapides sans amplitude.'],
      respiration: 'Souffle en montant, inspire en descendant.',
    },
  },
  {
    motif: /abducteur|adducteur/i,
    conseils: {
      engager: ['Hanches : écarte ou serre les jambes avec contrôle, sans élan.'],
      securite: ['Dos collé au dossier.', 'Amplitude confortable, sans forcer sur l’étirement.'],
      erreurs: ['Laisser les patins claquer en revenant.'],
      respiration: 'Souffle pendant l’effort, inspire en revenant.',
    },
  },
  {
    motif: /élévation|oiseau|face pull|reverse pec deck|rowing menton|y-t-w/i,
    conseils: {
      engager: [
        'Épaules : imagine que tu écartes les coudes, pas les mains.',
        'Gainage pour garder le buste immobile, sans élan.',
      ],
      securite: [
        'Charges légères : ces muscles sont petits, la technique prime sur le poids.',
        'Ne monte pas les bras au-dessus des épaules sur les élévations latérales.',
        'Épaules basses, loin des oreilles.',
      ],
      erreurs: ['Balancer le buste pour monter la charge.', 'Hausser les épaules pendant le mouvement.'],
      respiration: 'Souffle en montant, inspire en redescendant.',
    },
  },
  {
    motif: /dips|pompes|push-up|développé|press|chest|pec deck|écarté|arnold|handstand/i,
    conseils: {
      engager: [
        'Pectoraux, épaules et triceps travaillent ensemble pour pousser.',
        'Omoplates serrées et basses : elles forment une base stable pour les épaules.',
        'Gainage abdominal et fessiers pour ne pas cambrer.',
      ],
      securite: [
        'Coudes vers 45° du buste, pas écartés à 90° : ça protège les épaules.',
        'Poignets droits, alignés avec les avant-bras.',
        'Descends avec contrôle et garde une amplitude sans douleur à l’épaule.',
        'Avec une barre lourde, travaille avec un pareur ou des sécurités.',
      ],
      erreurs: ['Décoller les fesses ou trop cambrer pour pousser plus lourd.', 'Rebondir la barre sur la poitrine.'],
      respiration: 'Inspire en descendant, souffle en poussant.',
    },
  },
  {
    motif: /traction|pull-up|chin-up|muscle-up|tirage vertical|pull-over|pullover/i,
    conseils: {
      engager: [
        'Dorsaux : pense à tirer les coudes vers le bas et vers tes hanches.',
        'Omoplates abaissées avant de plier les bras.',
        'Gainage abdominal pour ne pas te balancer.',
      ],
      securite: [
        'Pas de tirage derrière la nuque : tire toujours devant toi, vers le haut de la poitrine.',
        'Redescends jusqu’à bras presque tendus, avec contrôle.',
        'Épaules loin des oreilles pendant tout le mouvement.',
      ],
      erreurs: ['Tirer avec les biceps en gardant les épaules hautes.', 'Se pencher très en arrière pour finir.'],
      respiration: 'Souffle en tirant, inspire en revenant.',
    },
  },
  {
    motif: /rowing\s|tirage|shrug|farmer/i, // « Rowing » seul = rameur, pas un tirage
    conseils: {
      engager: [
        'Haut du dos : serre les omoplates l’une vers l’autre en fin de mouvement.',
        'Tire avec les coudes, les mains ne font que tenir.',
        'Gainage abdominal fort pour garder le dos fixe.',
      ],
      securite: [
        'Dos plat, surtout buste penché : ne laisse jamais le bas du dos s’arrondir.',
        'Le buste reste immobile : pas d’élan pour ramener la charge.',
        'Nuque dans le prolongement du dos.',
      ],
      erreurs: ['Remonter le buste à chaque répétition.', 'Hausser les épaules au lieu de serrer les omoplates.'],
      respiration: 'Souffle en tirant, inspire en relâchant.',
    },
  },
  {
    motif: /curl/i,
    conseils: {
      engager: ['Biceps : contracte en haut, puis redescends lentement.', 'Gainage et fessiers serrés pour ne pas balancer.'],
      securite: [
        'Coudes fixes, collés au corps.',
        'Poignets droits, sans les casser vers l’arrière.',
        'Redescends jusqu’à bras presque tendus, sans claquer en bas.',
      ],
      erreurs: ['Balancer le dos pour monter la charge.', 'Avancer les coudes en fin de mouvement.'],
      respiration: 'Souffle en montant, inspire en descendant.',
    },
  },
  {
    motif: /triceps|barre au front|kickback|extension nuque/i,
    conseils: {
      engager: ['Triceps : tends complètement les bras et serre 1 seconde.', 'Gainage pour garder le buste immobile.'],
      securite: [
        'Coudes fixes et serrés : seuls les avant-bras bougent.',
        'Descends avec contrôle, surtout sur la barre au front, pour protéger les coudes.',
      ],
      erreurs: ['Écarter les coudes.', 'Pousser avec les épaules ou le buste.'],
      respiration: 'Souffle en tendant les bras, inspire en pliant.',
    },
  },
  {
    motif: /crunch|sit-up|relevé|toes-to-bar|roue abdominale|russian twist|bûcheron|flexions latérales/i,
    conseils: {
      engager: ['Abdominaux : enroule le buste vertèbre par vertèbre, ne tire pas avec les bras.'],
      securite: [
        'Ne tire pas sur la nuque : mains posées, regard vers le plafond ou les genoux.',
        'Bas du dos plaqué (ou dos neutre) : s’il se creuse, réduis l’amplitude.',
      ],
      erreurs: ['Utiliser l’élan des jambes ou des bras.', 'Aller trop vite, sans contrôle.'],
      respiration: 'Souffle en contractant, inspire en revenant.',
    },
  },
  {
    motif: /gainage|planche|hollow|dead bug|mountain climber/i,
    conseils: {
      engager: ['Abdos et fessiers serrés en même temps.', 'Imagine que tu rapproches tes côtes de ton bassin.'],
      securite: [
        'Corps aligné de la tête aux pieds : ni fesses en l’air, ni dos creusé.',
        'Arrête dès que le bas du dos se creuse.',
      ],
      erreurs: ['Bloquer la respiration.', 'Laisser le bassin tomber.'],
      respiration: 'Respire calmement et régulièrement pendant toute la tenue.',
    },
  },
];

const PAR_GROUPE: Record<Groupe, Conseils> = {
  Jambes: FAMILLES[4].conseils,
  'Pectoraux, épaules, triceps': FAMILLES[10].conseils,
  'Dos, biceps': FAMILLES[12].conseils,
  'Abdos, gainage': FAMILLES[16].conseils,
  CrossFit: {
    engager: ['Gainage abdominal du début à la fin, même quand la fatigue arrive.'],
    securite: [
      'La technique passe avant la vitesse : ralentis dès que le mouvement se dégrade.',
      'Adapte la charge (version Scaled) plutôt que de forcer en mauvaise position.',
    ],
    erreurs: ['Sacrifier l’amplitude pour aller plus vite.'],
    respiration: 'Garde une respiration régulière, souffle à chaque effort.',
  },
};

export function conseilsExercice(nom: string, fiche: FicheExercice): Conseils {
  const base = CONSEILS_MAISON[nom] ?? CONSEILS_SALLE[nom] ?? FAMILLES.find((f) => f.motif.test(nom))?.conseils ?? PAR_GROUPE[fiche.groupe];
  if (typeExercice(fiche) !== 'machine') return base;
  // Sur machine : le réglage compte autant que la technique.
  return {
    ...base,
    securite: [
      'Règle le siège et les appuis avant de commencer : l’axe de la machine doit être aligné avec ton articulation.',
      ...base.securite,
    ],
  };
}
