// Écran séance : tu notes la charge et les répétitions de chaque série,
// le chrono de repos se lance quand tu valides une série, et le résumé
// (tonnage, durée, calories) se met à jour en direct.
import { Image } from 'expo-image';
import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChoixExercice } from '@/components/choix-exercice';

import { RestTimer } from '@/components/rest-timer';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Bouton, Card, Halo, Surtitre, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { animationExercice } from '@/lib/animations';
import { ficheExercice, imagesExercice } from '@/lib/exercices';
import {
  calories,
  arrondirSalle,
  dureeMinutes,
  echauffement,
  estDecharge,
  formatDuree,
  formatTonnage,
  recordsExercices,
  seriesFaites,
  suggererCharge,
  tonnageSeance,
} from '@/lib/stats';
import { useApp } from '@/lib/store';
import type { SerieEchauffement, Suggestion } from '@/lib/stats';
import { cleSeance, type Exercise, type Ressenti, type SeanceLog, type SerieLog } from '@/lib/types';

function formatRepos(secondes: number) {
  if (secondes < 60) return `${secondes} s`;
  const min = Math.floor(secondes / 60);
  const s = secondes % 60;
  return s ? `${min} min ${s}` : `${min} min`;
}

// "8-10" -> 8 ; "30-45 s" -> 30
const premierNombre = (texte: string) => Number(texte.match(/\d+/)?.[0] ?? 0) || null;
// Accepte "72,5" comme "72.5"
const lireNombre = (texte: string) => {
  const n = Number(texte.replace(',', '.'));
  return texte.trim() === '' || Number.isNaN(n) ? null : n;
};

export default function SeanceScreen() {
  // Les paramètres viennent de l'adresse : /seance/2/3 = semaine 2, séance 3.
  const params = useLocalSearchParams<{ semaine: string; jour: string }>();
  const semaine = Number(params.semaine);
  const jour = Number(params.jour);
  const cle = cleSeance(semaine, jour);
  const { programme, logs, majLog, effacerLog, profil, remplacerExercice, renommerExercice, deplacerExercice, lierExercice } = useApp();
  const semaineProg = programme?.semaines.find((s) => s.numero === semaine);
  const seance = semaineProg?.sessions.find((s) => s.jour === jour);
  const decharge = estDecharge(semaineProg);

  const [repos, setRepos] = useState<{ finA: number; total: number; ensuite?: string } | null>(null);
  // Exercices terminés que tu as rouverts (sinon ils restent repliés).
  const [ouverts, setOuverts] = useState<number[]>([]);
  // Remplacement d'un exercice : choix du nouvel exercice, puis "cette séance" ou "toutes les semaines".
  const [aRemplacer, setARemplacer] = useState<number | null>(null);
  const [remplacement, setRemplacement] = useState<{ index: number; nom: string } | null>(null);
  const [, setTick] = useState(0);
  // Superset ou drop set : on enchaîne sans repos, avec un petit rappel de la suite.
  const [enchaine, setEnchaine] = useState<string | null>(null);
  useEffect(() => {
    if (!enchaine) return;
    const id = setTimeout(() => setEnchaine(null), 5000);
    return () => clearTimeout(id);
  }, [enchaine]);
  // Bandeau « Nouveau record » affiché quelques secondes.
  const [fete, setFete] = useState<{ nom: string; charge: number; ancien: number } | null>(null);
  useEffect(() => {
    if (!fete) return;
    const id = setTimeout(() => setFete(null), 4500);
    return () => clearTimeout(id);
  }, [fete]);

  // Rafraîchit la durée chaque minute.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  if (!programme || !seance) {
    return (
      <View style={styles.page}>
        <Texte secondaire>Séance introuvable.</Texte>
      </View>
    );
  }

  // Si la séance n'a jamais été ouverte, on prépare des séries vides
  // pré-remplies avec la charge suggérée (double progression, ou -15 % en décharge).
  const log: SeanceLog = logs[cle] ?? {
    terminee: false,
    series: Object.fromEntries(
      seance.exercices.map((ex, i) => {
        const charge = suggererCharge(programme, logs, ex.nom, cle, semaineProg)?.charge ?? null;
        return [i, Array.from({ length: ex.series }, () => ({ poids: charge, reps: null, fait: false }))];
      }),
    ),
  };

  const modifier = (modif: (l: SeanceLog) => SeanceLog) => majLog(cle, log, modif);
  // Records des autres séances : pour savoir si une série en bat un.
  const recordsAvant = recordsExercices(programme, logs, cle);
  const fr = (n: number) => n.toLocaleString('fr-FR');
  // Meilleure charge validée aujourd'hui sur un exercice.
  const meilleureDuJour = (i: number, saufSerie?: number) =>
    Math.max(0, ...(log.series[i] ?? []).filter((x, k) => x.fait && k !== saufSerie).map((x) => x.poids ?? 0));
  const recordsBattus = seance.exercices
    .map((ex, i) => ({ ex, ancien: recordsAvant.get(ex.nom), jour: meilleureDuJour(i) }))
    .filter((r) => r.ancien && r.jour > r.ancien.charge);

  function majSerie(indexExo: number, indexSerie: number, modif: Partial<SerieLog>) {
    modifier((l) => {
      const series = [...(l.series[indexExo] ?? [])];
      series[indexSerie] = { ...series[indexSerie], ...modif };
      return { ...l, series: { ...l.series, [indexExo]: series } };
    });
  }

  function validerSerie(ex: Exercise, indexExo: number, indexSerie: number) {
    const fait = !log.series[indexExo][indexSerie].fait;
    const maintenant = new Date().toISOString();
    modifier((l) => {
      const series = [...l.series[indexExo]];
      const serie = series[indexSerie];
      series[indexSerie] = { ...serie, fait, reps: serie.reps ?? (fait ? premierNombre(ex.reps) : null) };
      // Pré-remplit la série suivante avec la même charge.
      if (fait && series[indexSerie + 1] && series[indexSerie + 1].poids == null) {
        series[indexSerie + 1] = { ...series[indexSerie + 1], poids: serie.poids };
      }
      return { ...l, debut: l.debut ?? maintenant, derniereActivite: maintenant, series: { ...l.series, [indexExo]: series } };
    });
    if (fait) {
      const suite = suiteSansRepos(indexExo, indexSerie);
      if (suite) {
        setRepos(null);
        setEnchaine(suite);
      } else {
        setEnchaine(null);
        setRepos({ finA: Date.now() + ex.repos * 1000, total: ex.repos, ensuite: prochaineSerie(indexExo, indexSerie) });
      }
    }
    // Nouveau record : plus lourd que toutes les autres séances, et que les séries déjà faites aujourd'hui.
    const poids = log.series[indexExo][indexSerie].poids ?? 0;
    const ancien = recordsAvant.get(ex.nom);
    if (fait && ancien && poids > ancien.charge && poids > meilleureDuJour(indexExo, indexSerie)) {
      setFete({ nom: ex.nom, charge: poids, ancien: ancien.charge });
    }
  }

  // Drop set qui suit, ou exercice lié en superset : la suite se fait sans repos.
  function suiteSansRepos(indexExo: number, indexSerie: number): string | null {
    const series = log.series[indexExo] ?? [];
    const prochaine = series[indexSerie + 1];
    if (prochaine?.drop && !prochaine.fait)
      return `Drop set : baisse à ${prochaine.poids != null ? `${fr(prochaine.poids)} kg` : 'une charge plus légère'} et repars jusqu’à l’échec`;
    const ex = seance!.exercices[indexExo];
    // 1er exercice du superset : on enchaîne sur le 2e.
    if (ex.superset) {
      const k = indexExo + 1;
      const s2 = (log.series[k] ?? []).findIndex((x) => !x.fait);
      if (s2 >= 0) return `Superset : enchaîne ${seance!.exercices[k].nom}, série ${s2 + 1}`;
    }
    return null;
  }

  // Texte "Ensuite" du chrono : la prochaine série pas encore validée.
  function prochaineSerie(indexExo: number, indexSerie: number) {
    const fr = (n: number) => n.toLocaleString('fr-FR');
    const series = log.series[indexExo] ?? [];
    const suivante = series.findIndex((x, k) => k > indexSerie && !x.fait);
    const ex = seance!.exercices[indexExo];
    // 2e exercice d'un superset : après le repos, on revient au 1er.
    const precedent = seance!.exercices[indexExo - 1];
    const sA = precedent?.superset ? (log.series[indexExo - 1] ?? []).findIndex((x) => !x.fait) : -1;
    if (sA >= 0) return `${precedent.nom} · série ${sA + 1}`;
    if (suivante >= 0) {
      const poids = series[suivante].poids ?? series[indexSerie].poids;
      return `Série ${suivante + 1} · ${poids != null ? `${fr(poids)} kg × ` : ''}${ex.reps}`;
    }
    const exoSuivant = seance!.exercices.findIndex((_, k) => k > indexExo && (log.series[k] ?? []).some((x) => !x.fait));
    return exoSuivant >= 0 ? `${seance!.exercices[exoSuivant].nom} · ${seance!.exercices[exoSuivant].series} × ${seance!.exercices[exoSuivant].reps}` : 'Dernière série, bravo !';
  }

  // Drop set : charge baissée d'environ 20 %, à faire juste après la série précédente.
  function ajouterSerie(indexExo: number, drop = false) {
    const nom = seance!.exercices[indexExo].nom;
    modifier((l) => {
      const series = l.series[indexExo] ?? [];
      const derniere = series[series.length - 1];
      const poids = derniere?.poids ?? null;
      const nouvelle: SerieLog = drop
        ? { poids: poids != null ? arrondirSalle(nom, poids * 0.8) : null, reps: null, fait: false, drop: true }
        : { poids, reps: null, fait: false };
      return { ...l, series: { ...l.series, [indexExo]: [...series, nouvelle] } };
    });
  }

  // Séance commencée par erreur : on efface tout ce qui a été noté et on revient en arrière.
  function annuler() {
    const efface = () => {
      setRepos(null);
      effacerLog(cle);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    };
    const message = 'Les séries notées dans cette séance seront effacées. Elle redeviendra comme si tu ne l’avais jamais commencée.';
    if (Platform.OS === 'web') {
      if (window.confirm(`Annuler la séance ?\n\n${message}`)) efface();
      return;
    }
    Alert.alert('Annuler la séance ?', message, [
      { text: 'Garder', style: 'cancel' },
      { text: 'Annuler la séance', style: 'destructive', onPress: efface },
    ]);
  }

  function terminer() {
    const fin = () => {
      modifier((l) => ({ ...l, terminee: true, derniereActivite: l.derniereActivite ?? new Date().toISOString() }));
      setRepos(null);
    };
    const total = seance!.exercices.reduce((n, _, i) => n + (log.series[i]?.length ?? 0), 0);
    if (seriesFaites(log) < total) {
      // Sur le web (démo portfolio), Alert n'affiche pas de boutons : on utilise confirm().
      if (Platform.OS === 'web') {
        if (window.confirm('Certaines séries ne sont pas validées. Terminer quand même ?')) fin();
        return;
      }
      Alert.alert('Terminer la séance ?', 'Certaines séries ne sont pas validées.', [
        { text: 'Continuer', style: 'cancel' },
        { text: 'Terminer', onPress: fin },
      ]);
    } else fin();
  }

  // Nombre de semaines suivantes (non terminées) où cette séance contient aussi l'exercice.
  function semainesSuivantes(nom: string) {
    return programme!.semaines.filter(
      (w) =>
        w.numero > semaine &&
        !logs[cleSeance(w.numero, jour)]?.terminee &&
        w.sessions.find((s) => s.jour === jour)?.exercices.some((e) => e.nom === nom),
    ).length;
  }

  function choisirRemplacant(nom: string) {
    if (aRemplacer === null) return;
    const index = aRemplacer;
    setARemplacer(null);
    const ancien = seance!.exercices[index].nom;
    if (semainesSuivantes(ancien) === 0 && !recordsExercices(programme!, logs).has(ancien))
      remplacerExercice(semaine, jour, index, nom, false);
    else setRemplacement({ index, nom });
  }

  // Monte ou descend un exercice (ici et dans les semaines suivantes).
  function deplacer(i: number, sens: -1 | 1) {
    setOuverts(ouverts.map((k) => (k === i ? i + sens : k === i + sens ? i : k)));
    deplacerExercice(semaine, jour, i, sens);
  }

  function confirmerRemplacement(partout: boolean) {
    if (!remplacement) return;
    remplacerExercice(semaine, jour, remplacement.index, remplacement.nom, partout);
    setRemplacement(null);
  }
  function garderStats() {
    if (!remplacement) return;
    renommerExercice(seance!.exercices[remplacement.index].nom, remplacement.nom);
    setRemplacement(null);
  }

  const totalSeries = seance.exercices.reduce((n, _, i) => n + (log.series[i]?.length ?? 0), 0);
  const tonnage = tonnageSeance(seance, log, profil.poids);
  const minutes = dureeMinutes(log);
  const exoFini = (i: number) => (log.series[i] ?? []).length > 0 && (log.series[i] ?? []).every((x) => x.fait);
  // Exercice en cours : le premier qui a encore des séries à valider.
  const enCours = log.terminee ? -1 : seance.exercices.findIndex((_, i) => !exoFini(i));

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, repos && { paddingBottom: 140 }]} keyboardShouldPersistTaps="handled">
        <Stack.Screen options={{ title: `Semaine ${semaine} · Séance ${jour}` }} />
        <Halo />
        <Surtitre>{seance.focus}</Surtitre>
        <Titre>{seance.nom}</Titre>

        {/* Progression : un trait par exercice */}
        <View style={styles.segments}>
          {seance.exercices.map((_, i) => (
            <View
              key={i}
              style={[styles.segment, exoFini(i) ? styles.segmentFait : i === enCours && styles.segmentEnCours]}
            />
          ))}
        </View>
        <View style={styles.resume}>
          <Text style={styles.resumeTexte}>
            {log.terminee
              ? 'Séance terminée'
              : enCours >= 0
                ? `Exercice ${enCours + 1} sur ${seance.exercices.length}`
                : 'Toutes les séries sont faites'}
          </Text>
          <Text style={styles.resumeTexte}>
            {seriesFaites(log)}/{totalSeries} séries · {formatTonnage(tonnage)} · {formatDuree(minutes)} ·{' '}
            {calories(minutes, profil.poids)} kcal
          </Text>
        </View>
        {log.terminee && <Text style={styles.terminee}>Séance terminée et enregistrée</Text>}
        {recordsBattus.length > 0 && (
          <Card style={styles.carteRecords}>
            <View style={styles.recordsEntete}>
              <Ionicons name="trophy-outline" size={18} color={Colors.accent} />
              <Text style={styles.recordsTitre}>
                {recordsBattus.length} record{recordsBattus.length > 1 ? 's' : ''} battu{recordsBattus.length > 1 ? 's' : ''} aujourd’hui
              </Text>
            </View>
            {recordsBattus.map((r) => (
              <Text key={r.ex.nom} style={styles.objectif}>
                {r.ex.nom} : {fr(r.jour)} kg (avant {fr(r.ancien!.charge)} kg)
              </Text>
            ))}
          </Card>
        )}
        {decharge && (
          <Card style={styles.decharge}>
            <Text style={styles.dechargeTitre}>Semaine de décharge</Text>
            <Text style={styles.objectif}>
              Allège tes charges d’environ 15 % et reste loin de l’échec (2 à 4 reps en réserve). Les charges
              conseillées sont indiquées sous chaque exercice. Cette semaine ne compte pas dans ta progression de force.
            </Text>
          </Card>
        )}

        {seance.exercices.map((ex, i) => {
          const fiche = ficheExercice(ex.nom);
          const vignette = animationExercice(ex.nom)?.vignette ?? (fiche ? imagesExercice(fiche)[1] : undefined);
          const series = log.series[i] ?? [];
          // Exercice terminé : une ligne repliée, touche-la pour la rouvrir.
          if (exoFini(i) && !ouverts.includes(i)) {
            return (
              <Pressable key={`${ex.nom}-${i}`} onPress={() => setOuverts([...ouverts, i])} style={styles.replie}>
                <View style={styles.bulleFaite}>
                  <Ionicons name="checkmark" size={18} color="#141210" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nomReplie}>{ex.nom}</Text>
                  <Text style={styles.objectif}>
                    {series.length} séries · {formatTonnage(tonnageSeance({ ...seance, exercices: [ex] }, { ...log, series: { 0: series } }, profil.poids))}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={16} color="#5E6168" />
              </Pressable>
            );
          }
          const suggestion = suggererCharge(programme, logs, ex.nom, cle, semaineProg);
          const serieActive = i === enCours ? series.findIndex((x) => !x.fait) : -1;
          return (
            <Card key={`${ex.nom}-${i}`} style={i === enCours ? styles.carteEnCours : undefined}>
              {(ex.superset || seance.exercices[i - 1]?.superset) && (
                <View style={styles.supersetTag}>
                  <Ionicons name="link" size={12} color={Colors.accent} />
                  <Text style={styles.supersetTexte}>
                    {ex.superset
                      ? `Superset avec ${seance.exercices[i + 1].nom} : enchaîne sans repos`
                      : `Superset avec ${seance.exercices[i - 1].nom} : repos après cet exercice`}
                  </Text>
                </View>
              )}
              <Link href={{ pathname: '/exercice/[nom]', params: { nom: ex.nom } }} asChild>
                <Pressable style={styles.entete}>
                  {vignette ? (
                    <Image source={{ uri: vignette }} style={styles.vignette} contentFit="cover" />
                  ) : (
                    <View style={[styles.vignette, styles.vignetteVide]}>
                      <Text style={{ fontSize: 22 }}>🏋️</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nom}>{ex.nom}</Text>
                    <Text style={styles.objectif}>
                      {ex.series} × {ex.reps} · repos {formatRepos(ex.repos)} · {ex.intensite}
                    </Text>
                    <Text style={styles.voirFiche}>Voir la position ›</Text>
                  </View>
                </Pressable>
              </Link>
              {!log.terminee && (
                <View style={styles.actionsExo}>
                  <Pressable onPress={() => setARemplacer(i)} style={styles.remplacer} hitSlop={6}>
                    <Text style={styles.remplacerTexte}>⇄ Remplacer l’exercice</Text>
                  </Pressable>
                  <View style={{ flex: 1 }} />
                  {i < seance.exercices.length - 1 && (
                    <Pressable
                      onPress={() => lierExercice(semaine, jour, i, !ex.superset)}
                      style={[styles.ordre, ex.superset && { backgroundColor: Colors.accent }]}
                      hitSlop={6}
                      accessibilityLabel={ex.superset ? 'Retirer le superset' : 'Faire en superset avec l’exercice suivant'}>
                      <Ionicons name="link" size={16} color={ex.superset ? '#141210' : Colors.textSecondary} />
                    </Pressable>
                  )}
                  {i > 0 && (
                    <Pressable onPress={() => deplacer(i, -1)} style={styles.ordre} hitSlop={6} accessibilityLabel="Faire plus tôt">
                      <Ionicons name="arrow-up" size={16} color={Colors.textSecondary} />
                    </Pressable>
                  )}
                  {i < seance.exercices.length - 1 && (
                    <Pressable onPress={() => deplacer(i, 1)} style={styles.ordre} hitSlop={6} accessibilityLabel="Faire plus tard">
                      <Ionicons name="arrow-down" size={16} color={Colors.textSecondary} />
                    </Pressable>
                  )}
                </View>
              )}
              {ex.conseil ? <Text style={styles.conseil}>{ex.conseil}</Text> : null}
              {suggestion && !log.terminee && <ConseilCharge suggestion={suggestion} />}
              {recordsAvant.get(ex.nom) && (
                <View style={styles.ligneRecord}>
                  <Ionicons name="trophy-outline" size={13} color={Colors.textSecondary} />
                  <Text style={styles.ligneRecordTexte}>
                    Ton record : {fr(recordsAvant.get(ex.nom)!.charge)} kg × {recordsAvant.get(ex.nom)!.reps}
                  </Text>
                </View>
              )}

              {/* Échauffement : avant la 1re série validée. Exercice jamais fait : on te laisse découvrir. */}
              {!log.terminee && !series.some((x) => x.fait) && fiche && !fiche.poidsDuCorps &&
                (recordsAvant.get(ex.nom) || suggestion ? (
                  <Echauffement series={echauffement(ex.nom, series[0]?.poids ?? suggestion?.charge ?? null)} charge={series[0]?.poids ?? suggestion?.charge ?? 0} />
                ) : (
                  <View style={styles.decouverte}>
                    <Ionicons name="compass-outline" size={16} color={Colors.accent} />
                    <Text style={styles.decouverteTexte}>
                      Première fois : commence léger et essaie plusieurs charges pour découvrir le mouvement. Note la
                      charge de chaque série : la prochaine fois, l’app calculera ta charge et ton échauffement.
                    </Text>
                  </View>
                ))}

              <View style={{ gap: 6, marginTop: Spacing.md }}>
              {series.map((serie, j) => (
                <LigneSerie
                  key={j}
                  numero={j + 1}
                  libelle={serie.drop ? 'D' : String(series.slice(0, j + 1).filter((x) => !x.drop).length)}
                  serie={serie}
                  active={j === serieActive}
                  unite={fiche?.poidsDuCorps ? 'lest' : 'kg'}
                  repsCible={ex.reps}
                  onChange={(modif) => majSerie(i, j, modif)}
                  onValider={() => validerSerie(ex, i, j)}
                />
              ))}
              </View>
              {exoFini(i) && (
                <Pressable onPress={() => setOuverts(ouverts.filter((k) => k !== i))} style={styles.ajouter}>
                  <Text style={styles.remplacerTexte}>Replier</Text>
                </Pressable>
              )}
              <View style={styles.boutonsSeries}>
                <Pressable onPress={() => ajouterSerie(i)} style={styles.ajouter}>
                  <Text style={styles.ajouterTexte}>+ Ajouter une série</Text>
                </Pressable>
                {!log.terminee && !fiche?.poidsDuCorps && (
                  <Pressable onPress={() => ajouterSerie(i, true)} style={styles.ajouter}>
                    <Text style={styles.ajouterTexte}>+ Drop set</Text>
                  </Pressable>
                )}
              </View>
            </Card>
          );
        })}

        <CarteRessenti
          ressenti={log.ressenti ?? {}}
          onChange={(modif) => modifier((l) => ({ ...l, ressenti: { ...l.ressenti, ...modif } }))}
        />

        {!log.terminee && <Bouton titre="Terminer la séance" onPress={terminer} />}
        {!log.terminee && logs[cle] && (
          <Pressable onPress={annuler} style={styles.annuler} hitSlop={8}>
            <Ionicons name="close-circle-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.annulerTexte}>Annuler la séance (commencée par erreur)</Text>
          </Pressable>
        )}
      </ScrollView>

      <ChoixExercice
        visible={aRemplacer !== null}
        actuel={aRemplacer !== null ? seance.exercices[aRemplacer]?.nom : undefined}
        onFermer={() => setARemplacer(null)}
        onChoisir={choisirRemplacant}
      />

      <Modal visible={remplacement !== null} transparent animationType="fade" onRequestClose={() => setRemplacement(null)}>
        <View style={styles.voile}>
          <View style={styles.fenetre}>
            <Text style={styles.nom}>Remplacer par {remplacement?.nom} ?</Text>
            {remplacement && recordsExercices(programme, logs).has(seance.exercices[remplacement.index]?.nom) && (
              <>
                <Text style={[styles.objectif, { marginBottom: Spacing.sm }]}>
                  Tu fais déjà {remplacement.nom} depuis le début ? Choisis « Je l’ai toujours fait comme ça » : l’exercice
                  change de nom partout et tes séries, records et charges suggérées sont gardés.
                </Text>
                <Bouton titre="Je l’ai toujours fait comme ça" onPress={garderStats} />
                <Text style={[styles.objectif, { marginVertical: Spacing.sm }]}>
                  Sinon, c’est un nouvel exercice : il démarre sans historique.
                </Text>
              </>
            )}
            {remplacement && semainesSuivantes(seance.exercices[remplacement.index]?.nom) > 0 && (
              <>
                <Text style={[styles.objectif, { marginBottom: Spacing.md }]}>
                  {`${seance.exercices[remplacement.index]?.nom} revient dans la séance « ${seance.nom} » des semaines suivantes.`}
                </Text>
                <Bouton titre="Pour toutes les semaines" variante="contour" onPress={() => confirmerRemplacement(true)} />
              </>
            )}
            <Bouton titre="Seulement cette séance" variante="contour" onPress={() => confirmerRemplacement(false)} />
            <Pressable onPress={() => setRemplacement(null)} style={styles.ajouter}>
              <Text style={styles.ajouterTexte}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {fete && (
        <Pressable onPress={() => setFete(null)} style={styles.fete} accessibilityRole="alert">
          <View style={styles.feteIcone}>
            <Ionicons name="trophy" size={22} color="#141210" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.feteTitre}>Nouveau record !</Text>
            <Text style={styles.feteTexte}>
              {fete.nom} : {fr(fete.charge)} kg (avant {fr(fete.ancien)} kg)
            </Text>
          </View>
        </Pressable>
      )}

      {enchaine && !repos && (
        <Pressable onPress={() => setEnchaine(null)} style={styles.enchaine} accessibilityRole="alert">
          <Ionicons name="flash" size={18} color={Colors.accent} />
          <Text style={styles.enchaineTexte}>{enchaine}</Text>
        </Pressable>
      )}

      {repos && (
        <RestTimer
          finA={repos.finA}
          total={repos.total}
          ensuite={repos.ensuite}
          onChange={(finA) => setRepos(finA ? { ...repos, finA } : null)}
        />
      )}
    </View>
  );
}

// Séries d'échauffement (repères à cocher, non enregistrés).
function Echauffement({ series, charge }: { series: SerieEchauffement[]; charge: number }) {
  const [faites, setFaites] = useState<number[]>([]);
  if (!series.length) return null;
  const fr = (n: number) => n.toLocaleString('fr-FR');
  return (
    <View style={styles.echauffement}>
      <Text style={styles.echauffementTitre}>
        Échauffement avant {fr(charge)} kg
      </Text>
      <View style={styles.pastilles}>
        {series.map((s, k) => {
          const fait = faites.includes(k);
          return (
            <Pressable
              key={k}
              onPress={() => setFaites(fait ? faites.filter((x) => x !== k) : [...faites, k])}
              style={[styles.echauffementSerie, fait && styles.echauffementFait]}
              accessibilityLabel={`Échauffement ${k + 1} : ${fr(s.charge)} kg, ${s.reps} répétitions`}>
              <Text style={[styles.echauffementCharge, fait && styles.echauffementTexteFait]}>
                {fr(s.charge)} kg
              </Text>
              <Text style={[styles.echauffementPct, fait && styles.echauffementTexteFait]}>
                × {s.reps} · {s.pourcent} %
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.echauffementAide}>Repos court (1 min). Elles ne comptent pas dans ton tonnage.</Text>
    </View>
  );
}

// Ressenti de la séance : forme, sommeil, douleur et une note libre.
// Utile pour comprendre une baisse de forme au moment du bilan.
const FORMES = ['Épuisé', 'Fatigué', 'Correct', 'Bien', 'Au top'];
const SOMMEILS = ['Mauvais', 'Moyen', 'Bon'];
const DOULEURS = ['Aucune', 'Légère', 'Forte'];

function CarteRessenti({ ressenti, onChange }: { ressenti: Ressenti; onChange: (modif: Partial<Ressenti>) => void }) {
  // La note est gardée ici pendant la saisie, et enregistrée quand tu quittes le champ.
  const [note, setNote] = useState(ressenti.note ?? '');
  useEffect(() => setNote(ressenti.note ?? ''), [ressenti.note]);
  return (
    <Card style={styles.ressenti}>
      <Text style={styles.ressentiTitre}>Ton ressenti</Text>
      <Text style={styles.objectif}>Facultatif. Tu le retrouves dans le Bilan.</Text>
      <Pastilles label="Forme" options={FORMES} valeur={ressenti.forme} onChange={(v) => onChange({ forme: v as Ressenti['forme'] })} />
      <Pastilles label="Sommeil" options={SOMMEILS} valeur={ressenti.sommeil} onChange={(v) => onChange({ sommeil: v as Ressenti['sommeil'] })} />
      <Pastilles
        label="Douleur"
        options={DOULEURS}
        depart={0}
        valeur={ressenti.douleur}
        onChange={(v) => onChange({ douleur: v as Ressenti['douleur'] })}
      />
      <Text style={styles.pastillesLabel}>Note</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        onBlur={() => note !== (ressenti.note ?? '') && onChange({ note: note.trim() || undefined })}
        placeholder="Ex : épaule gauche sensible, grosse journée de boulot…"
        placeholderTextColor="#5E6168"
        multiline
        style={styles.noteChamp}
      />
    </Card>
  );
}

// Rangée de pastilles numérotées à partir de « depart » (1 par défaut).
// Toucher la pastille déjà choisie l'enlève.
function Pastilles({
  label,
  options,
  valeur,
  onChange,
  depart = 1,
}: {
  label: string;
  options: string[];
  valeur?: number;
  onChange: (v: number | undefined) => void;
  depart?: number;
}) {
  return (
    <View>
      <Text style={styles.pastillesLabel}>{label}</Text>
      <View style={styles.pastilles}>
        {options.map((texte, k) => {
          const v = k + depart;
          const actif = valeur === v;
          return (
            <Pressable key={texte} onPress={() => onChange(actif ? undefined : v)} style={[styles.pastille, actif && styles.pastilleActive]}>
              <Text style={[styles.pastilleTexte, actif && styles.pastilleTexteActif]}>{texte}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// « Vise 42,5 kg (+2,5) » : la charge suggérée pour cette séance, et pourquoi.
// C'est un conseil : la charge reste modifiable dans chaque série.
function ConseilCharge({ suggestion }: { suggestion: Suggestion }) {
  const fr = (n: number) => n.toLocaleString('fr-FR');
  const ecart = suggestion.ecart === 0 ? '' : ` (${suggestion.ecart > 0 ? '+' : '−'}${fr(Math.abs(suggestion.ecart))})`;
  const couleur = suggestion.ecart > 0 ? Colors.accent : Colors.text;
  return (
    <View style={styles.vise}>
      <Ionicons name={suggestion.ecart > 0 ? 'trending-up' : suggestion.ecart < 0 ? 'trending-down' : 'remove'} size={16} color={couleur} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.viseCharge, { color: couleur }]}>
          Vise {fr(suggestion.charge)} kg{ecart}
        </Text>
        <Text style={styles.viseRaison}>{suggestion.raison}</Text>
      </View>
    </View>
  );
}

function Resume({ label, valeur }: { label: string; valeur: string }) {
  return (
    <View style={styles.resumeCase}>
      <Text style={styles.resumeValeur}>{valeur}</Text>
      <Text style={styles.resumeLabel}>{label}</Text>
    </View>
  );
}

// Une ligne = une série. Le texte tapé est gardé localement puis enregistré
// quand tu quittes le champ (ça évite de perdre "72," pendant la saisie).
function LigneSerie({
  numero,
  libelle,
  serie,
  active,
  unite,
  repsCible,
  onChange,
  onValider,
}: {
  numero: number;
  libelle: string; // numéro affiché, ou "D" pour un drop set
  serie: SerieLog;
  active: boolean;
  unite: string;
  repsCible: string;
  onChange: (modif: Partial<SerieLog>) => void;
  onValider: () => void;
}) {
  const [poids, setPoids] = useState(serie.poids?.toString() ?? '');
  const [reps, setReps] = useState(serie.reps?.toString() ?? '');

  // Si la valeur change ailleurs (pré-remplissage), on met le champ à jour.
  useEffect(() => setPoids(serie.poids?.toString() ?? ''), [serie.poids]);
  useEffect(() => setReps(serie.reps?.toString() ?? ''), [serie.reps]);

  return (
    <View style={[styles.serie, serie.fait && styles.serieFaite, active && styles.serieActive]}>
      <Text style={[styles.serieNum, serie.drop && { color: Colors.accent, fontWeight: '700' }]}>{libelle}</Text>
      <View style={styles.case}>
        <TextInput
          value={poids}
          onChangeText={setPoids}
          onEndEditing={() => onChange({ poids: lireNombre(poids) })}
          onBlur={() => onChange({ poids: lireNombre(poids) })}
          keyboardType="decimal-pad"
          placeholder="—"
          placeholderTextColor={Colors.textSecondary}
          style={styles.champ}
          selectTextOnFocus
        />
        <Text style={styles.unite}>{unite}</Text>
      </View>
      <View style={styles.case}>
        <TextInput
          value={reps}
          onChangeText={setReps}
          onEndEditing={() => onChange({ reps: lireNombre(reps) })}
          onBlur={() => onChange({ reps: lireNombre(reps) })}
          keyboardType="number-pad"
          placeholder={repsCible}
          placeholderTextColor={Colors.textSecondary}
          style={styles.champ}
          selectTextOnFocus
        />
        <Text style={styles.unite}>reps</Text>
      </View>
      <Pressable
        onPress={onValider}
        accessibilityLabel={serie.fait ? `Annuler la série ${numero}` : `Valider la série ${numero}`}
        style={[styles.coche, active && styles.cocheActive, serie.fait && styles.cocheFaite]}
        hitSlop={6}>
        <Ionicons name="checkmark" size={18} color={serie.fait ? '#141210' : active ? Colors.accent : '#5E6168'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  echauffement: { marginTop: Spacing.md, padding: 12, borderRadius: Radius.sm, backgroundColor: 'rgba(255,255,255,0.03)', gap: 8 },
  echauffementTitre: { color: Colors.textSecondary, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  echauffementSerie: { flexGrow: 1, flexBasis: '28%', paddingVertical: 8, paddingHorizontal: 8, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  echauffementFait: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  echauffementCharge: { color: Colors.text, fontSize: 15, fontWeight: '500' },
  echauffementPct: { color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  echauffementTexteFait: { color: '#141210' },
  echauffementAide: { color: Colors.textSecondary, fontSize: 12 },
  decouverte: { flexDirection: 'row', gap: 8, marginTop: Spacing.md, padding: 12, borderRadius: Radius.sm, backgroundColor: 'rgba(255,255,255,0.03)' },
  decouverteTexte: { flex: 1, color: Colors.textSecondary, fontSize: 13, lineHeight: 18 },
  annuler: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: Spacing.md },
  annulerTexte: { color: Colors.textSecondary, fontSize: 14 },
  carteRecords: { gap: 4, marginBottom: Spacing.md, borderColor: Colors.accent },
  recordsEntete: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  recordsTitre: { color: Colors.text, fontSize: 16, fontWeight: '500' },
  ligneRecord: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  ligneRecordTexte: { color: Colors.textSecondary, fontSize: 13 },
  fete: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#1E1714',
    borderWidth: 1,
    borderColor: Colors.accent,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  feteIcone: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  feteTitre: { color: Colors.accent, fontSize: 16, fontWeight: '600' },
  feteTexte: { color: Colors.text, fontSize: 14, marginTop: 2 },
  ressenti: { gap: Spacing.sm, marginBottom: Spacing.md },
  ressentiTitre: { color: Colors.text, fontSize: 18, fontWeight: '500' },
  pastillesLabel: { color: Colors.textSecondary, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', marginTop: Spacing.sm, marginBottom: 6 },
  pastilles: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pastille: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: Colors.border },
  pastilleActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  pastilleTexte: { color: Colors.text, fontSize: 14 },
  pastilleTexteActif: { color: '#141210', fontWeight: '500' },
  noteChamp: {
    minHeight: 70,
    color: Colors.text,
    fontSize: 15,
    padding: 12,
    borderRadius: Radius.sm,
    backgroundColor: Colors.cardActive,
    textAlignVertical: 'top',
  },
  page: { padding: Spacing.md, paddingBottom: Spacing.xl },
  segments: { flexDirection: 'row', gap: 4, marginTop: Spacing.md },
  segment: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.1)' },
  segmentFait: { backgroundColor: Colors.accent },
  segmentEnCours: { backgroundColor: Colors.accent + '73' },
  resume: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm, marginTop: Spacing.sm, marginBottom: Spacing.md },
  resumeTexte: { color: Colors.textSecondary, fontSize: 12, flexShrink: 1 },
  replie: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginBottom: Spacing.sm,
  },
  bulleFaite: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
  nomReplie: { color: Colors.text, fontSize: 15 },
  carteEnCours: { borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.05)' },
  resumeCase: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  resumeValeur: { color: Colors.text, fontSize: 15, fontWeight: '600' },
  resumeLabel: { color: Colors.textSecondary, fontSize: 10, marginTop: 2, textTransform: 'uppercase', fontWeight: '600' },
  terminee: { color: Colors.success, fontWeight: '500', marginBottom: Spacing.md },
  entete: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  vignette: { width: 64, height: 64, borderRadius: Radius.sm, backgroundColor: '#FFFFFF' },
  vignetteVide: { alignItems: 'center', justifyContent: 'center' },
  nom: { color: Colors.text, fontSize: 17, fontWeight: '500' },
  objectif: { color: Colors.textSecondary, fontSize: 13, marginTop: 2 },
  voirFiche: { color: Colors.accent, fontSize: 13, fontWeight: '600', marginTop: 4 },
  vise: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start', marginTop: Spacing.sm, padding: 10, borderRadius: Radius.sm, backgroundColor: 'rgba(255,255,255,0.04)' },
  viseCharge: { fontSize: 14, fontWeight: '600' },
  viseRaison: { color: Colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 17 },
  conseil: { color: Colors.textSecondary, fontSize: 13, marginTop: Spacing.sm, lineHeight: 19 },
  enteteSeries: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md, marginBottom: 4 },
  colonne: { color: Colors.textSecondary, fontSize: 11, fontWeight: '500', textTransform: 'uppercase', textAlign: 'center' },
  serie: { flexDirection: 'row', gap: 10, alignItems: 'center', padding: 6, borderRadius: 18, borderWidth: 1, borderColor: 'transparent' },
  serieFaite: { backgroundColor: Colors.accent + '1A' },
  serieActive: { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: Colors.accent + '55' },
  serieNum: { color: Colors.textSecondary, width: 18, textAlign: 'center', fontSize: 13 },
  case: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0, // sinon le champ déborde sur le web
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 8,
  },
  champ: { flex: 1, minWidth: 0, color: Colors.text, textAlign: 'right', fontSize: 17, paddingVertical: 8 },
  unite: { color: '#7C7F86', fontSize: 11, marginLeft: 4, flex: 1 },
  coche: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cocheActive: { borderColor: Colors.accent, borderWidth: 1.5 },
  cocheFaite: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  ajouter: { alignItems: 'center', paddingTop: Spacing.sm },
  decharge: { borderColor: Colors.success, marginBottom: Spacing.md },
  dechargeTitre: { color: Colors.success, fontWeight: '600', fontSize: 15, marginBottom: 4 },
  remplacer: { alignSelf: 'flex-start' },
  supersetTag: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.sm },
  supersetTexte: { color: Colors.accent, fontSize: 12, fontWeight: '600', flex: 1 },
  boutonsSeries: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.lg },
  enchaine: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#1E1714',
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  enchaineTexte: { color: Colors.text, fontSize: 14, flex: 1, fontWeight: '500' },
  actionsExo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm },
  ordre: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  remplacerTexte: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  voile: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: Spacing.lg },
  fenetre: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ajouterTexte: { color: Colors.accent, fontWeight: '600' },
});
