// Onglet Bilan : où tu en es sur le programme (régularité, charges, corps).
// Il devient le "bilan final" quand la dernière semaine est faite.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Barres } from '@/components/barres';
import { BandeJours, CarteStat, Jauge } from '@/components/jauge';
import { Card, Categorie, Halo, SousTitre, Surtitre, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing, Themes } from '@/constants/theme';
import { caloriesCF, cleSeanceCF, recordsCF } from '@/lib/crossfit';
import { calculerBilan, debutSemaine, formatDuree, formatTonnage, jourDansSemaine, semaineMuscu } from '@/lib/stats';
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

type Vue = 'muscu' | 'crossfit';

export default function BilanScreen() {
  const { programme, programmeCF } = useApp();
  const [choix, setChoix] = useState<Vue>('muscu');
  const vue: Vue = !programme ? 'crossfit' : !programmeCF ? 'muscu' : choix;

  if (!programme && !programmeCF) {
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
        {programme && programmeCF && (
          <View style={styles.onglets}>
            {(['muscu', 'crossfit'] as Vue[]).map((v) => {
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
        {vue === 'muscu' ? <BilanMuscu /> : <BilanCrossfit />}
      </ScrollView>
    </Categorie>
  );
}

function BilanMuscu() {
  const { programme, logs, mesures, profil } = useApp();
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

  const sem = semaineMuscu(programme, logs, profil.poids);
  const meilleureSemaine = Math.max(1, ...bilan.tonnageParSemaine.map((s) => s.tonnage));
  const records = comparables.filter((p) => pct(p.debut, p.fin) > 0).slice(0, 2);

  return (
    <>
      <BandeJours lundi={sem.lundi} actifs={sem.jours} />
      <View style={styles.jaugeLigne}>
        <Cote valeur={`${sem.seances}/${profil.joursParSemaine}`} label="Séances" />
        <Jauge valeur={sem.seances / Math.max(1, profil.joursParSemaine)}>
          <Ionicons name="barbell-outline" size={20} color={Themes.muscu.accent} />
          <Text style={styles.jaugeValeur}>{formatTonnage(sem.tonnage)}</Text>
          <Text style={styles.jaugeLabel}>Tonnage cette semaine</Text>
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
            <Card key={p.nom} style={styles.record}>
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
function BilanCrossfit() {
  const { programmeCF, logsCF, profil } = useApp();
  if (!programmeCF) return null;
  const r = recordsCF(programmeCF, logsCF);
  const lundi = debutSemaine();
  const jours = [false, false, false, false, false, false, false];
  let wodsSemaine = 0;
  for (const semaine of programmeCF.semaines)
    for (const s of semaine.seances) {
      const log = logsCF[cleSeanceCF(semaine.numero, s.jour)];
      const j = log?.terminee ? jourDansSemaine(log.date, lundi) : null;
      if (j == null) continue;
      jours[j] = true;
      wodsSemaine++;
    }
  const nbBenchmarks = r.benchmarks.reduce((n, b) => n + b.essais.length, 0);
  const assiduite = Math.round((r.seancesFaites / Math.max(1, r.seancesPrevues)) * 100);
  return (
    <>
      <BandeJours lundi={lundi} actifs={jours} />
      <View style={styles.jaugeLigne}>
        <Cote valeur={`${r.seancesFaites}/${r.seancesPrevues}`} label="WODs faits" />
        <Jauge valeur={wodsSemaine / Math.max(1, profil.joursParSemaine)}>
          <Ionicons name="flash-outline" size={20} color={Themes.crossfit.accent} />
          <Text style={styles.jaugeValeur}>
            {wodsSemaine}/{profil.joursParSemaine}
          </Text>
          <Text style={styles.jaugeLabel}>WODs cette semaine</Text>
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
