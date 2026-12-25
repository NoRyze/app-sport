// Calculs : tonnage, durée, calories, records et bilan.
import { ficheExercice } from './exercices';
import { cleSeance, type Program, type SeanceLog, type Session, type Week } from './types';

// Charge réelle d'une série : charge saisie + part du poids du corps
// pour les exercices au poids du corps (pompes, tractions...).
function chargeSerie(nomExercice: string, poids: number | null, poidsCorps: number) {
  const pdc = ficheExercice(nomExercice)?.poidsDuCorps ?? 0;
  return (poids ?? 0) + pdc * poidsCorps;
}

// Tonnage = somme de (charge × répétitions) sur toutes les séries validées.
export function tonnageSeance(seance: Session, log: SeanceLog | undefined, poidsCorps: number) {
  if (!log) return 0;
  let total = 0;
  seance.exercices.forEach((ex, i) => {
    for (const s of log.series[i] ?? []) {
      if (s.fait && s.reps) total += chargeSerie(ex.nom, s.poids, poidsCorps) * s.reps;
    }
  });
  return Math.round(total);
}

export function seriesFaites(log: SeanceLog | undefined) {
  if (!log) return 0;
  return Object.values(log.series).reduce((n, series) => n + series.filter((s) => s.fait).length, 0);
}

// Durée entre la première et la dernière série validée (+ 2 min pour la dernière série).
export function dureeMinutes(log: SeanceLog | undefined, maintenant = Date.now()) {
  if (!log?.debut) return 0;
  const fin = log.terminee && log.derniereActivite ? Date.parse(log.derniereActivite) : maintenant;
  return Math.max(1, Math.round((fin - Date.parse(log.debut)) / 60000) + (log.terminee ? 2 : 0));
}

// Calories estimées avec la méthode MET (dépense énergétique d'une activité) :
// kcal = MET × poids (kg) × durée (h). La musculation intense vaut environ 5 MET.
// C'est une estimation : une montre cardio sera plus précise.
export function calories(minutes: number, poidsCorps: number, met = 5) {
  return Math.round(met * poidsCorps * (minutes / 60));
}

// 1RM estimé (charge max pour 1 répétition), formule d'Epley.
export const unRM = (charge: number, reps: number) => (reps <= 1 ? charge : charge * (1 + reps / 30));

// Semaine de décharge : on garde le même programme mais on allège les charges
// pour laisser le corps récupérer (environ -15 %, effort facile, jamais à l'échec).
export const estDecharge = (semaine: Week | undefined) => semaine?.theme === 'Décharge';
export const ALLEGEMENT_DECHARGE = 0.85;

// Haltères : dans la salle, ils vont de 2 kg en 2 kg.
export const PAS_HALTERES = 2;
export const estHalteres = (nomExercice: string) => /haltère/i.test(ficheExercice(nomExercice)?.materiel ?? '');

// Arrondit une charge à ce qu'on trouve en salle : 2 kg pour les haltères,
// sinon 2,5 kg (ou 1 kg pour les petites charges).
export function arrondirSalle(nomExercice: string, charge: number) {
  const pas = estHalteres(nomExercice) ? PAS_HALTERES : charge >= 20 ? 2.5 : 1;
  return Math.max(0, Math.round(charge / pas) * pas);
}

// Charge allégée (environ -15 %), arrondie à ce qu'on trouve en salle.
export function chargeDecharge(charge: number, nomExercice = '') {
  return arrondirSalle(nomExercice, charge * ALLEGEMENT_DECHARGE);
}

// Dernière charge utilisée pour un exercice (pour pré-remplir la séance suivante).
// Les semaines de décharge sont ignorées : après la décharge, on repart des
// charges d'avant, pas des charges allégées.
export function derniereCharge(programme: Program, logs: Record<string, SeanceLog>, nomExercice: string, avant: string): number | null {
  let resultat: number | null = null;
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const cle = cleSeance(semaine.numero, seance.jour);
      if (cle === avant) return resultat;
      const log = logs[cle];
      if (!log || estDecharge(semaine)) continue;
      seance.exercices.forEach((ex, i) => {
        if (ex.nom !== nomExercice) return;
        const faites = (log.series[i] ?? []).filter((s) => s.fait && s.poids != null && !s.drop); // un drop set ne compte pas pour la charge de travail
        if (faites.length) resultat = faites[faites.length - 1].poids;
      });
    }
  }
  return resultat;
}

// ---------- Charge suggérée pour la prochaine séance ----------
// Méthode de la « double progression » : on reste à la même charge tant qu'on
// n'atteint pas le haut de la fourchette de reps sur toutes les séries, puis on
// monte d'un cran. Si on reste sous la fourchette deux séances de suite, on
// propose de baisser un peu. En décharge, on allège d'environ 15 %.

export type Suggestion = {
  charge: number;
  ecart: number; // différence avec la dernière charge (+2,5, 0, -2,5...)
  raison: string; // phrase courte affichée sous l'exercice
};

// "8-10" -> { min: 8, max: 10 } ; "12" -> { min: 12, max: 12 } ; "30 s" -> null (exercice au temps).
export function fourchetteReps(texte: string): { min: number; max: number } | null {
  if (/\d\s*(s|sec|min)\b/i.test(texte)) return null;
  const nombres = (texte.match(/\d+/g) ?? []).map(Number).filter((n) => n > 0);
  if (!nombres.length) return null;
  return { min: Math.min(...nombres), max: Math.max(...nombres) };
}

// Semaines où l'on peut monter un peu plus vite (force, intensification, pic).
export const estSemaineIntense = (semaine: Week | undefined) => /intensif|force|pic/i.test(semaine?.theme ?? '');

// Cran de progression : +5 kg pour les jambes et le dos (gros muscles),
// +2,5 kg pour le haut du corps. Plus petit pour les charges légères (haltères).
export function pasProgression(nomExercice: string, charge: number) {
  if (estHalteres(nomExercice)) return PAS_HALTERES;
  const fiche = ficheExercice(nomExercice);
  const isolation = /curl|biceps|triceps|élévation|elevation|extension|mollet|crunch/i.test(nomExercice);
  const grosMuscle = !isolation && (fiche?.groupe === 'Jambes' || fiche?.groupe === 'Dos, biceps');
  if (charge < 20) return grosMuscle ? 2 : 1;
  return grosMuscle ? 5 : 2.5;
}

type Perf = { charge: number; reps: number[]; fourchette: { min: number; max: number } | null };

// Les dernières séances (hors décharge) où l'exercice a été fait, la plus récente en premier.
function performances(programme: Program, logs: Record<string, SeanceLog>, nomExercice: string, avant: string): Perf[] {
  const perfs: Perf[] = [];
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const cle = cleSeance(semaine.numero, seance.jour);
      if (cle === avant) return perfs.reverse();
      const log = logs[cle];
      if (!log || estDecharge(semaine)) continue;
      seance.exercices.forEach((ex, i) => {
        if (ex.nom !== nomExercice) return;
        const faites = (log.series[i] ?? []).filter((s) => s.fait && s.poids != null && !s.drop); // un drop set ne compte pas pour la charge de travail
        if (!faites.length) return;
        perfs.push({
          charge: faites[faites.length - 1].poids!,
          reps: faites.map((s) => s.reps ?? 0),
          fourchette: fourchetteReps(ex.reps),
        });
      });
    }
  }
  return perfs.reverse();
}

const arrondir = (n: number) => Math.round(n * 10) / 10;

export function suggererCharge(
  programme: Program,
  logs: Record<string, SeanceLog>,
  nomExercice: string,
  avant: string,
  semaine: Week | undefined,
): Suggestion | null {
  const perfs = performances(programme, logs, nomExercice, avant);
  const derniere = perfs[0];
  if (!derniere) return null;
  const charge = derniere.charge;

  if (estDecharge(semaine)) {
    const allegee = chargeDecharge(charge, nomExercice);
    return { charge: allegee, ecart: arrondir(allegee - charge), raison: 'Semaine de décharge : environ 15 % plus léger.' };
  }

  // Exercice au temps, ou sans charge (poids du corps sans lest) : on garde la charge.
  const f = derniere.fourchette;
  if (!f || charge <= 0) return { charge, ecart: 0, raison: 'Même charge que la dernière fois.' };

  const pas = pasProgression(nomExercice, charge);
  const intense = estSemaineIntense(semaine);
  const toutesAuSommet = derniere.reps.every((r) => r >= f.max);
  // En semaine intense, on monte dès qu'il ne manque qu'une rep sur chaque série.
  const presqueAuSommet = f.max > f.min && derniere.reps.every((r) => r >= f.max - 1);
  const sousFourchette = (p: Perf | undefined) =>
    !!p && p.charge === charge && !!p.fourchette && p.reps.filter((r) => r < p.fourchette!.min).length * 2 > p.reps.length;

  if (toutesAuSommet || (intense && presqueAuSommet)) {
    return {
      charge: estHalteres(nomExercice) ? arrondirSalle(nomExercice, charge + pas) : arrondir(charge + pas),
      ecart: estHalteres(nomExercice) ? arrondir(arrondirSalle(nomExercice, charge + pas) - charge) : pas,
      raison: toutesAuSommet
        ? `Tu as fait ${f.max} reps sur toutes les séries : on monte.`
        : 'Semaine intense et tu étais tout près du haut de la fourchette : on monte.',
    };
  }
  if (sousFourchette(derniere) && sousFourchette(perfs[1])) {
    const baisse = Math.min(pas, charge);
    return {
      charge: arrondir(charge - baisse),
      ecart: -baisse,
      raison: `Deux séances sous ${f.min} reps : on baisse un peu pour retrouver la bonne technique.`,
    };
  }
  return { charge, ecart: 0, raison: 'Même charge, vise 1 rep de plus par série.' };
}

// ---------- Records ----------
// Meilleure charge soulevée sur chaque exercice (à égalité : le plus de reps),
// et meilleure force estimée (1RM). Calculés à partir des séances : rien n'est
// enregistré à part, donc rien à sauvegarder en plus.

export type RecordExercice = {
  nom: string;
  charge: number; // kg (lest pour les exercices au poids du corps)
  reps: number;
  unRM: number; // force estimée, en kg
  date?: string; // date ISO de la séance
};

// sauf : clé d'une séance à ignorer (la séance en cours, pour savoir si on bat un record).
export function recordsExercices(programme: Program, logs: Record<string, SeanceLog>, sauf?: string) {
  const records = new Map<string, RecordExercice>();
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const cle = cleSeance(semaine.numero, seance.jour);
      const log = logs[cle];
      if (!log || cle === sauf) continue;
      seance.exercices.forEach((ex, i) => {
        for (const s of log.series[i] ?? []) {
          if (!s.fait || !s.poids || s.poids <= 0) continue;
          const reps = s.reps ?? 1;
          const r = records.get(ex.nom);
          const date = log.derniereActivite ?? log.debut;
          const estime = unRM(s.poids, Math.min(reps, 12));
          if (!r) {
            records.set(ex.nom, { nom: ex.nom, charge: s.poids, reps, unRM: estime, date });
            continue;
          }
          if (s.poids > r.charge || (s.poids === r.charge && reps > r.reps)) Object.assign(r, { charge: s.poids, reps, date });
          r.unRM = Math.max(r.unRM, estime);
        }
      });
    }
  }
  return records;
}

export type ProgressionExercice = {
  nom: string;
  debut: number; // meilleur 1RM estimé lors de la 1re séance
  fin: number; // meilleur 1RM estimé lors de la dernière séance
  record: number; // meilleure charge soulevée
  seances: number; // nombre de séances où l'exercice a été fait
};

export type Bilan = {
  seancesPrevues: number;
  seancesFaites: number;
  tonnageTotal: number;
  minutesTotal: number;
  caloriesTotal: number;
  tonnageParSemaine: { semaine: number; tonnage: number; decharge: boolean }[];
  progression: ProgressionExercice[];
};

export function calculerBilan(programme: Program, logs: Record<string, SeanceLog>, poidsCorps: number): Bilan {
  let seancesPrevues = 0;
  let seancesFaites = 0;
  let tonnageTotal = 0;
  let minutesTotal = 0;
  const tonnageParSemaine: Bilan['tonnageParSemaine'] = [];
  const parExercice = new Map<string, { debut?: number; fin: number; record: number; seances: number }>();

  for (const semaine of programme.semaines) {
    let tonnageSemaine = 0;
    for (const seance of semaine.sessions) {
      seancesPrevues++;
      const log = logs[cleSeance(semaine.numero, seance.jour)];
      if (!log || seriesFaites(log) === 0) continue;
      seancesFaites++;
      const t = tonnageSeance(seance, log, poidsCorps);
      tonnageSemaine += t;
      minutesTotal += dureeMinutes(log);

      // La progression de force ne compte pas les semaines de décharge (charges volontairement plus légères).
      if (estDecharge(semaine)) continue;
      seance.exercices.forEach((ex, i) => {
        const faites = (log.series[i] ?? []).filter((s) => s.fait && s.reps);
        if (!faites.length) return;
        const charges = faites.map((s) => chargeSerie(ex.nom, s.poids, poidsCorps));
        const meilleur1RM = Math.max(...faites.map((s, j) => unRM(charges[j], s.reps ?? 0)));
        const suivi = parExercice.get(ex.nom) ?? { fin: 0, record: 0, seances: 0 };
        suivi.seances++;
        suivi.debut ??= meilleur1RM;
        suivi.fin = meilleur1RM;
        suivi.record = Math.max(suivi.record, ...charges);
        parExercice.set(ex.nom, suivi);
      });
    }
    tonnageTotal += tonnageSemaine;
    tonnageParSemaine.push({ semaine: semaine.numero, tonnage: tonnageSemaine, decharge: estDecharge(semaine) });
  }

  const progression = [...parExercice.entries()]
    .filter(([, s]) => s.debut && s.record > 0)
    .map(([nom, s]) => ({
      nom,
      debut: Math.round(s.debut!),
      fin: Math.round(s.fin),
      record: Math.round(s.record),
      seances: s.seances,
    }))
    .sort((a, b) => b.fin - b.debut - (a.fin - a.debut));

  return {
    seancesPrevues,
    seancesFaites,
    tonnageTotal,
    minutesTotal,
    caloriesTotal: calories(minutesTotal, poidsCorps),
    tonnageParSemaine,
    progression,
  };
}

// Formatage : 12500 -> "12,5 t" ; 850 -> "850 kg"
export function formatTonnage(kg: number) {
  return kg >= 1000 ? `${(kg / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} t` : `${kg} kg`;
}

// 75 -> "1 h 15" ; 42 -> "42 min"
export function formatDuree(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

// ---------- Semaine calendaire (lundi → dimanche) ----------

// Lundi 0 h de la semaine qui contient `date`.
export function debutSemaine(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

// Index du jour (0 = lundi … 6 = dimanche) si la date tombe dans la semaine, sinon null.
export function jourDansSemaine(iso: string | undefined, lundi: Date) {
  if (!iso) return null;
  const ecart = Math.floor((Date.parse(iso) - lundi.getTime()) / 864e5);
  return ecart >= 0 && ecart < 7 ? ecart : null;
}

// Ce que tu as fait en musculation cette semaine (calendrier, pas semaine du programme).
export function semaineMuscu(programme: Program, logs: Record<string, SeanceLog>, poidsCorps: number, maintenant = new Date()) {
  const lundi = debutSemaine(maintenant);
  const jours = [false, false, false, false, false, false, false];
  let seances = 0;
  let tonnage = 0;
  let minutes = 0;
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const log = logs[cleSeance(semaine.numero, seance.jour)];
      if (!log || seriesFaites(log) === 0) continue;
      const j = jourDansSemaine(log.debut, lundi);
      if (j == null) continue;
      jours[j] = true;
      seances++;
      tonnage += tonnageSeance(seance, log, poidsCorps);
      minutes += dureeMinutes(log);
    }
  }
  return { lundi, jours, seances, tonnage, minutes };
}

// Séances de musculation faites un jour donné (date du calendrier), avec leurs stats.
export function seancesDuJour(programme: Program, logs: Record<string, SeanceLog>, poidsCorps: number, jour: Date) {
  const debut = new Date(jour);
  debut.setHours(0, 0, 0, 0);
  const resultat = [];
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const log = logs[cleSeance(semaine.numero, seance.jour)];
      if (!log?.debut || seriesFaites(log) === 0) continue;
      const ecart = Date.parse(log.debut) - debut.getTime();
      if (ecart < 0 || ecart >= 864e5) continue;
      // Séance pas terminée : on s'arrête à la dernière série validée, pas à maintenant.
      const minutes = dureeMinutes(log, log.derniereActivite ? Date.parse(log.derniereActivite) : undefined);
      const exercices = seance.exercices
        .map((ex, i) => {
          const faites = (log.series[i] ?? []).filter((s) => s.fait);
          if (!faites.length) return null;
          // Meilleure série = la plus lourde (puis le plus de reps).
          const meilleure = [...faites].sort((a, b) => (b.poids ?? 0) - (a.poids ?? 0) || (b.reps ?? 0) - (a.reps ?? 0))[0];
          return { nom: ex.nom, series: faites.length, meilleure };
        })
        .filter((e) => e != null);
      resultat.push({
        semaine: semaine.numero,
        jour: seance.jour,
        nom: seance.nom,
        decharge: estDecharge(semaine),
        terminee: log.terminee,
        tonnage: tonnageSeance(seance, log, poidsCorps),
        minutes,
        calories: calories(minutes, poidsCorps),
        series: seriesFaites(log),
        exercices,
      });
    }
  }
  return resultat;
}

// ---------- Séries d'échauffement ----------
// Calculées à partir de la charge de travail du jour (la charge suggérée, qui
// suit déjà tes semaines précédentes, ou celle que tu as tapée dans la 1re série).
// Seulement pour les exercices assez lourds, hors isolation et poids du corps.
// Rien n'est enregistré : ce sont des repères, elles ne comptent pas dans le tonnage.

export type SerieEchauffement = { pourcent: number; charge: number; reps: number };

export function echauffement(nomExercice: string, chargeTravail: number | null): SerieEchauffement[] {
  const fiche = ficheExercice(nomExercice);
  if (!chargeTravail || !fiche || fiche.poidsDuCorps) return [];
  const isolation = /curl|biceps|triceps|élévation|elevation|extension|mollet|crunch|oiseau|écarté|ecarte|pec deck|face pull|leg curl/i.test(
    nomExercice,
  );
  if (isolation || chargeTravail < 20) return [];
  const m = fiche.materiel.toLowerCase();
  const barre = /barre olympique|smith/.test(m);
  const cran = /haltère/.test(m) ? PAS_HALTERES : 2.5;
  const arrondir = (kg: number) => Math.max(barre ? 20 : cran, Math.round(kg / cran) * cran);
  // Charge moyenne (20 à 40 kg) : 2 séries suffisent ; plus lourd : 3 séries.
  const paliers = chargeTravail < 40 ? [{ p: 50, r: 8 }, { p: 75, r: 4 }] : [{ p: 50, r: 8 }, { p: 70, r: 5 }, { p: 85, r: 3 }];
  const series = paliers.map(({ p, r }) => ({ pourcent: p, charge: arrondir((chargeTravail * p) / 100), reps: r }));
  // Pas deux fois la même charge, et jamais la charge de travail elle-même.
  return series.filter((s, k) => s.charge < chargeTravail && (k === 0 || s.charge > series[k - 1].charge));
}

// Historique d'un exercice, séance par séance (pour la courbe de progression).
// Pour chaque séance : la meilleure série (1RM estimé le plus haut) et le volume.
export type PointExercice = {
  date: string;
  semaine: number;
  jour: number;
  charge: number;
  reps: number;
  unRM: number; // force estimée (charge max théorique sur 1 répétition)
  tonnage: number;
  decharge: boolean;
};

export function historiqueExercice(programme: Program, logs: Record<string, SeanceLog>, nomExercice: string): PointExercice[] {
  const points: PointExercice[] = [];
  for (const semaine of programme.semaines) {
    for (const seance of semaine.sessions) {
      const log = logs[cleSeance(semaine.numero, seance.jour)];
      if (!log?.debut) continue;
      let meilleur: PointExercice | null = null;
      let tonnage = 0;
      seance.exercices.forEach((ex, i) => {
        if (ex.nom !== nomExercice) return;
        for (const s of log.series[i] ?? []) {
          if (!s.fait || !s.poids || s.poids <= 0) continue;
          const reps = s.reps ?? 1;
          tonnage += s.poids * reps;
          if (s.drop) continue; // un drop set n'est pas une série de force
          const estime = unRM(s.poids, Math.min(reps, 12));
          if (!meilleur || estime > meilleur.unRM)
            meilleur = { date: log.debut!, semaine: semaine.numero, jour: seance.jour, charge: s.poids, reps, unRM: estime, tonnage: 0, decharge: estDecharge(semaine) };
        }
      });
      if (meilleur) points.push({ ...(meilleur as PointExercice), tonnage });
    }
  }
  return points.sort((a, b) => a.date.localeCompare(b.date));
}
