// "Store" partagé : garde le profil, le programme, les séances remplies et
// les mesures en mémoire pour tous les écrans, et les sauvegarde sur le
// téléphone à chaque changement.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { genererProgramme } from './ai';
import { genererProgrammeCF, type ProgrammeCF, type SeanceCFLog } from './crossfit';
import { genererProgrammeHx, type ProgrammeHx, type SeanceHxLog } from './hyrox';
import {
  loadLogs,
  loadLogsCF,
  loadLogsHx,
  loadMesures,
  loadProfile,
  loadProgram,
  loadProgrammeCF,
  loadProgrammeHx,
  saveLogs,
  saveLogsCF,
  saveLogsHx,
  saveMesures,
  saveProfile,
  saveProgram,
  saveProgrammeCF,
  saveProgrammeHx,
} from './storage';
import { DEFAULT_PROFILE, cleSeance, type Mesure, type Profile, type Program, type SeanceLog } from './types';

type AppState = {
  pret: boolean;
  profil: Profile;
  programme: Program | null;
  logs: Record<string, SeanceLog>;
  mesures: Mesure[];
  enGeneration: boolean;
  erreurIa?: string;
  majProfil: (profil: Profile) => Promise<void>;
  generer: () => Promise<void>;
  // nouveau = nouveau suivi ; sinon on garde l'id et les séances déjà remplies
  enregistrerProgramme: (programme: Program, nouveau: boolean) => Promise<void>;
  // modif reçoit la dernière version de la séance (ou `initial` si elle n'existe pas encore)
  majLog: (cle: string, initial: SeanceLog, modif: (log: SeanceLog) => SeanceLog) => Promise<void>;
  effacerLog: (cle: string) => Promise<void>;
  renommerExercice: (ancienNom: string, nouveauNom: string) => Promise<void>;
  // Remplace un exercice d'une séance ; partout = aussi dans la même séance des semaines suivantes
  remplacerExercice: (semaine: number, jour: number, index: number, nouveauNom: string, partout: boolean) => Promise<void>;
  deplacerExercice: (semaine: number, jour: number, index: number, sens: -1 | 1) => Promise<void>;
  lierExercice: (semaine: number, jour: number, index: number, lie: boolean) => Promise<void>;
  ajouterMesure: (mesure: Mesure) => Promise<void>;
  supprimerMesure: (id: string) => Promise<void>;
  // CrossFit
  programmeCF: ProgrammeCF | null;
  logsCF: Record<string, SeanceCFLog>;
  genererCF: () => Promise<void>;
  majLogCF: (cle: string, modif: (log: SeanceCFLog) => SeanceCFLog) => Promise<void>;
  // HYROX
  programmeHx: ProgrammeHx | null;
  logsHx: Record<string, SeanceHxLog>;
  genererHx: () => Promise<void>;
  majLogHx: (cle: string, modif: (log: SeanceHxLog) => SeanceHxLog) => Promise<void>;
  recharger: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [pret, setPret] = useState(false);
  const [profil, setProfil] = useState<Profile>(DEFAULT_PROFILE);
  const [programme, setProgramme] = useState<Program | null>(null);
  const [logs, setLogsState] = useState<Record<string, SeanceLog>>({});
  // Copie toujours à jour des séances : évite de perdre une saisie quand
  // deux modifications arrivent très vite (ex : quitter un champ puis valider).
  const logsRef = useRef(logs);
  const setLogs = (l: Record<string, SeanceLog>) => {
    logsRef.current = l;
    setLogsState(l);
  };
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [enGeneration, setEnGeneration] = useState(false);
  const [programmeCF, setProgrammeCF] = useState<ProgrammeCF | null>(null);
  const [logsCF, setLogsCFState] = useState<Record<string, SeanceCFLog>>({});
  const logsCFRef = useRef(logsCF);
  const setLogsCF = (l: Record<string, SeanceCFLog>) => {
    logsCFRef.current = l;
    setLogsCFState(l);
  };
  const [programmeHx, setProgrammeHx] = useState<ProgrammeHx | null>(null);
  const [logsHx, setLogsHxState] = useState<Record<string, SeanceHxLog>>({});
  const logsHxRef = useRef(logsHx);
  const setLogsHx = (l: Record<string, SeanceHxLog>) => {
    logsHxRef.current = l;
    setLogsHxState(l);
  };
  const [erreurIa, setErreurIa] = useState<string>();

  // Recharge ce qui est sauvegardé sur le téléphone (au démarrage et après une restauration).
  async function recharger() {
    const [p, prog, m, cf, hx] = await Promise.all([loadProfile(), loadProgram(), loadMesures(), loadProgrammeCF(), loadProgrammeHx()]);
    setProfil(p);
    setProgramme(prog);
    setMesures(m);
    setProgrammeCF(cf);
    setLogs(prog ? await loadLogs(prog.id) : {});
    setLogsCF(cf ? await loadLogsCF(cf.id) : {});
    setProgrammeHx(hx);
    setLogsHx(hx ? await loadLogsHx(hx.id) : {});
    setErreurIa(undefined);
    setPret(true);
  }

  useEffect(() => {
    recharger();
  }, []);

  async function majProfil(nouveau: Profile) {
    setProfil(nouveau);
    await saveProfile(nouveau);
  }

  async function generer() {
    setEnGeneration(true);
    setErreurIa(undefined);
    try {
      const resultat = await genererProgramme(profil);
      setProgramme(resultat.programme);
      setLogs({}); // nouveau programme = nouveau suivi (l'ancien reste sauvegardé)
      setErreurIa(resultat.erreurIa);
      await saveProgram(resultat.programme);
    } finally {
      setEnGeneration(false);
    }
  }

  async function enregistrerProgramme(nouveauProgramme: Program, nouveau: boolean) {
    setProgramme(nouveauProgramme);
    if (nouveau) setLogs({});
    setErreurIa(undefined);
    await saveProgram(nouveauProgramme);
  }

  async function majLog(cle: string, initial: SeanceLog, modif: (log: SeanceLog) => SeanceLog) {
    if (!programme) return;
    const actuels = logsRef.current;
    const nouveaux = { ...actuels, [cle]: modif(actuels[cle] ?? initial) };
    setLogs(nouveaux);
    await saveLogs(programme.id, nouveaux);
  }

  // Annule une séance commencée par erreur : elle redevient « jamais ouverte ».
  async function effacerLog(cle: string) {
    if (!programme) return;
    const { [cle]: _efface, ...reste } = logsRef.current;
    setLogs(reste);
    await saveLogs(programme.id, reste);
  }

  // « Je l'ai toujours fait comme ça » : l'exercice change de nom dans tout le
  // programme, séances passées comprises. Les séries notées ne bougent pas
  // (elles sont rangées par position dans la séance), donc tes stats, records
  // et charges suggérées suivent le nouveau nom.
  async function renommerExercice(ancienNom: string, nouveauNom: string) {
    if (!programme || ancienNom === nouveauNom) return;
    const nouveau: Program = {
      ...programme,
      semaines: programme.semaines.map((w) => ({
        ...w,
        sessions: w.sessions.map((s) => ({
          ...s,
          exercices: s.exercices.map((e) => (e.nom === ancienNom ? { ...e, nom: nouveauNom, conseil: undefined } : e)),
        })),
      })),
    };
    setProgramme(nouveau);
    await saveProgram(nouveau);
  }

  async function remplacerExercice(semaine: number, jour: number, index: number, nouveauNom: string, partout: boolean) {
    if (!programme) return;
    const ancien = programme.semaines.find((s) => s.numero === semaine)?.sessions.find((s) => s.jour === jour)?.exercices[index];
    if (!ancien) return;
    const logsMaj = { ...logsRef.current };
    const semaines = programme.semaines.map((w) => {
      if (w.numero < semaine || (!partout && w.numero !== semaine)) return w;
      return {
        ...w,
        sessions: w.sessions.map((s) => {
          if (s.jour !== jour) return s;
          const cle = cleSeance(w.numero, s.jour);
          const log = logsMaj[cle];
          // On ne réécrit pas l'historique : une séance terminée des semaines suivantes reste telle quelle.
          if (w.numero !== semaine && log?.terminee) return s;
          const indices = s.exercices
            .map((e, i) => (w.numero === semaine ? (i === index ? i : -1) : e.nom === ancien.nom ? i : -1))
            .filter((i) => i >= 0);
          if (indices.length === 0) return s;
          // Les séries déjà notées sur l'ancien exercice ne correspondent plus : on les vide.
          if (log) {
            const series = { ...log.series };
            for (const i of indices) series[i] = (series[i] ?? []).map(() => ({ poids: null, reps: null, fait: false }));
            logsMaj[cle] = { ...log, series };
          }
          return {
            ...s,
            exercices: s.exercices.map((e, i) => (indices.includes(i) ? { ...e, nom: nouveauNom, conseil: undefined } : e)),
          };
        }),
      };
    });
    const nouveau: Program = { ...programme, semaines };
    setProgramme(nouveau);
    setLogs(logsMaj);
    await Promise.all([saveProgram(nouveau), saveLogs(programme.id, logsMaj)]);
  }

  // Change l'ordre d'un exercice dans une séance, et dans les mêmes séances des semaines
  // suivantes. Les séries déjà notées suivent leur exercice ; les séances terminées ne bougent pas.
  async function deplacerExercice(semaine: number, jour: number, index: number, sens: -1 | 1) {
    if (!programme) return;
    const actuelle = programme.semaines.find((s) => s.numero === semaine)?.sessions.find((s) => s.jour === jour);
    const a = actuelle?.exercices[index];
    const b = actuelle?.exercices[index + sens];
    if (!a || !b) return;
    const logsMaj = { ...logsRef.current };
    const semaines = programme.semaines.map((w) => {
      if (w.numero < semaine) return w;
      return {
        ...w,
        sessions: w.sessions.map((s) => {
          if (s.jour !== jour) return s;
          const cle = cleSeance(w.numero, s.jour);
          const log = logsMaj[cle];
          if (log?.terminee) return s;
          let i = index;
          let j = index + sens;
          if (w.numero !== semaine) {
            // Semaines suivantes : on retrouve les deux exercices par leur nom.
            i = s.exercices.findIndex((e) => e.nom === a.nom);
            j = s.exercices.findIndex((e) => e.nom === b.nom);
            if (i < 0 || j < 0 || Math.abs(i - j) !== 1) return s;
          }
          const exercices = [...s.exercices];
          [exercices[i], exercices[j]] = [exercices[j], exercices[i]];
          // Un exercice déplacé sort de son superset (sinon il serait lié à un autre exercice).
          for (const k of [Math.min(i, j) - 1, i, j]) if (exercices[k]?.superset) exercices[k] = { ...exercices[k], superset: undefined };
          if (log) {
            const series = { ...log.series };
            const si = series[i];
            const sj = series[j];
            if (sj) series[i] = sj; else delete series[i];
            if (si) series[j] = si; else delete series[j];
            logsMaj[cle] = { ...log, series };
          }
          return { ...s, exercices };
        }),
      };
    });
    const nouveau: Program = { ...programme, semaines };
    setProgramme(nouveau);
    setLogs(logsMaj);
    await Promise.all([saveProgram(nouveau), saveLogs(programme.id, logsMaj)]);
  }

  // Superset : enchaîne un exercice avec le suivant (ici et dans les mêmes séances des semaines suivantes).
  async function lierExercice(semaine: number, jour: number, index: number, lie: boolean) {
    if (!programme) return;
    const actuelle = programme.semaines.find((s) => s.numero === semaine)?.sessions.find((s) => s.jour === jour);
    const a = actuelle?.exercices[index];
    const b = actuelle?.exercices[index + 1];
    if (!a || !b) return;
    const semaines = programme.semaines.map((w) => {
      if (w.numero < semaine) return w;
      return {
        ...w,
        sessions: w.sessions.map((s) => {
          if (s.jour !== jour) return s;
          if (w.numero !== semaine && logsRef.current[cleSeance(w.numero, s.jour)]?.terminee) return s;
          const i = w.numero === semaine ? index : s.exercices.findIndex((e) => e.nom === a.nom);
          if (i < 0 || s.exercices[i + 1]?.nom !== b.nom) return s;
          return { ...s, exercices: s.exercices.map((e, k) => (k === i ? { ...e, superset: lie || undefined } : e)) };
        }),
      };
    });
    const nouveau: Program = { ...programme, semaines };
    setProgramme(nouveau);
    await saveProgram(nouveau);
  }

  async function ajouterMesure(mesure: Mesure) {
    const nouvelles = [...mesures, mesure].sort((a, b) => a.date.localeCompare(b.date));
    setMesures(nouvelles);
    await saveMesures(nouvelles);
    // Le poids mesuré met aussi à jour le profil (utile pour les calories).
    if (mesure.valeurs.poids) await majProfil({ ...profil, poids: mesure.valeurs.poids });
  }

  async function supprimerMesure(id: string) {
    const nouvelles = mesures.filter((m) => m.id !== id);
    setMesures(nouvelles);
    await saveMesures(nouvelles);
  }

  async function genererCF() {
    const nouveau = genererProgrammeCF(profil);
    setProgrammeCF(nouveau);
    setLogsCF({});
    await saveProgrammeCF(nouveau);
  }

  async function majLogCF(cle: string, modif: (log: SeanceCFLog) => SeanceCFLog) {
    if (!programmeCF) return;
    const actuels = logsCFRef.current;
    const nouveaux = { ...actuels, [cle]: modif(actuels[cle] ?? { terminee: false, rx: profil.niveau !== 'debutant' }) };
    setLogsCF(nouveaux);
    await saveLogsCF(programmeCF.id, nouveaux);
  }

  async function genererHx() {
    const nouveau = genererProgrammeHx(profil);
    setProgrammeHx(nouveau);
    setLogsHx({});
    await saveProgrammeHx(nouveau);
  }

  async function majLogHx(cle: string, modif: (log: SeanceHxLog) => SeanceHxLog) {
    if (!programmeHx) return;
    const actuels = logsHxRef.current;
    const nouveaux = { ...actuels, [cle]: modif(actuels[cle] ?? { terminee: false, faits: [] }) };
    setLogsHx(nouveaux);
    await saveLogsHx(programmeHx.id, nouveaux);
  }

  return (
    <AppContext.Provider
      value={{
        pret,
        profil,
        programme,
        logs,
        mesures,
        enGeneration,
        erreurIa,
        majProfil,
        generer,
        enregistrerProgramme,
        majLog,
        effacerLog,
        renommerExercice,
        remplacerExercice,
        deplacerExercice,
        lierExercice,
        ajouterMesure,
        supprimerMesure,
        programmeCF,
        logsCF,
        genererCF,
        majLogCF,
        programmeHx,
        logsHx,
        genererHx,
        majLogHx,
        recharger,
      }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return ctx;
}
