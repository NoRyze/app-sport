// Écran Programme : le programme en cours, semaine par semaine.
import { RappelSauvegarde } from '@/components/rappel-sauvegarde';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import { CorpsMuscles } from '@/components/corps-muscles';
import { Bouton, Card, Halo, SousTitre, Surtitre, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { iaConfiguree } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { cleSeance } from '@/lib/types';

export default function ProgrammeScreen() {
  const { pret, profil, programme, logs, generer, enGeneration, erreurIa } = useApp();
  // Semaine affichée : par défaut celle de la prochaine séance à faire.
  const [semaineChoisie, setSemaine] = useState<number | null>(null);

  if (!pret) {
    return <ActivityIndicator style={{ flex: 1 }} color={Colors.accent} />;
  }

  if (!programme) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Halo />
        <Titre>{profil.prenom ? `Salut ${profil.prenom}` : 'Bienvenue'}</Titre>
        <Texte secondaire>
          Remplis ton profil puis génère un programme de musculation complet sur plusieurs semaines.
        </Texte>
        <View style={{ height: Spacing.lg }} />
        <Bouton titre="Générer mon programme" onPress={generer} chargement={enGeneration} />
        <Bouton titre="Créer mon programme moi-même" variante="contour" onPress={() => router.push('/programme/editer')} />
        <Bouton titre="Compléter mon profil" variante="contour" onPress={() => router.navigate('/profil')} />
      </ScrollView>
    );
  }

  // Prochaine séance : la première du programme qui n'est pas terminée.
  const prochaine = (() => {
    for (const sem of programme.semaines)
      for (const seance of sem.sessions)
        if (!logs[cleSeance(sem.numero, seance.jour)]?.terminee) return { semaine: sem.numero, seance };
    return null;
  })();
  const semaine = semaineChoisie ?? prochaine?.semaine ?? 1;
  const semaineCourante = programme.semaines.find((s) => s.numero === semaine) ?? programme.semaines[0];
  const prochaineEnCours = prochaine && logs[cleSeance(prochaine.semaine, prochaine.seance.jour)]?.debut;
  const nbSeries = prochaine ? prochaine.seance.exercices.reduce((n, e) => n + e.series, 0) : 0;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Halo />
      <Surtitre>
        Muscu ·{' '}
        {programme.source === 'ia'
          ? 'Généré par l’IA'
          : programme.source === 'perso'
            ? 'Programme personnalisé'
            : iaConfiguree
              ? 'Généré hors ligne (IA indisponible)'
              : 'Généré hors ligne'}
      </Surtitre>
      <Titre>{programme.titre}</Titre>
      <Texte secondaire>{programme.description}</Texte>
      {erreurIa && <Text style={styles.erreur}>{erreurIa}</Text>}
      <RappelSauvegarde />

      {prochaine ? (
        <Card style={{ marginTop: Spacing.lg }}>
          <View style={styles.heroHaut}>
            <View style={{ flex: 1 }}>
              <Text style={styles.petitLabel}>{prochaineEnCours ? 'EN COURS' : 'PROCHAINE SÉANCE'}</Text>
              <Text style={styles.heroNom}>{prochaine.seance.nom}</Text>
              <Texte secondaire>
                Semaine {prochaine.semaine} · Séance {prochaine.seance.jour} · {prochaine.seance.focus}
              </Texte>
            </View>
            <CorpsMuscles exercices={prochaine.seance.exercices} hauteur={118} femme={profil.sexe === 'femme'} />
          </View>
          <View style={styles.heroStats}>
            <HeroStat valeur={String(prochaine.seance.exercices.length)} label="exercices" />
            <HeroStat valeur={String(nbSeries)} label="séries" />
            <HeroStat valeur={`${profil.dureeSeance} min`} label="durée" />
          </View>
          <Bouton
            titre={prochaineEnCours ? 'Reprendre' : 'Commencer'}
            onPress={() => router.push(`/seance/${prochaine.semaine}/${prochaine.seance.jour}`)}
          />
        </Card>
      ) : (
        <Card style={{ marginTop: Spacing.lg }}>
          <Text style={styles.petitLabel}>PROGRAMME TERMINÉ</Text>
          <Texte>Bravo, tu as fait toutes les séances. Ton bilan final t’attend dans l’onglet Bilan.</Texte>
        </Card>
      )}

      {/* Progression des semaines, puis sélecteur de semaine */}
      <View style={styles.semaineEntete}>
        <SousTitre>
          Semaine {semaineCourante.numero} · {semaineCourante.theme}
        </SousTitre>
        <Text style={styles.semaineSur}>sur {programme.semaines.length}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.semaines}>
        {programme.semaines.map((s) => {
          const actif = s.numero === semaineCourante.numero;
          const finie = s.sessions.every((se) => logs[cleSeance(s.numero, se.jour)]?.terminee);
          return (
            <Pressable
              key={s.numero}
              onPress={() => setSemaine(s.numero)}
              style={[styles.semaine, finie && styles.semaineFinie, actif && styles.semaineActive]}>
              <Text style={[styles.semaineNum, (actif || finie) && { color: actif ? '#141210' : Colors.accent }]}>
                S{s.numero}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ marginBottom: Spacing.md }}>
        {semaineCourante.sessions.map((seance) => {
          const log = logs[cleSeance(semaineCourante.numero, seance.jour)];
          return (
            <Link key={seance.jour} href={`/seance/${semaineCourante.numero}/${seance.jour}`} asChild>
              <Pressable style={styles.ligne}>
                <View style={[styles.rond, log?.terminee && styles.rondFait]}>
                  {log?.terminee ? (
                    <Ionicons name="checkmark" size={18} color="#141210" />
                  ) : (
                    <Text style={styles.rondTexte}>{seance.jour}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.seanceNom}>{seance.nom}</Text>
                  <Text style={styles.meta}>
                    {log?.terminee ? 'Terminée' : log?.debut ? 'En cours' : `${seance.exercices.length} exercices`} ·{' '}
                    {seance.focus}
                  </Text>
                </View>
                <CorpsMuscles exercices={seance.exercices} hauteur={60} femme={profil.sexe === 'femme'} />
                <Ionicons name="chevron-forward" size={16} color="#5E6168" />
              </Pressable>
            </Link>
          );
        })}
      </View>

      <Bouton
        titre="Modifier le programme"
        onPress={() => router.push({ pathname: '/programme/editer', params: { mode: 'modifier' } })}
      />
      <Bouton titre="Créer mon propre programme" variante="contour" onPress={() => router.push('/programme/editer')} />
      <Bouton titre="Régénérer automatiquement" variante="contour" onPress={generer} chargement={enGeneration} />
    </ScrollView>
  );
}

function HeroStat({ valeur, label }: { valeur: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.heroValeur}>{valeur}</Text>
      <Text style={styles.heroLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: Spacing.md + 4, paddingBottom: Spacing.xl },
  erreur: { color: Colors.accent, fontSize: 12, marginTop: Spacing.xs },
  petitLabel: { color: Colors.textSecondary, fontSize: 11, letterSpacing: 1.5, marginBottom: Spacing.sm },
  heroHaut: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  heroNom: { color: Colors.text, fontSize: 24, fontWeight: '500', letterSpacing: -0.3, marginBottom: 4 },
  heroStats: { flexDirection: 'row', gap: Spacing.sm, marginVertical: Spacing.md },
  heroValeur: { color: Colors.text, fontSize: 20, fontWeight: '400' },
  heroLabel: { color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  semaineEntete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: Spacing.sm },
  semaineSur: { color: Colors.textSecondary, fontSize: 13 },
  semaines: { gap: Spacing.sm, paddingBottom: Spacing.md },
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
  semaineFinie: { backgroundColor: Colors.accentSoft, borderColor: Colors.accent + '66' },
  semaineActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  semaineNum: { color: Colors.textSecondary, fontWeight: '500', fontSize: 13 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  rond: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rondFait: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  rondTexte: { color: Colors.textSecondary, fontSize: 13 },
  seanceNom: { color: Colors.text, fontSize: 16, fontWeight: '500' },
  meta: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
});
