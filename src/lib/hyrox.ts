// Partie HYROX : la course, les 8 stations, un générateur de programme et les temps.
// Tout fonctionne hors ligne.
//
// Une course HYROX, c'est 8 fois : 1 km de course + 1 station de travail.
// Les stations sont toujours dans le même ordre (voir STATIONS).
// Les charges indiquées sont celles de la catégorie « Open » (la plus courante).
// Elles peuvent changer d'une saison à l'autre : à vérifier sur le site officiel.

import { phaseSemaine } from './generator';
import type { Materiel, Profile, Sexe } from './types';
import type { Ressenti } from './crossfit';

// ---------- Les 8 stations ----------

export type Station = {
  nom: string;
  course: string; // le travail en course, ex : "1000 m"
  charge?: { homme: string; femme: string };
  // Ce qu'on fait sans le matériel de la salle.
  maison: string;
  conseil: string;
};

export const STATIONS: Station[] = [
  {
    nom: 'SkiErg',
    course: '1000 m',
    maison: 'Burpees lents ou mountain climbers (environ 4 min)',
    conseil: 'Tire avec tout le corps : bras, puis hanches qui se plient. Ne pars pas trop vite, c’est la 1re station.',
  },
  {
    nom: 'Sled push',
    course: '50 m (4 × 12,5 m)',
    charge: { homme: '152 kg (traîneau compris)', femme: '102 kg (traîneau compris)' },
    maison: 'Fentes sautées et sprints courts en montée',
    conseil: 'Bras tendus ou fléchis, corps penché à 45°, petits pas rapides. Ne t’arrête pas : relancer coûte cher.',
  },
  {
    nom: 'Sled pull',
    course: '50 m (4 × 12,5 m)',
    charge: { homme: '103 kg (traîneau compris)', femme: '78 kg (traîneau compris)' },
    maison: 'Rowing serviette et bear crawl',
    conseil: 'Recule en tirant la corde main sur main, jambes fléchies, et utilise le poids du corps vers l’arrière.',
  },
  {
    nom: 'Burpee broad jumps',
    course: '80 m',
    maison: 'Burpees avec un saut en avant (même chose, il faut juste de la place)',
    conseil: 'Trouve un rythme régulier que tu peux garder. Respire en bas, saute en expirant.',
  },
  {
    nom: 'Rameur',
    course: '1000 m',
    maison: 'Squats sautés et mountain climbers, 30 s chacun en alternance (environ 4 min)',
    conseil: 'Jambes, puis buste, puis bras. Vise un rythme de 24 à 28 coups par minute.',
  },
  {
    nom: 'Farmers carry',
    course: '200 m',
    charge: { homme: '2 × 24 kg', femme: '2 × 16 kg' },
    maison: 'Deux sacs chargés ou deux bidons d’eau, à porter en marchant',
    conseil: 'Épaules basses, gainage serré, pas rapides. Pose le moins souvent possible.',
  },
  {
    nom: 'Sandbag lunges',
    course: '100 m',
    charge: { homme: '20 kg', femme: '10 kg' },
    maison: 'Fentes marchées avec un sac à dos chargé',
    conseil: 'Le genou arrière touche le sol à chaque pas. Buste droit, sac sur les épaules.',
  },
  {
    nom: 'Wall balls',
    course: '100 lancers',
    charge: { homme: '6 kg, cible à 3 m', femme: '4 kg, cible à 2,7 m' },
    maison: 'Squats avec un lancer de bras vers le haut (ou squat + développé avec un sac)',
    conseil: 'Squat complet, puis lance avec les jambes. Fais des séries courtes (15 à 25) avec de petites pauses.',
  },
];

export const chargeStation = (station: Station, sexe: Sexe) =>
  station.charge ? (sexe === 'femme' ? station.charge.femme : station.charge.homme) : undefined;

// ---------- Programme ----------

export type TypeSeanceHx = 'endurance' | 'fractionne' | 'stations' | 'enchaine' | 'test';

export const TYPE_HX_LABELS: Record<TypeSeanceHx, string> = {
  endurance: 'Course endurance',
  fractionne: 'Fractionné',
  stations: 'Stations',
  enchaine: 'Course + stations',
  test: 'Test',
};

export const TYPE_HX_EXPLICATIONS: Record<TypeSeanceHx, string> = {
  endurance: 'Course facile : tu dois pouvoir parler en courant. C’est la base de ton endurance.',
  fractionne: 'Des kilomètres plus rapides, au rythme visé le jour de la course, avec du repos entre chaque.',
  stations: 'Le travail des stations, en plusieurs séries, pour la force et l’endurance musculaire.',
  enchaine: 'Course puis station sans pause, comme en course : on apprend à courir avec les jambes lourdes.',
  test: 'Une demi-course HYROX chronométrée. Tu la refais à la fin pour mesurer tes progrès.',
};

export type BlocHx = {
  titre: string;
  detail?: string;
  type: 'course' | 'station' | 'renfo' | 'retour';
};

export type SeanceHx = {
  jour: number;
  nom: string;
  type: TypeSeanceHx;
  duree: number; // minutes (environ)
  objectif: string;
  echauffement: string[];
  blocs: BlocHx[];
};

export type SemaineHx = { numero: number; theme: string; seances: SeanceHx[] };

export type ProgrammeHx = {
  id: string;
  titre: string;
  description: string;
  createdAt: string;
  semaines: SemaineHx[];
};

export type SeanceHxLog = {
  terminee: boolean;
  date?: string; // date ISO de la séance
  faits: number[]; // index des blocs cochés
  temps?: number | null; // temps total en secondes (chrono)
  km?: number | null; // distance courue
  ressenti?: Ressenti;
  notes?: string;
};

export const cleSeanceHx = (semaine: number, jour: number) => `${semaine}-${jour}`;

const arrondi5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

// Volume d'une station en séries (pour les séances "Stations" et "Course + stations").
function travailStation(s: Station, materiel: Materiel, f: number): string {
  const salle = materiel === 'salle';
  const n = (x: number) => Math.max(1, Math.round(x * f));
  // Distances arrondies (10 m, ou 50 m pour les machines).
  const d = (x: number, pas: number) => Math.max(pas, Math.round((x * f) / pas) * pas);
  switch (s.nom) {
    case 'SkiErg':
      return salle ? `${d(250, 50)} m` : `${n(15)} burpees`;
    case 'Sled push':
      return salle ? '2 × 12,5 m' : `${n(20)} fentes sautées`;
    case 'Sled pull':
      return salle ? '2 × 12,5 m' : `${n(15)} rowing serviette`;
    case 'Burpee broad jumps':
      return `${n(10)} burpee broad jumps`;
    case 'Rameur':
      return salle ? `${d(250, 50)} m` : `${n(20)} squats sautés`;
    case 'Farmers carry':
      return `${d(50, 10)} m`;
    case 'Sandbag lunges':
      return `${d(25, 5)} m de fentes`;
    default:
      return salle ? `${n(25)} wall balls` : `${n(25)} squats avec lancer de bras`;
  }
}

const nomStation = (s: Station, materiel: Materiel) =>
  materiel === 'salle' || s.nom === 'Burpee broad jumps' ? s.nom : `${s.nom} (version maison)`;

function echauffementHx(type: TypeSeanceHx): string[] {
  const base = ['5 min de footing très lent', 'Mobilité : chevilles, hanches, épaules (3 min)'];
  if (type === 'endurance') return base;
  return [...base, '3 accélérations progressives de 20 s', '1 tour léger des mouvements de la séance'];
}

function seanceHx(type: TypeSeanceHx, jour: number, numero: number, profil: Profile, f: number, decharge: boolean): SeanceHx {
  const m = profil.materiel;
  const sexe = profil.sexe;
  const debutant = profil.niveau === 'debutant';
  const avance = profil.niveau === 'avance';
  // Les stations tournent d'une semaine à l'autre.
  const tour = (k: number) => STATIONS[(numero * 3 + jour + k) % STATIONS.length];
  const detailStation = (s: Station) => {
    const charge = chargeStation(s, sexe);
    return m === 'salle' ? (charge ? `Charge course : ${charge}. ${s.conseil}` : s.conseil) : `Sans machine : ${s.maison}.`;
  };

  if (type === 'endurance') {
    const minutes = arrondi5((debutant ? 25 : avance ? 45 : 35) * f);
    return {
      jour,
      nom: `Footing ${minutes} min`,
      type,
      duree: minutes + 10,
      objectif: 'Allure facile, tu peux parler. Si tu es essoufflé, ralentis ou marche un peu.',
      echauffement: echauffementHx(type),
      blocs: [
        { type: 'course', titre: `${minutes} min de course facile`, detail: 'Environ 65 à 75 % de ta fréquence cardiaque max.' },
        { type: 'renfo', titre: 'Gainage : 3 × 30 s de planche' },
        { type: 'retour', titre: '5 min d’étirements' },
      ],
    };
  }

  if (type === 'fractionne') {
    const reps = Math.max(2, (debutant ? 3 : avance ? 6 : 4) + (decharge ? -1 : 0) + (f > 1.15 ? 1 : 0));
    const repos = debutant ? '2 min' : '90 s';
    return {
      jour,
      nom: `${reps} × 1 km`,
      type,
      duree: reps * 7 + 15,
      objectif: 'Chaque kilomètre au rythme que tu veux tenir en course, le même du 1er au dernier.',
      echauffement: echauffementHx(type),
      blocs: [
        ...Array.from({ length: reps }, (_, i) => ({
          type: 'course' as const,
          titre: `Km ${i + 1}`,
          detail: i < reps - 1 ? `Puis ${repos} de récupération en marchant` : 'Dernier : garde le même rythme',
        })),
        { type: 'retour', titre: '5 min de footing lent' },
      ],
    };
  }

  if (type === 'stations') {
    const series = debutant ? 3 : 4;
    const choix = [tour(0), tour(3), tour(5)];
    return {
      jour,
      nom: `Stations : ${choix.map((s) => s.nom).join(', ')}`,
      type,
      duree: 50,
      objectif: `${series} tours. Repos 1 min 30 entre les tours, pas entre les stations.`,
      echauffement: echauffementHx(type),
      blocs: [
        ...choix.map((s): BlocHx => ({ type: 'station', titre: `${series} × ${nomStation(s, m)} : ${travailStation(s, m, f)}`, detail: detailStation(s) })),
        { type: 'renfo', titre: m === 'salle' ? 'Renfo : 3 × 10 fentes bulgares par jambe' : 'Renfo : 3 × 10 fentes arrière par jambe' },
        { type: 'renfo', titre: 'Gainage : 3 × 30 s de planche latérale par côté' },
      ],
    };
  }

  if (type === 'enchaine') {
    const tours = Math.max(2, (debutant ? 2 : avance ? 4 : 3) + (decharge ? -1 : 0));
    const course = debutant ? '500 m' : '1 km';
    const blocs: BlocHx[] = [];
    for (let i = 0; i < tours; i++) {
      const s = tour(i * 2);
      blocs.push({ type: 'course', titre: `Tour ${i + 1} : ${course} de course` });
      blocs.push({ type: 'station', titre: `${nomStation(s, m)} : ${travailStation(s, m, f * 1.5)}`, detail: detailStation(s) });
    }
    blocs.push({ type: 'retour', titre: '5 min de marche et étirements' });
    return {
      jour,
      nom: `${tours} tours course + station`,
      type,
      duree: tours * 10 + 15,
      objectif: 'Enchaîne sans pause entre la course et la station. Repos 2 min entre les tours si besoin.',
      echauffement: echauffementHx(type),
      blocs,
    };
  }

  // Test : une demi-course, 4 × (1 km + station réduite de moitié), chronométrée.
  const blocs: BlocHx[] = [];
  const moitie: Record<string, string> = {
    SkiErg: m === 'salle' ? '500 m' : '20 burpees',
    'Sled push': m === 'salle' ? '25 m' : '30 fentes sautées',
    'Sled pull': m === 'salle' ? '25 m' : '25 rowing serviette',
    'Burpee broad jumps': '40 m',
    Rameur: m === 'salle' ? '500 m' : '30 squats sautés',
    'Farmers carry': '100 m',
    'Sandbag lunges': '50 m',
    'Wall balls': '50 lancers',
  };
  const course = debutant ? '500 m' : '1 km';
  STATIONS.filter((_, i) => i % 2 === 0).forEach((s, i) => {
    blocs.push({ type: 'course', titre: `${course} de course (${i + 1}/4)` });
    blocs.push({ type: 'station', titre: `${nomStation(s, m)} : ${moitie[s.nom]}`, detail: detailStation(s) });
  });
  return {
    jour,
    nom: 'Test : demi-HYROX',
    type: 'test',
    duree: 45,
    objectif: 'Lance le chrono au départ et arrête-le à la fin. Note ton temps : tu le compareras au test de fin de programme.',
    echauffement: echauffementHx('test'),
    blocs,
  };
}

const MODELES: Record<number, TypeSeanceHx[]> = {
  2: ['fractionne', 'enchaine'],
  3: ['endurance', 'stations', 'enchaine'],
  4: ['fractionne', 'stations', 'endurance', 'enchaine'],
  5: ['fractionne', 'stations', 'endurance', 'enchaine', 'endurance'],
};

export function genererProgrammeHx(profil: Profile, graine = Date.now()): ProgrammeHx {
  const total = Math.max(1, profil.semaines);
  const jours = Math.min(5, Math.max(2, profil.joursParSemaine));
  const modele = MODELES[jours];
  const semaines: SemaineHx[] = [];
  for (let numero = 1; numero <= total; numero++) {
    const phase = phaseSemaine(numero, total);
    const decharge = phase.theme === 'Décharge';
    // Le volume monte de 10 % par semaine dans un bloc de 4, et baisse en décharge.
    const position = ((numero - 1) % 4) + 1;
    const f = decharge ? 0.7 : 1 + (position - 1) * 0.1 + Math.floor((numero - 1) / 4) * 0.05;
    const seances = modele.map((type, k) => {
      const jour = k + 1;
      const test = (numero === 1 || (numero === total && total > 1)) && jour === jours;
      return seanceHx(test ? 'test' : type, jour, numero, profil, f, decharge);
    });
    semaines.push({ numero, theme: phase.theme, seances });
  }
  const materiel = profil.materiel === 'salle' ? 'en salle' : 'sans machine (versions maison des stations)';
  return {
    id: `hx-${graine}`,
    titre: `HYROX ${total} semaines`,
    description: `${jours} séances par semaine ${materiel} : course, stations et enchaînements. Le test de la semaine 1 est refait à la fin pour mesurer tes progrès.`,
    createdAt: new Date().toISOString(),
    semaines,
  };
}

// ---------- Suivi ----------

export const formatChrono = (secondes: number) => {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  const s = Math.floor(secondes % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

// Lit "45:30" ou "1:02:10" (ou des minutes seules) en secondes.
export function lireChrono(texte: string): number | null {
  const parties = texte.trim().split(':').map((x) => Number(x.replace(',', '.')));
  if (!parties.length || parties.some((x) => !Number.isFinite(x))) return null;
  if (parties.length === 1) return Math.round(parties[0] * 60);
  return Math.round(parties.reduce((t, x) => t * 60 + x, 0));
}

export function bilanHx(programme: ProgrammeHx, logs: Record<string, SeanceHxLog>) {
  let seancesFaites = 0;
  let minutes = 0;
  let km = 0;
  const tests: { semaine: number; jour: number; temps: number; date?: string }[] = [];
  for (const semaine of programme.semaines) {
    for (const s of semaine.seances) {
      const log = logs[cleSeanceHx(semaine.numero, s.jour)];
      if (!log?.terminee) continue;
      seancesFaites++;
      minutes += log.temps ? log.temps / 60 : s.duree;
      km += log.km ?? 0;
      if (s.type === 'test' && log.temps) tests.push({ semaine: semaine.numero, jour: s.jour, temps: log.temps, date: log.date });
    }
  }
  return {
    seancesFaites,
    seancesPrevues: programme.semaines.reduce((n, s) => n + s.seances.length, 0),
    minutes: Math.round(minutes),
    km: Math.round(km * 10) / 10,
    tests,
  };
}

// Calories d'une séance HYROX (course + stations, effort soutenu : MET ≈ 9).
export const caloriesHx = (minutes: number, poids: number) => Math.round(9 * poids * (minutes / 60));
