// Onglet HYROX : le format de la course, les 8 stations, puis le programme semaine par semaine.
import { RappelSauvegarde } from '@/components/rappel-sauvegarde';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Bouton, Card, Categorie, Halo, SousTitre, Texte, Titre } from '@/components/ui';
import { Colors, Spacing, Themes } from '@/constants/theme';
import {
  STATIONS,
  TYPE_HX_EXPLICATIONS,
  TYPE_HX_LABELS,
  bilanHx,
  chargeStation,
  cleSeanceHx,
  formatChrono,
  type TypeSeanceHx,
} from '@/lib/hyrox';
import { useApp } from '@/lib/store';

const HX = Themes.hyrox;

function Stations() {
  const { profil } = useApp();
  const [ouvert, setOuvert] = useState(false);
  return (
    <Card>
      <Pressable onPress={() => setOuvert(!ouvert)} style={styles.titreLigne}>
        <SousTitre>La course HYROX</SousTitre>
        <Text style={styles.lien}>{ouvert ? 'Masquer' : 'Voir les 8 stations'}</Text>
      </Pressable>
      <Texte secondaire>8 fois : 1 km de course, puis une station. Les stations sont toujours dans cet ordre.</Texte>
      {ouvert &&
        STATIONS.map((s, i) => {
          const charge = chargeStation(s, profil.sexe);
          return (
            <View key={s.nom} style={styles.station}>
              <Text style={styles.stationNum}>{i + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.stationNom}>
                  {s.nom} · {s.course}
                </Text>
                {charge && <Text style={styles.note}>Charge {profil.sexe === 'femme' ? 'femme' : 'homme'} (Open) : {charge}</Text>}
                <Text style={styles.note}>Sans machine : {s.maison}</Text>
              </View>
            </View>
          );
        })}
      {ouvert && <Text style={styles.note}>Charges de la catégorie Open, à vérifier sur le site officiel avant une course.</Text>}
    </Card>
  );
}

function HyroxScreenContenu() {
  const { pret, profil, programmeHx, logsHx, genererHx } = useApp();
  const [semaine, setSemaine] = useState(1);
  const [enCours, setEnCours] = useState(false);

  async function generer() {
    setEnCours(true);
    try {
      await genererHx();
      setSemaine(1);
    } finally {
      setEnCours(false);
    }
  }

  if (!pret) return <ActivityIndicator style={{ flex: 1 }} color={HX.accent} />;

  if (!programmeHx) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Halo />
        <Titre>HYROX</Titre>
        <Texte secondaire>
          Un programme sur {profil.semaines} semaines pour préparer une course HYROX : endurance, fractionné, stations et
          enchaînements course + station. Sans salle, chaque station a une version maison.
        </Texte>
        <View style={{ height: Spacing.md }} />
        <Stations />
        <Card>
          <SousTitre>Les types de séance</SousTitre>
          {(Object.keys(TYPE_HX_LABELS) as TypeSeanceHx[]).map((t) => (
            <View key={t} style={{ marginBottom: Spacing.sm }}>
              <Text style={styles.format}>{TYPE_HX_LABELS[t]}</Text>
              <Texte secondaire>{TYPE_HX_EXPLICATIONS[t]}</Texte>
            </View>
          ))}
        </Card>
        <Bouton titre="Générer mon programme HYROX" onPress={generer} chargement={enCours} />
        <Bouton titre="Ajuster mon profil (matériel, niveau…)" variante="contour" onPress={() => router.navigate('/profil')} />
      </ScrollView>
    );
  }

  const semaineCourante = programmeHx.semaines.find((s) => s.numero === semaine) ?? programmeHx.semaines[0];
  const b = bilanHx(programmeHx, logsHx);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Halo />
      <Titre>{programmeHx.titre}</Titre>
      <Texte secondaire>{programmeHx.description}</Texte>
      <RappelSauvegarde />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.semaines}>
        {programmeHx.semaines.map((s) => {
          const actif = s.numero === semaineCourante.numero;
          return (
            <Pressable key={s.numero} onPress={() => setSemaine(s.numero)} style={[styles.semaine, actif && styles.semaineActive]}>
              <Text style={[styles.semaineNum, actif && { color: HX.boutonTexte }]}>S{s.numero}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SousTitre>
        Semaine {semaineCourante.numero} · {semaineCourante.theme}
      </SousTitre>

      {semaineCourante.seances.map((seance) => {
        const log = logsHx[cleSeanceHx(semaineCourante.numero, seance.jour)];
        return (
          <Link key={seance.jour} href={`/hyrox/${semaineCourante.numero}/${seance.jour}`} asChild>
            <Pressable>
              <Card>
                <Text style={styles.jour}>
                  Séance {seance.jour} · {TYPE_HX_LABELS[seance.type]}
                </Text>
                <Text style={styles.seanceNom}>
                  {seance.type === 'test' ? '🏁 ' : ''}
                  {seance.nom}
                </Text>
                <Texte secondaire>{seance.objectif}</Texte>
                <Text style={styles.meta}>
                  {log?.terminee ? `✅ Faite${log.temps ? ` en ${formatChrono(log.temps)}` : ''}` : `Environ ${seance.duree} min`}
                  {'  ›'}
                </Text>
              </Card>
            </Pressable>
          </Link>
        );
      })}

      <Card>
        <SousTitre>Mes tests</SousTitre>
        {b.tests.length === 0 ? (
          <Texte secondaire>Ton test de départ (demi-HYROX chronométré) est la dernière séance de la semaine 1.</Texte>
        ) : (
          b.tests.map((t) => (
            <View key={`${t.semaine}-${t.jour}`} style={styles.ligne}>
              <Text style={[styles.ligneNom, { flex: 1 }]}>🏁 Semaine {t.semaine}</Text>
              <Text style={styles.ligneValeur}>{formatChrono(t.temps)}</Text>
            </View>
          ))
        )}
      </Card>

      <Stations />
      <Bouton titre="Générer un nouveau programme" variante="contour" onPress={generer} chargement={enCours} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: Spacing.md, paddingBottom: Spacing.xl },
  titreLigne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lien: { color: HX.accent, fontSize: 13, fontWeight: '600' },
  format: { color: HX.accent, fontWeight: '600', fontSize: 14 },
  note: { color: Colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 17 },
  station: { flexDirection: 'row', gap: Spacing.sm, paddingVertical: Spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderColor: Colors.border },
  stationNum: { color: HX.accent, fontWeight: '700', width: 18 },
  stationNom: { color: Colors.text, fontWeight: '600', fontSize: 15 },
  semaines: { gap: Spacing.sm, paddingVertical: Spacing.md },
  semaine: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  semaineActive: { backgroundColor: HX.bouton, borderColor: HX.bouton },
  semaineNum: { color: Colors.textSecondary, fontWeight: '500', fontSize: 13 },
  jour: { color: HX.accent, fontSize: 12, fontWeight: '500', textTransform: 'uppercase' },
  seanceNom: { color: Colors.text, fontSize: 18, fontWeight: '500', marginVertical: 2 },
  meta: { color: Colors.textSecondary, fontSize: 13, marginTop: Spacing.sm },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  ligneNom: { color: Colors.text, fontWeight: '500', fontSize: 15 },
  ligneValeur: { color: HX.accent, fontWeight: '700' },
});

export default function HyroxScreen() {
  return (
    <Categorie theme="hyrox">
      <HyroxScreenContenu />
    </Categorie>
  );
}
