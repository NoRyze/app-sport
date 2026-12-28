// Séance HYROX : échauffement, blocs à cocher, chrono, puis temps et ressenti.
import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Bouton, Card, Categorie, Choix, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing, Themes } from '@/constants/theme';
import { RESSENTI_LABELS, type Ressenti } from '@/lib/crossfit';
import { TYPE_HX_EXPLICATIONS, TYPE_HX_LABELS, bilanHx, cleSeanceHx, formatChrono, lireChrono, type SeanceHxLog } from '@/lib/hyrox';
import { useApp } from '@/lib/store';

const HX = Themes.hyrox;

const lireNombre = (texte: string) => {
  const n = Number(texte.replace(',', '.'));
  return texte.trim() === '' || Number.isNaN(n) ? null : n;
};

// Chrono simple : départ / pause / remise à zéro. Le temps est calculé avec l'heure,
// donc il reste juste même si l'écran se met en veille.
function Chrono({ onTemps }: { onTemps: (secondes: number) => void }) {
  const [depart, setDepart] = useState<number | null>(null);
  const [cumul, setCumul] = useState(0);
  const [, setTick] = useState(0);
  useEffect(() => {
    if (depart == null) return;
    const id = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, [depart]);
  const ecoule = cumul + (depart != null ? (Date.now() - depart) / 1000 : 0);
  return (
    <Card>
      <Text style={styles.etape}>Chrono</Text>
      <Text style={styles.chrono}>{formatChrono(ecoule)}</Text>
      <View style={styles.boutonsChrono}>
        <Pressable
          onPress={() => {
            if (depart == null) setDepart(Date.now());
            else {
              setCumul(ecoule);
              setDepart(null);
            }
          }}
          style={[styles.boutonChrono, { backgroundColor: HX.bouton }]}>
          <Ionicons name={depart == null ? 'play' : 'pause'} size={18} color={HX.boutonTexte} />
          <Text style={[styles.boutonChronoTexte, { color: HX.boutonTexte }]}>{depart == null ? (ecoule ? 'Reprendre' : 'Démarrer') : 'Pause'}</Text>
        </Pressable>
        {ecoule > 0 && depart == null && (
          <>
            <Pressable onPress={() => onTemps(Math.round(ecoule))} style={styles.boutonChrono}>
              <Ionicons name="checkmark" size={18} color={Colors.text} />
              <Text style={styles.boutonChronoTexte}>Garder ce temps</Text>
            </Pressable>
            <Pressable onPress={() => setCumul(0)} style={styles.boutonChrono} accessibilityLabel="Remettre à zéro">
              <Ionicons name="refresh" size={18} color={Colors.textSecondary} />
            </Pressable>
          </>
        )}
      </View>
    </Card>
  );
}

function SeanceHxContenu() {
  const params = useLocalSearchParams<{ semaine: string; jour: string }>();
  const semaine = Number(params.semaine);
  const jour = Number(params.jour);
  const cle = cleSeanceHx(semaine, jour);
  const { programmeHx, logsHx, majLogHx } = useApp();
  const semaineHx = programmeHx?.semaines.find((s) => s.numero === semaine);
  const seance = semaineHx?.seances.find((s) => s.jour === jour);
  const log: SeanceHxLog = logsHx[cle] ?? { terminee: false, faits: [] };
  const [temps, setTemps] = useState(log.temps ? formatChrono(log.temps) : '');
  const [km, setKm] = useState(log.km?.toString() ?? '');
  const [ressenti, setRessenti] = useState<Ressenti>(log.ressenti ?? 'ok');
  const [notes, setNotes] = useState(log.notes ?? '');

  if (!programmeHx || !semaineHx || !seance) {
    return (
      <View style={styles.page}>
        <Texte secondaire>Séance introuvable.</Texte>
      </View>
    );
  }

  // Test précédent, pour comparer.
  const testsAvant = seance.type === 'test' ? bilanHx(programmeHx, logsHx).tests.filter((t) => t.semaine !== semaine) : [];

  const basculer = (i: number) =>
    majLogHx(cle, (l) => ({
      ...l,
      date: l.date ?? new Date().toISOString(),
      faits: l.faits.includes(i) ? l.faits.filter((k) => k !== i) : [...l.faits, i],
    }));

  function enregistrer() {
    majLogHx(cle, (l) => ({
      ...l,
      terminee: true,
      date: l.date ?? new Date().toISOString(),
      temps: lireChrono(temps),
      km: lireNombre(km),
      ressenti,
      notes: notes.trim() || undefined,
    }));
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: `Semaine ${semaine} · Séance ${jour}` }} />
      <Text style={styles.theme}>
        {semaineHx.theme} · {TYPE_HX_LABELS[seance.type]}
      </Text>
      <Titre>{seance.nom}</Titre>
      <Texte secondaire>{TYPE_HX_EXPLICATIONS[seance.type]}</Texte>
      {log.terminee && (
        <Text style={styles.fait}>✅ Séance enregistrée{log.temps ? ` en ${formatChrono(log.temps)}` : ''}</Text>
      )}

      <Card>
        <Text style={styles.etape}>1 · Échauffement</Text>
        {seance.echauffement.map((e) => (
          <Text key={e} style={styles.puce}>
            • {e}
          </Text>
        ))}
      </Card>

      <Card>
        <Text style={styles.etape}>2 · La séance</Text>
        <Text style={styles.objectif}>{seance.objectif}</Text>
        {seance.blocs.map((b, i) => {
          const fait = log.faits.includes(i);
          return (
            <Pressable key={i} onPress={() => basculer(i)} style={styles.bloc} accessibilityLabel={`${fait ? 'Décocher' : 'Cocher'} : ${b.titre}`}>
              <View style={[styles.case, fait && { backgroundColor: HX.accent, borderColor: HX.accent }]}>
                {fait && <Ionicons name="checkmark" size={16} color={HX.boutonTexte} />}
              </View>
              <Ionicons
                name={b.type === 'course' ? 'walk-outline' : b.type === 'station' ? 'barbell-outline' : b.type === 'renfo' ? 'body-outline' : 'leaf-outline'}
                size={18}
                color={HX.accent}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.blocTitre, fait && { color: Colors.textSecondary }]}>{b.titre}</Text>
                {b.detail && <Text style={styles.detail}>{b.detail}</Text>}
              </View>
            </Pressable>
          );
        })}
      </Card>

      <Chrono onTemps={(s) => setTemps(formatChrono(s))} />

      <Card>
        <Text style={styles.etape}>3 · Ton résultat</Text>
        {testsAvant.length > 0 && (
          <Text style={styles.objectif}>Test précédent : {testsAvant.map((t) => `S${t.semaine} en ${formatChrono(t.temps)}`).join(', ')}</Text>
        )}
        <View style={styles.ligneChamp}>
          <View style={{ flex: 1 }}>
            <TextInput
              value={temps}
              onChangeText={setTemps}
              placeholder="mm:ss"
              placeholderTextColor={Colors.textSecondary}
              style={styles.champ}
              keyboardType="numbers-and-punctuation"
            />
            <Text style={styles.champLabel}>Temps total</Text>
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              value={km}
              onChangeText={setKm}
              placeholder="0"
              placeholderTextColor={Colors.textSecondary}
              style={styles.champ}
              keyboardType="decimal-pad"
            />
            <Text style={styles.champLabel}>km courus</Text>
          </View>
        </View>
        <Choix label="Ressenti" valeur={ressenti} options={RESSENTI_LABELS} onChange={setRessenti} />
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes (allure, stations difficiles…)"
          placeholderTextColor={Colors.textSecondary}
          style={[styles.champ, styles.notes]}
          multiline
        />
        <Bouton titre={log.terminee ? 'Mettre à jour la séance' : 'Terminer la séance'} onPress={enregistrer} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: Spacing.md, paddingBottom: Spacing.xl },
  theme: { color: HX.accent, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  fait: { color: Colors.success, fontWeight: '500', marginVertical: Spacing.sm },
  etape: { color: HX.accent, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', marginBottom: Spacing.sm },
  puce: { color: Colors.text, fontSize: 15, lineHeight: 23 },
  objectif: { color: Colors.textSecondary, fontSize: 13, lineHeight: 18, marginBottom: Spacing.sm },
  bloc: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderColor: Colors.border },
  case: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  blocTitre: { color: Colors.text, fontSize: 15, fontWeight: '500' },
  detail: { color: Colors.textSecondary, fontSize: 12, marginTop: 2, lineHeight: 17 },
  chrono: { color: Colors.text, fontSize: 48, fontWeight: '300', textAlign: 'center', fontVariant: ['tabular-nums'], marginVertical: Spacing.sm },
  boutonsChrono: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  boutonChrono: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22, backgroundColor: Colors.cardActive },
  boutonChronoTexte: { color: Colors.text, fontWeight: '600' },
  ligneChamp: { flexDirection: 'row', gap: Spacing.sm, marginVertical: Spacing.sm },
  champ: {
    backgroundColor: Colors.cardActive,
    color: Colors.text,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
  },
  champLabel: { color: Colors.textSecondary, fontSize: 11, fontWeight: '500', textAlign: 'center', marginTop: 4, textTransform: 'uppercase' },
  notes: { textAlign: 'left', fontSize: 15, fontWeight: '500', minHeight: 70, textAlignVertical: 'top', marginBottom: Spacing.sm },
});

export default function SeanceHxScreen() {
  return (
    <Categorie theme="hyrox">
      <SeanceHxContenu />
    </Categorie>
  );
}
