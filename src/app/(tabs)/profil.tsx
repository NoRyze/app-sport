// Écran Profil : les informations utilisées pour construire le programme.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TextInput, Text, View } from 'react-native';

import { Bouton, Card, Choix, Compteur, SousTitre, Halo, Texte, Titre } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import {
  choisirFichierWeb,
  decrire,
  derniereSauvegarde,
  estVide,
  exporter,
  lireSauvegarde,
  restaurer,
  resumeActuel,
  resumer,
} from '@/lib/sauvegarde';
import { useApp } from '@/lib/store';
import { MATERIEL_LABELS, NIVEAU_LABELS, OBJECTIF_LABELS, PREFERENCE_LABELS, type Profile } from '@/lib/types';

export default function ProfilScreen() {
  const { profil, majProfil, generer, enGeneration } = useApp();

  // Met à jour un seul champ du profil (et le sauvegarde).
  function maj<K extends keyof Profile>(cle: K, valeur: Profile[K]) {
    majProfil({ ...profil, [cle]: valeur });
  }

  async function genererEtVoir() {
    await generer();
    router.navigate('/');
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Halo />
      <Titre>Profil</Titre>
      <Card>
        <SousTitre>Toi</SousTitre>
        <View style={styles.champ}>
          <Text style={styles.label}>Prénom</Text>
          <TextInput
            value={profil.prenom}
            onChangeText={(v) => maj('prenom', v)}
            placeholder="Ton prénom"
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
          />
        </View>
        <Choix label="Sexe" valeur={profil.sexe} options={{ homme: 'Homme', femme: 'Femme' }} onChange={(v) => maj('sexe', v)} />
        <Compteur label="Âge" valeur={profil.age} min={14} max={80} unite="ans" onChange={(v) => maj('age', v)} />
        <Compteur label="Poids" valeur={profil.poids} min={35} max={200} unite="kg" onChange={(v) => maj('poids', v)} />
        <Compteur label="Taille" valeur={profil.taille} min={130} max={220} unite="cm" onChange={(v) => maj('taille', v)} />
      </Card>

      <Card>
        <SousTitre>Entraînement</SousTitre>
        <Choix label="Niveau" valeur={profil.niveau} options={NIVEAU_LABELS} onChange={(v) => maj('niveau', v)} />
        <Choix label="Objectif" valeur={profil.objectif} options={OBJECTIF_LABELS} onChange={(v) => maj('objectif', v)} />
        <Choix label="Matériel" valeur={profil.materiel} options={MATERIEL_LABELS} onChange={(v) => maj('materiel', v)} />
        {profil.materiel === 'salle' && (
          <Choix
            label="Type d'exercices"
            valeur={profil.preference ?? 'mixte'}
            options={PREFERENCE_LABELS}
            onChange={(v) => maj('preference', v)}
          />
        )}
        <Compteur label="Séances / semaine" valeur={profil.joursParSemaine} min={2} max={6} onChange={(v) => maj('joursParSemaine', v)} />
        <Compteur label="Durée séance" valeur={profil.dureeSeance} min={30} max={120} pas={15} unite="min" onChange={(v) => maj('dureeSeance', v)} />
        <Compteur label="Durée programme" valeur={profil.semaines} min={4} max={16} unite="sem." onChange={(v) => maj('semaines', v)} />
        <View style={styles.champ}>
          <Text style={styles.label}>Blessures ou préférences</Text>
          <TextInput
            value={profil.notes}
            onChangeText={(v) => maj('notes', v)}
            placeholder="Ex : genou fragile, pas de soulevé de terre..."
            placeholderTextColor={Colors.textSecondary}
            style={[styles.input, { minHeight: 70 }]}
            multiline
          />
        </View>
      </Card>

      <Bouton titre="Générer mon programme" onPress={genererEtVoir} chargement={enGeneration} />

      <SauvegardeCard />
    </ScrollView>
  );
}

// Message simple (Alert n'affiche rien d'utile sur le web).
function informer(titre: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${titre}\n\n${message}`);
  else Alert.alert(titre, message);
}

function confirmer(titre: string, message: string, bouton: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${titre}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(titre, message, [
      { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
      { text: bouton, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// Exporter toutes les données dans un fichier, et les remettre depuis ce fichier.
function SauvegardeCard() {
  const { recharger } = useApp();
  const [derniere, setDerniere] = useState<string | null>(null);
  const [enCours, setEnCours] = useState<'export' | 'import' | null>(null);

  useFocusEffect(
    useCallback(() => {
      derniereSauvegarde().then(setDerniere);
    }, []),
  );

  async function lancerExport() {
    setEnCours('export');
    try {
      if (await exporter()) {
        setDerniere(await derniereSauvegarde());
        informer(
          'Sauvegarde créée',
          "Vérifie que le fichier est bien enregistré hors de l'app (Fichiers, iCloud Drive, mail…). Pour le contrôler : « Importer une sauvegarde », choisis le fichier, lis le résumé puis touche Annuler.",
        );
      }
    } catch (e) {
      informer('Sauvegarde impossible', (e as Error).message);
    } finally {
      setEnCours(null);
    }
  }

  async function lancerImport() {
    if (Platform.OS !== 'web') {
      informer('Import', "L'import se fait depuis la web app installée sur l'écran d'accueil.");
      return;
    }
    const texte = await choisirFichierWeb();
    if (!texte) return;
    setEnCours('import');
    try {
      const sauvegarde = lireSauvegarde(texte);
      const fichier = resumer(sauvegarde.donnees);
      const actuel = await resumeActuel();
      let message = `Fichier du ${dateFr(sauvegarde.creeLe)} :\n${decrire(fichier)}`;
      if (!estVide(actuel)) {
        message +=
          `\n\nAttention, ce téléphone a déjà des données :\n${decrire(actuel)}` +
          '\n\nElles seront remplacées par celles du fichier.';
      }
      if (!(await confirmer('Restaurer cette sauvegarde ?', message, 'Restaurer'))) return;
      await restaurer(sauvegarde);
      await recharger();
      informer('Données restaurées', decrire(fichier));
    } catch (e) {
      informer('Import impossible', (e as Error).message);
    } finally {
      setEnCours(null);
    }
  }

  return (
    <Card style={{ marginTop: Spacing.lg }}>
      <SousTitre>Sauvegarde</SousTitre>
      <Texte secondaire>
        Tes données sont gardées uniquement sur ce téléphone. Exporte-les dans un fichier pour les retrouver après une
        réinstallation ou sur un autre téléphone.
      </Texte>
      <Text style={styles.derniere}>
        {derniere ? `Dernière sauvegarde : ${dateFr(derniere)}` : 'Aucune sauvegarde faite sur ce téléphone'}
      </Text>
      <View style={{ gap: Spacing.sm }}>
        <Bouton titre="Exporter mes données" onPress={lancerExport} chargement={enCours === 'export'} />
        <Bouton titre="Importer une sauvegarde" variante="contour" onPress={lancerImport} chargement={enCours === 'import'} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  page: { padding: Spacing.md, paddingBottom: Spacing.xl },
  champ: { marginBottom: Spacing.md },
  derniere: { color: Colors.textSecondary, fontSize: 13, marginVertical: Spacing.md },
  label: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: Spacing.sm, textTransform: 'uppercase' },
  input: {
    backgroundColor: Colors.cardActive,
    color: Colors.text,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 16,
  },
});
