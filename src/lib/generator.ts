// Générateur "hors ligne" : il construit un programme à partir de règles
// d'entraînement classiques. Il sert de solution de secours quand l'IA
// n'est pas encore branchée (ou pas de réseau).

import type { AiPlan, Exercise, Materiel, ModeleProgramme, Objectif, Profile, Program, Session, Week } from './types';
import { ficheExercice, typeExercice } from './exercices';
import { OBJECTIF_LABELS } from './types';

// Un "mouvement" est une famille d'exercices (ex : pousser horizontalement).
// Pour chaque matériel on choisit une variante adaptée.
type Mouvement =
  | 'squat'
  | 'charniere'
  | 'fente'
  | 'pousseeHorizontale'
  | 'pousseeVerticale'
  | 'tirageHorizontal'
  | 'tirageVertical'
  | 'biceps'
  | 'triceps'
  | 'epaulesIsolation'
  | 'mollets'
  | 'gainage';

const EXERCICES: Record<Mouvement, Record<Materiel, string[]>> = {
  squat: {
    salle: ['Squat barre', 'Presse à cuisses', 'Hack squat'],
    halteres: ['Goblet squat', 'Squat haltères', 'Squat sumo haltère', 'Split squat haltères'],
    poids_du_corps: ['Squat poids du corps', 'Squat sauté', 'Split squat', 'Squat révérence', 'Pistol squat', 'Sissy squat'],
  },
  charniere: {
    salle: ['Romanian deadlift', 'Deadlift', 'Leg curl'],
    halteres: ['Romanian deadlift haltères', 'Hip thrust haltère', 'Romanian deadlift jambes tendues haltères', 'Pont fessier une jambe'],
    poids_du_corps: ['Hip thrust au sol', 'Pont fessier une jambe', 'Nordic curl', 'Pont fessier pieds surélevés', 'Good morning poids du corps', 'Pont fessier marché'],
  },
  fente: {
    salle: ['Fentes bulgares', 'Fentes marchées'],
    halteres: ['Fentes bulgares haltères', 'Fentes arrière haltères', 'Fentes avant haltères', 'Step-up haltères'],
    poids_du_corps: ['Fentes arrière', 'Fentes avant', 'Step-up sur banc', 'Fentes sautées', 'Skater hops', 'Squat révérence'],
  },
  pousseeHorizontale: {
    salle: ['Développé couché', 'Développé incliné haltères', 'Dips'],
    halteres: ['Développé couché haltères', 'Développé incliné haltères', 'Pompes', 'Écarté couché haltères'],
    poids_du_corps: ['Pompes', 'Pompes pieds surélevés', 'Pompes larges', 'Pompes archer', 'Pompes inclinées', 'Pompes claquées'],
  },
  pousseeVerticale: {
    salle: ['Développé militaire', 'Développé épaules haltères'],
    halteres: ['Développé épaules haltères', 'Arnold press', 'Développé épaules assis haltères'],
    poids_du_corps: ['Pompes piquées', 'Pompes pike surélevées', 'Pompes hindoues'],
  },
  tirageHorizontal: {
    salle: ['Rowing barre', 'Tirage horizontal poulie', 'Rowing haltère'],
    halteres: ['Rowing haltère un bras', 'Rowing haltères buste penché', 'Rowing incliné haltères'],
    poids_du_corps: ['Rowing inversé sous une table', 'Rowing serviette', 'Rowing inversé jambes fléchies', 'Rowing un bras serviette', 'Superman rowing'],
  },
  tirageVertical: {
    salle: ['Tractions', 'Tirage vertical poulie'],
    halteres: ['Pull-over haltère', 'Rowing haltère prise haute', 'Pull-over haltère bras tendus'],
    poids_du_corps: ['Tractions', 'Tractions négatives', 'Superman'],
  },
  biceps: {
    salle: ['Curl barre EZ', 'Curl poulie'],
    halteres: ['Curl haltères', 'Curl marteau', 'Curl concentré', 'Curl Zottman'],
    poids_du_corps: ['Curl serviette isométrique', 'Curl sac à dos', 'Tractions supination', 'Curl contre la jambe'],
  },
  triceps: {
    salle: ['Extension triceps poulie', 'Barre au front'],
    halteres: ['Extension nuque haltère', 'Kickback haltère', 'Barre au front haltères', 'Dips sur banc'],
    poids_du_corps: ['Pompes diamant', 'Dips sur banc', 'Extension triceps au sol', 'Dips au sol', 'Pompes serrées'],
  },
  epaulesIsolation: {
    salle: ['Élévations latérales', 'Face pull poulie'],
    halteres: ['Élévations latérales haltères', 'Oiseau haltères', 'Élévations frontales'],
    poids_du_corps: ['Y-T-W au sol', 'Élévations latérales bouteilles', 'Pompes scapulaires', 'Planche épaules touchées'],
  },
  mollets: {
    salle: ['Mollets debout machine', 'Mollets à la presse'],
    halteres: ['Mollets debout haltères', 'Mollets une jambe'],
    poids_du_corps: ['Mollets sur une marche', 'Mollets une jambe'],
  },
  gainage: {
    salle: ['Relevés de jambes suspendu', 'Crunch poulie'],
    halteres: ['Gainage planche', 'Russian twist haltère', 'Flexions latérales haltère', 'Dead bug'],
    poids_du_corps: ['Gainage planche', 'Hollow hold', 'Mountain climber', 'Gainage latéral', 'Dead bug', 'Flutter kicks', 'Planche épaules touchées', 'Relevés de jambes au sol', 'Bear crawl', 'Crunch vélo', 'Russian twist'],
  },
};

// Variantes sur machine guidée, utilisées quand le profil préfère les machines.
const MACHINES: Record<Mouvement, string[]> = {
  squat: ['Squat Smith machine'],
  charniere: ['Leg curl assis', 'Romanian deadlift Smith machine'],
  fente: ['Leg extension'],
  pousseeHorizontale: ['Chest press machine', 'Développé incliné machine', 'Développé couché Smith machine'],
  pousseeVerticale: ['Shoulder press machine'],
  tirageHorizontal: ['Rowing machine'],
  tirageVertical: ['High row machine', 'Tirage vertical prise serrée'],
  biceps: ['Curl machine', 'Curl pupitre machine'],
  triceps: ['Extension triceps machine', 'Dips machine'],
  epaulesIsolation: ['Élévations latérales poulie', 'Reverse pec deck'],
  mollets: ['Mollets assis machine'],
  gainage: ['Crunch machine'],
};

// Autres exercices proches, proposés quand on remplace un exercice.
const PROCHES: Partial<Record<Mouvement, string[]>> = {
  charniere: ['Hip thrust barre', 'Hyperextensions', 'Abducteurs machine'],
  fente: ['Adducteurs machine'],
  pousseeHorizontale: ['Pec deck', 'Écarté poulie vis-à-vis'],
  tirageVertical: ['Pullover poulie'],
};

const estMachine = (nom: string) => {
  const fiche = ficheExercice(nom);
  return fiche ? typeExercice(fiche) === 'machine' : false;
};

// Variantes d'un mouvement selon le matériel et la préférence machines / poids libres.
function variantesPour(mvt: Mouvement, profil: Profile): string[] {
  const base = EXERCICES[mvt][profil.materiel];
  if (profil.materiel !== 'salle' || !profil.preference || profil.preference === 'mixte') return base;
  if (profil.preference === 'machines') {
    const machines = [...base, ...MACHINES[mvt]].filter(estMachine);
    return machines.length ? machines : base;
  }
  const libres = base.filter((n) => !estMachine(n));
  return libres.length ? libres : base;
}

// Exercices qui travaillent la même chose qu'un exercice donné (même mouvement),
// tous matériels confondus : ce sont les premières propositions pour le remplacer.
export function exercicesProches(nom: string): string[] {
  const trouves = new Set<string>();
  for (const mvt of Object.keys(EXERCICES) as Mouvement[]) {
    const famille = [
      ...EXERCICES[mvt].salle,
      ...MACHINES[mvt],
      ...EXERCICES[mvt].halteres,
      ...EXERCICES[mvt].poids_du_corps,
      ...(PROCHES[mvt] ?? []),
    ];
    if (famille.includes(nom)) famille.forEach((n) => trouves.add(n));
  }
  trouves.delete(nom);
  return [...trouves];
}

// Gros exercices polyarticulaires : on les place en début de séance.
const POLYARTICULAIRES: Mouvement[] = [
  'squat',
  'charniere',
  'pousseeHorizontale',
  'pousseeVerticale',
  'tirageHorizontal',
  'tirageVertical',
];

// Ordre des mouvements : les gros exercices d'abord, et on évite d'enchaîner deux
// exercices qui fatiguent la même zone (ex : pecs, puis épaules latérales, puis pecs).
type Modele = { nom: string; focus: string; mouvements: Mouvement[] };

const FULL_A: Modele = {
  nom: 'Full body A',
  focus: 'Corps entier, accent jambes',
  mouvements: ['squat', 'pousseeHorizontale', 'tirageHorizontal', 'fente', 'epaulesIsolation', 'biceps', 'gainage'],
};
const FULL_B: Modele = {
  nom: 'Full body B',
  focus: 'Corps entier, accent chaîne arrière',
  mouvements: ['charniere', 'pousseeVerticale', 'tirageVertical', 'fente', 'triceps', 'mollets', 'gainage'],
};
const FULL_C: Modele = {
  nom: 'Full body C',
  focus: 'Corps entier, accent haut du corps',
  mouvements: ['squat', 'tirageVertical', 'pousseeHorizontale', 'charniere', 'epaulesIsolation', 'biceps', 'triceps'],
};
const HAUT_A: Modele = {
  nom: 'Haut du corps A',
  focus: 'Pectoraux, dos, bras',
  mouvements: ['pousseeHorizontale', 'tirageHorizontal', 'pousseeVerticale', 'tirageVertical', 'triceps', 'biceps', 'epaulesIsolation'],
};
const BAS_A: Modele = {
  nom: 'Bas du corps A',
  focus: 'Quadriceps, fessiers',
  mouvements: ['squat', 'charniere', 'fente', 'mollets', 'gainage'],
};
const HAUT_B: Modele = {
  nom: 'Haut du corps B',
  focus: 'Dos, épaules, bras',
  mouvements: ['tirageVertical', 'pousseeVerticale', 'tirageHorizontal', 'pousseeHorizontale', 'biceps', 'epaulesIsolation', 'triceps'],
};
const BAS_B: Modele = {
  nom: 'Bas du corps B',
  focus: 'Ischios, fessiers',
  mouvements: ['charniere', 'squat', 'mollets', 'fente', 'gainage'],
};
const PUSH: Modele = {
  nom: 'Push',
  focus: 'Pectoraux, épaules, triceps',
  // Pecs, puis épaules latérales (peu sollicitées au développé), puis à nouveau une poussée.
  mouvements: ['pousseeHorizontale', 'epaulesIsolation', 'pousseeVerticale', 'gainage', 'pousseeHorizontale', 'triceps'],
};
const PULL: Modele = {
  nom: 'Pull',
  focus: 'Dos, biceps',
  // Dos, puis chaîne arrière (le dos récupère), puis à nouveau du dos.
  mouvements: ['tirageVertical', 'charniere', 'tirageHorizontal', 'biceps', 'epaulesIsolation', 'biceps'],
};
const LEGS: Modele = {
  nom: 'Legs',
  focus: 'Jambes complètes',
  mouvements: ['squat', 'charniere', 'fente', 'mollets', 'gainage'],
};

// Choix de la répartition (le "split") selon le nombre de séances par semaine.
function choisirSplit(jours: number, niveau: Profile['niveau']): Modele[] {
  if (jours <= 2) return [FULL_A, FULL_B];
  if (jours === 3) return niveau === 'debutant' ? [FULL_A, FULL_B, FULL_C] : [PUSH, PULL, LEGS];
  if (jours === 4) return [HAUT_A, BAS_A, HAUT_B, BAS_B];
  if (jours === 5) return [PUSH, PULL, LEGS, HAUT_A, BAS_B];
  return [PUSH, PULL, LEGS, { ...PUSH, nom: 'Push B' }, { ...PULL, nom: 'Pull B' }, { ...LEGS, nom: 'Legs B' }];
}

// Séries, répétitions et repos selon l'objectif.
const PARAMS: Record<Objectif, { series: number; repsPoly: string; repsIso: string; repos: number; reposIso: number }> = {
  force: { series: 5, repsPoly: '4-6', repsIso: '8-10', repos: 180, reposIso: 90 },
  masse: { series: 4, repsPoly: '6-10', repsIso: '10-12', repos: 120, reposIso: 75 },
  seche: { series: 3, repsPoly: '10-12', repsIso: '12-15', repos: 75, reposIso: 45 },
  forme: { series: 3, repsPoly: '10-12', repsIso: '12-15', repos: 90, reposIso: 60 },
};

function nombreExercices(dureeSeance: number) {
  if (dureeSeance <= 45) return 4;
  if (dureeSeance <= 60) return 5;
  if (dureeSeance <= 75) return 6;
  return 7;
}

// Périodisation : on monte l'intensité 3 semaines puis 1 semaine de décharge.
export function phaseSemaine(numero: number, total: number) {
  const estDecharge = numero % 4 === 0 && numero !== total;
  if (estDecharge) return { theme: 'Décharge', rpe: 6, deltaSeries: -1 };
  if (numero === total && total >= 4) return { theme: 'Test et pic', rpe: 9, deltaSeries: 0 };
  const position = ((numero - 1) % 4) + 1; // 1, 2 ou 3 dans le bloc
  const themes = ['Accumulation', 'Progression', 'Intensification'];
  return { theme: themes[position - 1], rpe: 6 + position, deltaSeries: 0 };
}

function construireSeance(modele: Modele, jour: number, profil: Profile, semaine: number, totalSemaines: number): Session {
  const params = PARAMS[profil.objectif];
  const phase = phaseSemaine(semaine, totalSemaines);
  const ajustNiveau = profil.niveau === 'debutant' ? -1 : profil.niveau === 'avance' ? 1 : 0;
  const deja = new Map<Mouvement, number>();

  const exercices: Exercise[] = modele.mouvements.slice(0, nombreExercices(profil.dureeSeance)).map((mvt) => {
    const variantes = variantesPour(mvt, profil);
    // On fait tourner les variantes d'un bloc de 4 semaines à l'autre pour varier.
    const index = (deja.get(mvt) ?? 0) + Math.floor((semaine - 1) / 4);
    deja.set(mvt, (deja.get(mvt) ?? 0) + 1);
    const poly = POLYARTICULAIRES.includes(mvt);
    const gainage = mvt === 'gainage';
    const series = Math.max(2, (poly ? params.series : params.series - 1) + ajustNiveau + phase.deltaSeries);

    return {
      nom: variantes[index % variantes.length],
      series,
      reps: gainage ? '30-45 s' : poly ? params.repsPoly : params.repsIso,
      repos: poly ? params.repos : params.reposIso,
      intensite: `RPE ${poly ? phase.rpe : Math.min(phase.rpe + 1, 9)}`,
      conseil:
        poly && semaine === 1
          ? 'Trouve une charge où il te reste 2 à 3 répétitions en réserve.'
          : phase.theme === 'Décharge' && poly
            ? 'Décharge : environ 15 % plus léger que la semaine dernière.'
            : undefined,
    };
  });

  return { jour, nom: modele.nom, focus: modele.focus, exercices };
}

export function genererProgrammeLocal(profil: Profile): Program {
  const split = choisirSplit(profil.joursParSemaine, profil.niveau);
  const semaines: Week[] = [];

  for (let s = 1; s <= profil.semaines; s++) {
    const sessions = Array.from({ length: profil.joursParSemaine }, (_, i) =>
      construireSeance(split[i % split.length], i + 1, profil, s, profil.semaines),
    );
    semaines.push({ numero: s, theme: phaseSemaine(s, profil.semaines).theme, sessions });
  }

  return {
    id: String(Date.now()),
    titre: `${OBJECTIF_LABELS[profil.objectif]} · ${profil.semaines} semaines`,
    description: `${profil.joursParSemaine} séances par semaine de ${profil.dureeSeance} min. Intensité progressive avec une semaine de décharge toutes les 4 semaines.`,
    createdAt: new Date().toISOString(),
    source: 'local',
    semaines,
  };
}

// Transforme le plan de l'IA (une semaine type + progression) en programme complet.
export function developperPlan(plan: AiPlan): Program {
  const semaines: Week[] = plan.progression.map((p) => ({
    numero: p.numero,
    theme: p.theme,
    sessions: plan.seances.map((seance) => ({
      ...seance,
      exercices: seance.exercices.map((ex) => ({
        ...ex,
        series: Math.max(1, ex.series + p.deltaSeries),
        intensite: `RPE ${p.rpe}`,
        conseil: p.numero === 1 ? ex.conseil : undefined,
      })),
    })),
  }));

  return {
    id: String(Date.now()),
    titre: plan.titre,
    description: plan.description,
    createdAt: new Date().toISOString(),
    source: 'ia',
    semaines,
  };
}

// Construit un programme à partir d'une semaine type faite à la main.
// Si on modifie un programme existant, les semaines déjà commencées
// (au moins une séance remplie) sont gardées telles quelles pour ne pas
// mélanger l'historique.
export function construireDepuisModele(
  modele: ModeleProgramme,
  existant?: Program,
  semainesCommencees: Set<number> = new Set(),
): Program {
  const semaines: Week[] = [];
  for (let n = 1; n <= modele.semaines; n++) {
    const ancienne = existant?.semaines.find((s) => s.numero === n);
    if (ancienne && semainesCommencees.has(n)) {
      semaines.push(ancienne);
      continue;
    }
    const phase = modele.progression === 'auto' ? phaseSemaine(n, modele.semaines) : null;
    semaines.push({
      numero: n,
      theme: phase?.theme ?? 'Programme perso',
      sessions: modele.seances.map((seance, i) => ({
        ...seance,
        jour: i + 1,
        exercices: seance.exercices.map((ex) => ({
          ...ex,
          series: Math.max(1, ex.series + (phase?.deltaSeries ?? 0)),
          intensite: phase ? `RPE ${phase.rpe}` : ex.intensite,
        })),
      })),
    });
  }
  return {
    id: existant?.id ?? String(Date.now()),
    titre: modele.titre.trim() || 'Mon programme',
    description: `${modele.seances.length} séances par semaine, créé par toi.${
      modele.progression === 'auto' ? ' Intensité progressive avec une semaine de décharge toutes les 4 semaines.' : ''
    }`,
    createdAt: existant?.createdAt ?? new Date().toISOString(),
    source: 'perso',
    semaines,
  };
}
