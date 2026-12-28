// Onglet Bilan : où tu en es sur le programme (régularité, charges, corps).
// Il devient le "bilan final" quand la dernière semaine est faite.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Barres } from '@/components/barres';
import { BandeJours, CarteStat, Jauge } from '@/components/jauge';
import { Card, Categorie, Halo, SousTitre, Surtitre, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing, Themes } from '@/constants/theme';
import { RESSENTI_LABELS, caloriesCF, cleSeanceCF, recordsCF, scoreTexte } from '@/lib/crossfit';
import { TYPE_HX_LABELS, bilanHx, caloriesHx, cleSeanceHx, formatChrono } from '@/lib/hyrox';
import {
  calculerBilan,
  debutSemaine,
  formatDuree,
  formatTonnage,
  jourDansSemaine,
  recordsExercices,
  seancesDuJour,
  semaineMuscu,
} from '@/lib/stats';
import type { RecordExercice } from '@/lib/stats';
import { ficheExercice } from '@/lib/exercices';
import { useApp } from '@/lib/store';
import { MENSURATIONS, cleSeance, type Mensuration, type Objectif } from '@/lib/types';

const fmt = (v: number) => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const pct = (debut: number, fin: number) => (debut > 0 ? Math.round(((fin - debut) / debut) * 100) : 0);

// Une évolution est "positive" selon l'objectif : en sèche on veut perdre du poids,
// en prise de masse en gagner. Le tour de taille et la masse grasse : on veut baisser.
function sensPositif(cle: Mensuration, objectif: Objectif): 1 | -1 {
  if (cle === 'taille' || cle === 'masseGrasse') return -1;
  if (cle === 'poids') return objectif === 'seche' ? -1 : 1;
  return 1;
}

// CrossFit masqué depuis le 29/12/2026 : le Bilan montre Muscu et HYROX.
type Vue = 'muscu' | 'hyrox';

// Semaine affichée dans le calendrier (0 = cette semaine, -1 = la précédente…) et jour touché.
function useCalendrier() {
  const [decalage, setDecalage] = useState(0);
  const [choisi, setChoisi] = useState<number | null>(null);
  const lundi = debutSemaine();
  lundi.setDate(lundi.getDate() + decalage * 7);
  const jourChoisi = choisi == null ? null : new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + choisi);
  return {
    lundi,
    choisi,
    jourChoisi,
    courante: decalage === 0,
    choisir: setChoisi,
    changerSemaine: (d: -1 | 1) => {
      setDecalage((x) => Math.min(0, x + d));
      setChoisi(null);
    },
  };
}

const dateLongue = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

export default function BilanScreen() {
  const { programme, programmeHx } = useApp();
  const [choix, setChoix] = useState<Vue>('muscu');
  const vue: Vue = !programme ? 'hyrox' : !programmeHx ? 'muscu' : choix;

  if (!programme && !programmeHx) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Halo />
        <Titre>Bilan</Titre>
        <Texte secondaire>Génère un programme pour voir ton bilan.</Texte>
      </ScrollView>
    );
  }

  return (
    <Categorie theme={vue}>
      <ScrollView contentContainerStyle={styles.page}>
        <Halo />
        <Titre>Bilan</Titre>
        {programme && programmeHx && (
          <View style={styles.onglets}>
            {(['muscu', 'hyrox'] as Vue[]).map((v) => {
              const actif = v === vue;
              const t = Themes[v];
              return (
                <Pressable
                  key={v}
                  onPress={() => setChoix(v)}
                  style={[styles.onglet, actif && { backgroundColor: t.bouton, borderColor: t.bouton }]}>
                  <Text style={[styles.ongletTexte, actif && { color: t.boutonTexte }]}>{t.nom}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
        {vue === 'muscu' ? <BilanMuscu /> : <BilanHyrox />}
      </ScrollView>
    </Categorie>
  );
}

function BilanMuscu() {
  const { programme, logs, mesures, profil } = useApp();
  const cal = useCalendrier();
  if (!programme) return null;

  const bilan = calculerBilan(programme, logs, profil.poids);
  const derniereSemaine = programme.semaines[programme.semaines.length - 1];
  const final = derniereSemaine.sessions.every((s) => logs[cleSeance(derniereSemaine.numero, s.jour)]?.terminee);
  const assiduite = Math.round((bilan.seancesFaites / Math.max(1, bilan.seancesPrevues)) * 100);
  // La progression n'a de sens que pour les exercices faits au moins 2 fois.
  const comparables = bilan.progression.filter((p) => p.seances >= 2);
  const gainMoyen = comparables.length
    ? Math.round(comparables.reduce((n, p) => n + pct(p.debut, p.fin), 0) / comparables.length)
    : null;

  const premiere = mesures.find((m) => Date.parse(m.date) >= Date.parse(programme.createdAt) - 7 * 864e5) ?? mesures[0];
  const derniere = mesures[mesures.length - 1];
  const evolutions =
    premiere && derniere && premiere !== derniere
      ? MENSURATIONS.filter((m) => premiere.valeurs[m.cle] != null && derniere.valeurs[m.cle] != null).map((m) => ({
          ...m,
          debut: premiere.valeurs[m.cle]!,
          fin: derniere.valeurs[m.cle]!,
        }))
      : [];

  // Résumé écrit automatiquement.
  const phrases = [
    `Tu as fait ${bilan.seancesFaites} séance${bilan.seancesFaites > 1 ? 's' : ''} sur ${bilan.seancesPrevues} (${assiduite} %).`,
  ];
  if (gainMoyen == null && bilan.seancesFaites > 0)
    phrases.push('Ta progression de force apparaîtra quand tu auras refait les mêmes exercices.');
  if (gainMoyen != null) phrases.push(`Ta force estimée a évolué de ${gainMoyen >= 0 ? '+' : ''}${gainMoyen} % en moyenne sur tes exercices.`);
  const bras = evolutions.find((e) => e.cle === 'bras');
  if (bras && bras.fin !== bras.debut) phrases.push(`Tour de bras : ${bras.fin > bras.debut ? '+' : ''}${fmt(bras.fin - bras.debut)} cm.`);
  const poids = evolutions.find((e) => e.cle === 'poids');
  if (poids && poids.fin !== poids.debut) phrases.push(`Poids : ${poids.fin > poids.debut ? '+' : ''}${fmt(poids.fin - poids.debut)} kg.`);
  if (bilan.seancesFaites === 0) phrases.push('Valide tes séries pendant les séances pour remplir ce bilan.');

  // Semaine affichée (pour les semaines passées) ou maintenant.
  const sem = semaineMuscu(programme, logs, profil.poids, cal.lundi);
  const duJour = cal.jourChoisi ? seancesDuJour(programme, logs, profil.poids, cal.jourChoisi) : [];
  const mesureDuJour = cal.jourChoisi ? mesures.find((m) => new Date(m.date).toDateString() === cal.jourChoisi!.toDateString()) : undefined;
  const meilleureSemaine = Math.max(1, ...bilan.tonnageParSemaine.map((s) => s.tonnage));
  const records = comparables.filter((p) => pct(p.debut, p.fin) > 0).slice(0, 2);
  // Tes records : les exercices où ta force estimée est la plus haute.
  const tousRecords = [...recordsExercices(programme, logs).values()].sort((a, b) => b.unRM - a.unRM);
  // Ressenti des séances (le plus récent en premier).
  const ressentis = programme.semaines
    .flatMap((w) => w.sessions.map((se) => ({ nom: se.nom, semaine: w.numero, log: logs[cleSeance(w.numero, se.jour)] })))
    .filter((x) => x.log?.ressenti)
    .reverse();
  const formes = ressentis.map((x) => x.log!.ressenti!.forme).filter((f): f is NonNullable<typeof f> => f != null);
  const formeMoyenne = formes.length ? formes.slice(0, 8).reduce((n, f) => n + f, 0) / Math.min(8, formes.length) : null;
  const avecDouleur = ressentis.filter((x) => (x.log!.ressenti!.douleur ?? 0) > 0).length;
  const notes = ressentis.filter((x) => x.log!.ressenti!.note).slice(0, 3);

  return (
    <>
      <BandeJours lundi={sem.lundi} actifs={sem.jours} choisi={cal.choisi} onChoisir={cal.choisir} onSemaine={cal.changerSemaine} />
      {cal.jourChoisi ? (
        <Card>
          <Text style={styles.jourTitre}>{dateLongue(cal.jourChoisi)}</Text>
          {duJour.length === 0 && !mesureDuJour && <Texte secondaire>Pas de séance ce jour-là.</Texte>}
          {duJour.map((d) => (
            <View key={`${d.semaine}-${d.jour}`} style={styles.jourBloc}>
              <Text style={styles.ligneNom}>
                {d.nom} · S{d.semaine} séance {d.jour}
                {d.decharge ? ' (décharge)' : ''}
              </Text>
              <View style={styles.jourStats}>
                <MiniStat valeur={formatTonnage(d.tonnage)} label="Tonnage" />
                <MiniStat valeur={formatDuree(d.minutes)} label="Durée" />
                <MiniStat valeur={`${d.calories}`} label="kcal" />
                <MiniStat valeur={String(d.series)} label="Séries" />
              </View>
              {d.exercices.map((e) => (
                <View key={e.nom} style={styles.jourExo}>
                  <Text style={[styles.note, { flex: 1, color: Colors.text }]}>{e.nom}</Text>
                  <Text style={styles.note}>
                    {e.series} série{e.series > 1 ? 's' : ''}
                    {e.meilleure.poids ? ` · ${fmt(e.meilleure.poids)} kg` : ''}
                    {e.meilleure.reps ? ` × ${e.meilleure.reps}` : ''}
                  </Text>
                </View>
              ))}
              {!d.terminee && <Text style={styles.note}>Séance pas encore terminée.</Text>}
              <Pressable onPress={() => router.push(`/seance/${d.semaine}/${d.jour}`)} style={styles.jourLien} hitSlop={6}>
                <Text style={[styles.jourLienTexte, { color: Themes.muscu.accent }]}>Voir la séance ›</Text>
              </Pressable>
            </View>
          ))}
          {mesureDuJour && (
            <Text style={styles.note}>
              📏 Mesure ce jour-là{mesureDuJour.valeurs.poids ? ` : ${fmt(mesureDuJour.valeurs.poids)} kg` : ''}
            </Text>
          )}
        </Card>
      ) : (
        <Text style={[styles.note, { textAlign: 'center', marginBottom: Spacing.sm }]}>Touche un jour pour voir le détail.</Text>
      )}
      <View style={styles.jaugeLigne}>
        <Cote valeur={`${sem.seances}/${profil.joursParSemaine}`} label="Séances" />
        <Jauge valeur={sem.seances / Math.max(1, profil.joursParSemaine)}>
          <Ionicons name="barbell-outline" size={20} color={Themes.muscu.accent} />
          <Text style={styles.jaugeValeur}>{formatTonnage(sem.tonnage)}</Text>
          <Text style={styles.jaugeLabel}>{cal.courante ? 'Tonnage cette semaine' : 'Tonnage de la semaine'}</Text>
        </Jauge>
        <Cote valeur={formatDuree(sem.minutes)} label="Temps" droite />
      </View>
      <View style={styles.cartes}>
        <CarteStat icone="calendar-outline" titre="Assiduité" valeur={`${assiduite} %`} progression={assiduite / 100} />
        <CarteStat
          icone="trending-up-outline"
          titre="Force"
          valeur={gainMoyen == null ? '—' : `${gainMoyen >= 0 ? '+' : ''}${gainMoyen} %`}
          progression={gainMoyen == null ? 0 : gainMoyen / 20}
        />
        <CarteStat
          icone="layers-outline"
          titre="Volume"
          valeur={formatTonnage(bilan.tonnageTotal)}
          progression={sem.tonnage / meilleureSemaine}
        />
      </View>

      {records.length > 0 && (
        <>
          <SousTitre>Meilleures progressions</SousTitre>
          {records.map((p) => (
            <Pressable key={p.nom} onPress={() => router.push({ pathname: '/exercice/[nom]', params: { nom: p.nom } })}>
            <Card style={styles.record}>
              <View style={styles.recordIcone}>
                <Ionicons name="barbell-outline" size={22} color={Themes.muscu.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ligneNom}>{p.nom}</Text>
                <Text style={styles.note}>
                  Force estimée {p.debut} → {p.fin} kg · record {p.record} kg
                </Text>
              </View>
              <Text style={[styles.gain, { color: Themes.muscu.accent }]}>↑ {pct(p.debut, p.fin)} %</Text>
            </Card>
            </Pressable>
          ))}
        </>
      )}

      {tousRecords.length > 0 && <TesRecords records={tousRecords} />}

      {ressentis.length > 0 && (
        <>
          <SousTitre>Ton ressenti</SousTitre>
          <View style={styles.grille}>
            <Stat label="Forme moyenne" valeur={formeMoyenne != null ? `${fmt(Math.round(formeMoyenne * 10) / 10)}/5` : '—'} />
            <Stat label="Séances avec douleur" valeur={String(avecDouleur)} />
          </View>
          {notes.map((x) => (
            <Card key={`${x.semaine}-${x.nom}`} style={{ gap: 4 }}>
              <Text style={styles.note}>
                Semaine {x.semaine} · {x.nom}
              </Text>
              <Texte>{x.log!.ressenti!.note}</Texte>
            </Card>
          ))}
        </>
      )}

      <Surtitre>{final ? 'Bilan final' : 'Bilan en cours'}</Surtitre>
      <SousTitre>{programme.titre}</SousTitre>
      <Card>
        {phrases.map((p, i) => (
          <Texte key={i}>{p}</Texte>
        ))}
      </Card>

      <View style={styles.grille}>
        <Stat label="Séances" valeur={`${bilan.seancesFaites}/${bilan.seancesPrevues}`} />
        <Stat label="Tonnage total" valeur={formatTonnage(bilan.tonnageTotal)} />
        <Stat label="Temps total" valeur={formatDuree(bilan.minutesTotal)} />
        <Stat label="Calories (estim.)" valeur={`${bilan.caloriesTotal.toLocaleString('fr-FR')} kcal`} />
      </View>

      <Card>
        <SousTitre>Tonnage par semaine</SousTitre>
        <Barres
          donnees={bilan.tonnageParSemaine.map((s) => ({ label: s.decharge ? `S${s.semaine}↓` : `S${s.semaine}`, valeur: s.tonnage }))}
          format={(v) => (v >= 1000 ? `${fmt(v / 1000)}t` : String(v))}
        />
        {bilan.tonnageParSemaine.some((s) => s.decharge) && (
          <Text style={styles.note}>↓ = semaine de décharge : le tonnage baisse, c’est normal.</Text>
        )}
      </Card>

      <Card>
        <SousTitre>Progression des charges</SousTitre>
        {bilan.progression.length === 0 ? (
          <Texte secondaire>Pas encore de données : valide des séries avec leur charge.</Texte>
        ) : (
          <>
            <Text style={styles.note}>
              Force estimée (1RM) : charge max théorique pour 1 répétition. Les semaines de décharge ne sont pas comptées.
            </Text>
            {bilan.progression.map((p) => {
              const gain = p.seances >= 2 ? pct(p.debut, p.fin) : 0;
              return (
                <View key={p.nom} style={styles.ligne}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ligneNom}>{p.nom}</Text>
                    <Text style={styles.note}>
                      {p.debut} → {p.fin} kg · record {p.record} kg
                    </Text>
                  </View>
                  <Text style={[styles.gain, { color: gain > 0 ? Colors.success : gain < 0 ? Colors.accent : Colors.textSecondary }]}>
                    {p.seances < 2 ? 'nouveau' : `${gain > 0 ? '+' : ''}${gain} %`}
                  </Text>
                </View>
              );
            })}
          </>
        )}
      </Card>

      <Card>
        <SousTitre>Développement du corps</SousTitre>
        {evolutions.length === 0 ? (
          <Texte secondaire>Ajoute au moins deux mesures dans l’onglet Corps (début et fin de programme) pour voir l’évolution.</Texte>
        ) : (
          evolutions.map((e) => {
            const ecart = e.fin - e.debut;
            const bon = ecart * sensPositif(e.cle, profil.objectif) > 0;
            return (
              <View key={e.cle} style={styles.ligne}>
                <Text style={[styles.ligneNom, { flex: 1, fontWeight: '500' }]}>{e.label}</Text>
                <Text style={styles.note}>
                  {fmt(e.debut)} → {fmt(e.fin)} {e.unite}
                </Text>
                <Text style={[styles.gain, { color: ecart === 0 ? Colors.textSecondary : bon ? Colors.success : Colors.accent }]}>
                  {ecart > 0 ? '+' : ''}
                  {fmt(ecart)}
                </Text>
              </View>
            );
          })
        )}
      </Card>

    </>
  );
}

// Bilan de la partie CrossFit : régularité, benchmarks refaits, charges.
function BilanHyrox() {
  const { programmeHx, logsHx, profil } = useApp();
  const cal = useCalendrier();
  if (!programmeHx) return null;
  const b = bilanHx(programmeHx, logsHx);
  const lundi = cal.lundi;
  const jours = [false, false, false, false, false, false, false];
  let semaineFaites = 0;
  const duJour: { semaine: number; jour: number; nom: string; type: string; temps?: number | null; km?: number | null; ressenti?: string }[] = [];
  for (const semaine of programmeHx.semaines) {
    for (const s of semaine.seances) {
      const log = logsHx[cleSeanceHx(semaine.numero, s.jour)];
      const j = log?.terminee ? jourDansSemaine(log.date, lundi) : null;
      if (j == null) continue;
      jours[j] = true;
      semaineFaites++;
      if (j === cal.choisi)
        duJour.push({
          semaine: semaine.numero,
          jour: s.jour,
          nom: s.nom,
          type: TYPE_HX_LABELS[s.type],
          temps: log!.temps,
          km: log!.km,
          ressenti: log!.ressenti ? RESSENTI_LABELS[log!.ressenti] : undefined,
        });
    }
  }
  const assiduite = b.seancesPrevues ? Math.round((b.seancesFaites / b.seancesPrevues) * 100) : 0;
  const premier = b.tests[0];
  const dernier = b.tests[b.tests.length - 1];
  const gain = b.tests.length >= 2 ? premier.temps - dernier.temps : null;

  return (
    <>
      <BandeJours lundi={lundi} actifs={jours} choisi={cal.choisi} onChoisir={cal.choisir} onSemaine={cal.changerSemaine} />
      {cal.jourChoisi ? (
        <Card>
          <Text style={styles.jourTitre}>{dateLongue(cal.jourChoisi)}</Text>
          {duJour.length === 0 && <Texte secondaire>Pas de séance HYROX ce jour-là.</Texte>}
          {duJour.map((d) => (
            <View key={`${d.semaine}-${d.jour}`} style={styles.jourBloc}>
              <Text style={styles.ligneNom}>
                {d.nom} · S{d.semaine} séance {d.jour}
              </Text>
              <Text style={styles.note}>
                {d.type}
                {d.temps ? ` · ${formatChrono(d.temps)}` : ''}
                {d.km ? ` · ${fmt(d.km)} km` : ''}
              </Text>
              {d.ressenti && <Text style={styles.note}>Ressenti : {d.ressenti}</Text>}
              <Pressable onPress={() => router.push(`/hyrox/${d.semaine}/${d.jour}`)} style={styles.jourLien} hitSlop={6}>
                <Text style={[styles.jourLienTexte, { color: Themes.hyrox.accent }]}>Voir la séance ›</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      ) : (
        <Text style={[styles.note, { textAlign: 'center', marginBottom: Spacing.sm }]}>Touche un jour pour voir le détail.</Text>
      )}
      <View style={styles.jaugeLigne}>
        <Cote valeur={`${b.seancesFaites}/${b.seancesPrevues}`} label="Séances faites" />
        <Jauge valeur={semaineFaites / Math.max(1, Math.min(5, profil.joursParSemaine))}>
          <Ionicons name="stopwatch-outline" size={20} color={Themes.hyrox.accent} />
          <Text style={styles.jaugeValeur}>
            {semaineFaites}/{Math.min(5, Math.max(2, profil.joursParSemaine))}
          </Text>
          <Text style={styles.jaugeLabel}>{cal.courante ? 'Séances cette semaine' : 'Séances de la semaine'}</Text>
        </Jauge>
        <Cote valeur={`${fmt(b.km)} km`} label="Courus" droite />
      </View>
      <View style={styles.cartes}>
        <CarteStat icone="calendar-outline" titre="Assiduité" valeur={`${assiduite} %`} progression={assiduite / 100} />
        <CarteStat icone="time-outline" titre="Temps" valeur={formatDuree(b.minutes)} progression={assiduite / 100} />
        <CarteStat
          icone="flame-outline"
          titre="Calories"
          valeur={`${caloriesHx(b.minutes, profil.poids).toLocaleString('fr-FR')} kcal`}
          progression={assiduite / 100}
        />
      </View>
      <Surtitre>HYROX</Surtitre>
      <SousTitre>{programmeHx.titre}</SousTitre>
      <Card>
        <SousTitre>Test demi-HYROX</SousTitre>
        {b.tests.length === 0 ? (
          <Texte secondaire>Ton test de départ est la dernière séance de la semaine 1. Tu le refais à la fin pour comparer.</Texte>
        ) : (
          <>
            {b.tests.map((t) => (
              <View key={`${t.semaine}-${t.jour}`} style={styles.ligne}>
                <Text style={[styles.ligneNom, { flex: 1 }]}>Semaine {t.semaine}</Text>
                <Text style={styles.note}>{formatChrono(t.temps)}</Text>
              </View>
            ))}
            {gain != null && (
              <Text style={[styles.gain, { color: gain > 0 ? Colors.success : Colors.textSecondary, marginTop: Spacing.sm }]}>
                {gain > 0 ? `${formatChrono(gain)} plus rapide` : gain < 0 ? `${formatChrono(-gain)} plus lent` : 'Même temps'}
              </Text>
            )}
          </>
        )}
      </Card>
    </>
  );
}

// Gardé pour plus tard : le CrossFit est masqué de l'app depuis le 29/12/2026.
function BilanCrossfit() {
  const { programmeCF, logsCF, profil } = useApp();
  const cal = useCalendrier();
  if (!programmeCF) return null;
  const r = recordsCF(programmeCF, logsCF);
  const lundi = cal.lundi;
  const jours = [false, false, false, false, false, false, false];
  let wodsSemaine = 0;
  // WODs faits le jour touché dans le calendrier.
  const wodsDuJour: { semaine: number; jour: number; nom: string; texte: string; rx: boolean; ressenti?: string; charge?: string }[] = [];
  for (const semaine of programmeCF.semaines)
    for (const s of semaine.seances) {
      const log = logsCF[cleSeanceCF(semaine.numero, s.jour)];
      const j = log?.terminee ? jourDansSemaine(log.date, lundi) : null;
      if (j == null) continue;
      jours[j] = true;
      wodsSemaine++;
      if (j === cal.choisi)
        wodsDuJour.push({
          semaine: semaine.numero,
          jour: s.jour,
          nom: s.nom,
          texte: scoreTexte(s.wod, log!),
          rx: log!.rx,
          ressenti: log!.ressenti ? RESSENTI_LABELS[log!.ressenti] : undefined,
          charge: s.force && log!.chargeForce ? `${s.force.mouvement} : ${fmt(log!.chargeForce)} kg` : undefined,
        });
    }
  const nbBenchmarks = r.benchmarks.reduce((n, b) => n + b.essais.length, 0);
  const assiduite = Math.round((r.seancesFaites / Math.max(1, r.seancesPrevues)) * 100);
  return (
    <>
      <BandeJours lundi={lundi} actifs={jours} choisi={cal.choisi} onChoisir={cal.choisir} onSemaine={cal.changerSemaine} />
      {cal.jourChoisi ? (
        <Card>
          <Text style={styles.jourTitre}>{dateLongue(cal.jourChoisi)}</Text>
          {wodsDuJour.length === 0 && <Texte secondaire>Pas de WOD ce jour-là.</Texte>}
          {wodsDuJour.map((w) => (
            <View key={`${w.semaine}-${w.jour}`} style={styles.jourBloc}>
              <Text style={styles.ligneNom}>
                {w.nom} · S{w.semaine} séance {w.jour}
              </Text>
              <Text style={[styles.note, { color: Colors.text }]}>
                Score : {w.texte} {w.rx ? '(RX)' : '(Scaled)'}
              </Text>
              {w.charge && <Text style={styles.note}>Force · {w.charge}</Text>}
              {w.ressenti && <Text style={styles.note}>Ressenti : {w.ressenti}</Text>}
              <Pressable onPress={() => router.push(`/crossfit/${w.semaine}/${w.jour}`)} style={styles.jourLien} hitSlop={6}>
                <Text style={[styles.jourLienTexte, { color: Themes.crossfit.accent }]}>Voir le WOD ›</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      ) : (
        <Text style={[styles.note, { textAlign: 'center', marginBottom: Spacing.sm }]}>Touche un jour pour voir le détail.</Text>
      )}
      <View style={styles.jaugeLigne}>
        <Cote valeur={`${r.seancesFaites}/${r.seancesPrevues}`} label="WODs faits" />
        <Jauge valeur={wodsSemaine / Math.max(1, profil.joursParSemaine)}>
          <Ionicons name="flash-outline" size={20} color={Themes.crossfit.accent} />
          <Text style={styles.jaugeValeur}>
            {wodsSemaine}/{profil.joursParSemaine}
          </Text>
          <Text style={styles.jaugeLabel}>{cal.courante ? 'WODs cette semaine' : 'WODs de la semaine'}</Text>
        </Jauge>
        <Cote valeur={String(nbBenchmarks)} label="Benchmarks" droite />
      </View>
      <View style={styles.cartes}>
        <CarteStat icone="calendar-outline" titre="Assiduité" valeur={`${assiduite} %`} progression={assiduite / 100} />
        <CarteStat icone="time-outline" titre="Temps" valeur={formatDuree(r.minutes)} progression={assiduite / 100} />
        <CarteStat
          icone="flame-outline"
          titre="Calories"
          valeur={`${caloriesCF(r.minutes, profil.poids).toLocaleString('fr-FR')} kcal`}
          progression={assiduite / 100}
        />
      </View>
      <Surtitre>CrossFit</Surtitre>
      <SousTitre>{programmeCF.titre}</SousTitre>
      <Card>
        <SousTitre>Benchmarks</SousTitre>
        {r.benchmarks.length === 0 ? (
          <Texte secondaire>Ton test de départ est la séance 1 de la semaine 1. Tu le refais à la fin pour comparer.</Texte>
        ) : (
          r.benchmarks.map((b) => {
            const premier = b.essais[0];
            const dernier = b.essais[b.essais.length - 1];
            const progres = b.essais.length >= 2 && dernier.rx === premier.rx ? dernier.valeur - premier.valeur : null;
            return (
              <View key={b.nom} style={styles.ligne}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ligneNom}>{b.nom}</Text>
                  <Text style={styles.note}>
                    {b.essais.map((e) => `S${e.semaine} : ${e.texte}${e.rx ? ' RX' : ''}`).join('  ·  ')}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.gain,
                    { color: progres == null ? Colors.textSecondary : progres > 0 ? Colors.success : Colors.accent },
                  ]}>
                  {progres == null ? (b.essais.length >= 2 ? '—' : 'nouveau') : progres > 0 ? 'mieux' : progres < 0 ? 'moins bien' : 'égal'}
                </Text>
              </View>
            );
          })
        )}
      </Card>
      {r.force.length > 0 && (
        <Card>
          <SousTitre>Charges sur le bloc force</SousTitre>
          {r.force.map((f) => (
            <View key={f.mouvement} style={styles.ligne}>
              <Text style={[styles.ligneNom, { flex: 1 }]}>{f.mouvement}</Text>
              <Text style={styles.note}>
                {fmt(f.premier)} → {fmt(f.dernier)} kg · record {fmt(f.record)} kg
              </Text>
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

// Liste des records : les 5 meilleurs, puis tous sur demande.
function TesRecords({ records }: { records: RecordExercice[] }) {
  const [tout, setTout] = useState(false);
  const fr = (n: number) => n.toLocaleString('fr-FR');
  const affiches = tout ? records : records.slice(0, 5);
  return (
    <>
      <SousTitre>Tes records</SousTitre>
      <Text style={[styles.note, { marginBottom: Spacing.sm }]}>Touche un exercice pour voir sa courbe de progression.</Text>
      <Card style={{ paddingVertical: 4 }}>
        {affiches.map((r, k) => (
          <Pressable
            key={r.nom}
            onPress={() => router.push({ pathname: '/exercice/[nom]', params: { nom: r.nom } })}
            style={[styles.ligneRecordPerso, k > 0 && styles.separateur]}>
            <Ionicons name="trophy-outline" size={18} color={Themes.muscu.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.ligneNom}>{r.nom}</Text>
              <Text style={styles.note}>
                {fr(r.charge)} kg × {r.reps}
                {r.date ? ` · le ${new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}` : ''}
              </Text>
            </View>
            {/* Au poids du corps, la charge notée est le lest : pas de 1RM, on montre le lest record. */}
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.gain, { color: Themes.muscu.accent }]}>
                {ficheExercice(r.nom)?.poidsDuCorps ? `+${fr(r.charge)}` : fr(Math.round(r.unRM))} kg
              </Text>
              <Text style={styles.note}>{ficheExercice(r.nom)?.poidsDuCorps ? 'de lest' : '1RM estimé'}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
          </Pressable>
        ))}
      </Card>
      {records.length > 5 && (
        <Pressable onPress={() => setTout(!tout)} style={{ alignSelf: 'center', padding: Spacing.sm }}>
          <Text style={{ color: Themes.muscu.accent }}>{tout ? 'Voir moins' : `Voir les ${records.length} records`}</Text>
        </Pressable>
      )}
    </>
  );
}

function MiniStat({ valeur, label }: { valeur: string; label: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniValeur}>{valeur}</Text>
      <Text style={styles.miniLabel}>{label}</Text>
    </View>
  );
}

// Valeur discrète à gauche ou à droite de la jauge.
function Cote({ valeur, label, droite }: { valeur: string; label: string; droite?: boolean }) {
  return (
    <View style={{ width: 72, alignItems: droite ? 'flex-end' : 'flex-start' }}>
      <Text style={styles.coteValeur}>{valeur}</Text>
      <Text style={styles.coteLabel}>{label}</Text>
    </View>
  );
}

function Stat({ label, valeur }: { label: string; valeur: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValeur}>{valeur}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  jourTitre: { color: Colors.text, fontSize: 16, fontWeight: '700', textTransform: 'capitalize', marginBottom: Spacing.sm },
  jourBloc: { paddingTop: Spacing.sm, marginTop: Spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.08)', gap: 4 },
  jourStats: { flexDirection: 'row', gap: Spacing.sm, marginVertical: Spacing.sm },
  jourExo: { flexDirection: 'row', gap: Spacing.sm, paddingVertical: 2 },
  jourLien: { alignSelf: 'flex-start', paddingVertical: Spacing.sm },
  jourLienTexte: { fontWeight: '600', fontSize: 14 },
  miniStat: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.04)' },
  miniValeur: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  miniLabel: { color: Colors.textSecondary, fontSize: 10, marginTop: 2, textTransform: 'uppercase' },
  page: { padding: Spacing.md + 4, paddingBottom: Spacing.xl },
  onglets: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  onglet: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  ongletTexte: { color: Colors.textSecondary, fontSize: 13, fontWeight: '500' },
  jaugeLigne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  jaugeValeur: { color: Colors.text, fontSize: 36, fontWeight: '300', letterSpacing: -1, marginTop: 4 },
  jaugeLabel: { color: Colors.textSecondary, fontSize: 12 },
  coteValeur: { color: Colors.text, fontSize: 17 },
  coteLabel: { color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  cartes: { flexDirection: 'row', gap: 10, marginBottom: Spacing.lg },
  record: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  ligneRecordPerso: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  separateur: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  recordIcone: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Themes.muscu.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  stat: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  statValeur: { color: Colors.text, fontSize: 20, fontWeight: '600' },
  statLabel: { color: Colors.textSecondary, fontSize: 12, marginTop: 2, fontWeight: '600' },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  ligneNom: { color: Colors.text, fontWeight: '500', fontSize: 15 },
  gain: { minWidth: 64, textAlign: 'right', fontWeight: '600' },
  note: { color: Colors.textSecondary, fontSize: 12, lineHeight: 17 },
});
