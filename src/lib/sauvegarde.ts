// Sauvegarde et restauration de toutes les données de l'app dans un fichier.
// Le fichier contient chaque clé du stockage telle quelle (texte brut), pour
// retrouver exactement les mêmes données après une réinstallation ou sur un
// autre téléphone. Rien n'est converti : le format des données ne change pas.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Share } from 'react-native';

const FORMAT = 'app-sport-sauvegarde';
// Clés propres à la sauvegarde elle-même : jamais exportées ni restaurées.
const CLE_DERNIERE = 'sauvegarde:derniere';
const CLE_FILET = 'sauvegarde:avant-restauration';
const cleInterne = (cle: string) => cle.startsWith('sauvegarde:');

export type Sauvegarde = {
  format: typeof FORMAT;
  version: 1;
  creeLe: string; // date ISO
  donnees: Record<string, string>; // clé du stockage -> valeur brute (JSON)
};

export type Resume = {
  prenom: string;
  seances: number; // séances de muscu terminées (tous programmes)
  seancesCF: number; // séances CrossFit terminées
  seancesHx?: number; // séances HYROX terminées (ajouté le 29/12/2026)
  mesures: number;
  programme?: string; // titre du programme de muscu en cours
};

async function lireTout(): Promise<Record<string, string>> {
  const cles = (await AsyncStorage.getAllKeys()).filter((c) => !cleInterne(c));
  const paires = await AsyncStorage.multiGet(cles);
  const donnees: Record<string, string> = {};
  for (const [cle, valeur] of paires) if (valeur != null) donnees[cle] = valeur;
  return donnees;
}

function json<T>(texte: string | undefined): T | null {
  if (!texte) return null;
  try {
    return JSON.parse(texte) as T;
  } catch {
    return null;
  }
}

const termineesDans = (texte: string) =>
  Object.values(json<Record<string, { terminee?: boolean }>>(texte) ?? {}).filter((l) => l?.terminee).length;

export function resumer(donnees: Record<string, string>): Resume {
  let seances = 0;
  let seancesCF = 0;
  let seancesHx = 0;
  for (const [cle, valeur] of Object.entries(donnees)) {
    if (cle.startsWith('logs:')) seances += termineesDans(valeur);
    if (cle.startsWith('cf-logs:')) seancesCF += termineesDans(valeur);
    if (cle.startsWith('hx-logs:')) seancesHx += termineesDans(valeur);
  }
  return {
    prenom: json<{ prenom?: string }>(donnees.profile)?.prenom?.trim() ?? '',
    seances,
    seancesCF,
    seancesHx,
    mesures: json<unknown[]>(donnees.mesures)?.length ?? 0,
    programme: json<{ titre?: string }>(donnees.program)?.titre,
  };
}

export const estVide = (r: Resume) => !r.programme && r.seances === 0 && r.seancesCF === 0 && !r.seancesHx && r.mesures === 0;

export function decrire(r: Resume) {
  const lignes = [
    r.prenom ? `Profil : ${r.prenom}` : 'Profil sans prénom',
    r.programme ? `Programme : ${r.programme}` : 'Aucun programme de muscu',
    `${r.seances} séance${r.seances > 1 ? 's' : ''} de muscu terminée${r.seances > 1 ? 's' : ''}`,
    `${r.seancesHx ?? 0} séance${(r.seancesHx ?? 0) > 1 ? 's' : ''} HYROX`,
    ...(r.seancesCF ? [`${r.seancesCF} séance${r.seancesCF > 1 ? 's' : ''} CrossFit`] : []),
    `${r.mesures} mesure${r.mesures > 1 ? 's' : ''} du corps`,
  ];
  return lignes.join('\n');
}

export async function resumeActuel() {
  return resumer(await lireTout());
}

export async function derniereSauvegarde() {
  return AsyncStorage.getItem(CLE_DERNIERE);
}

const nomFichier = (prenom: string, date: string) => {
  const qui = prenom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  return `app-sport-${qui ? qui + '-' : ''}${date.slice(0, 10)}.json`;
};

// Crée le fichier et ouvre le menu de partage (iPhone : « Enregistrer dans Fichiers »,
// AirDrop, Mail…). Renvoie false si la personne a annulé.
export async function exporter(): Promise<boolean> {
  const donnees = await lireTout();
  const sauvegarde: Sauvegarde = { format: FORMAT, version: 1, creeLe: new Date().toISOString(), donnees };
  const texte = JSON.stringify(sauvegarde);
  const nom = nomFichier(resumer(donnees).prenom, sauvegarde.creeLe);

  if (Platform.OS === 'web') {
    const fait = await partagerFichierWeb(texte, nom);
    if (!fait) return false;
  } else {
    const r = await Share.share({ title: nom, message: texte });
    if (r.action === Share.dismissedAction) return false;
  }
  await AsyncStorage.setItem(CLE_DERNIERE, sauvegarde.creeLe);
  return true;
}

async function partagerFichierWeb(texte: string, nom: string): Promise<boolean> {
  // Certains navigateurs refusent le type JSON au partage : on essaie aussi en texte.
  for (const type of ['application/json', 'text/plain']) {
    const fichier = new File([texte], nom, { type });
    if (navigator.canShare?.({ files: [fichier] })) {
      try {
        await navigator.share({ files: [fichier], title: nom });
        return true;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return false;
        break; // partage refusé : on passe au téléchargement
      }
    }
  }
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

// Ouvre le sélecteur de fichiers (web) et renvoie le texte du fichier choisi.
export function choisirFichierWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json,text/plain';
    input.onchange = async () => {
      const fichier = input.files?.[0];
      resolve(fichier ? await fichier.text() : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

// Vérifie que le texte est bien une sauvegarde de l'app.
export function lireSauvegarde(texte: string): Sauvegarde {
  const s = json<Partial<Sauvegarde>>(texte);
  if (!s || s.format !== FORMAT || typeof s.donnees !== 'object' || s.donnees === null) {
    throw new Error("Ce fichier n'est pas une sauvegarde de l'app.");
  }
  if (s.version !== 1) throw new Error("Cette sauvegarde vient d'une version plus récente de l'app.");
  for (const [cle, valeur] of Object.entries(s.donnees)) {
    if (typeof valeur !== 'string' || json(valeur) === null) throw new Error(`Donnée illisible dans le fichier (${cle}).`);
  }
  return s as Sauvegarde;
}

// Remet les données du fichier sur le téléphone. Les données actuelles sont
// d'abord gardées de côté (filet de sécurité), puis remplacées clé par clé.
export async function restaurer(sauvegarde: Sauvegarde) {
  const actuelles = await lireTout();
  if (!estVide(resumer(actuelles))) {
    await AsyncStorage.setItem(
      CLE_FILET,
      JSON.stringify({ format: FORMAT, version: 1, creeLe: new Date().toISOString(), donnees: actuelles }),
    );
  }
  await AsyncStorage.multiSet(Object.entries(sauvegarde.donnees));
}
