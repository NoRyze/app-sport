// Petit bandeau qui rappelle d'exporter ses données une fois par semaine.
// Les données ne sont que dans le téléphone : sans fichier de sauvegarde,
// elles seraient perdues si l'app était supprimée.
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { derniereSauvegarde, estVide, exporter, resumeActuel } from '@/lib/sauvegarde';

const JOUR = 864e5;
const TOUS_LES = 7 * JOUR; // rappel si la dernière sauvegarde a plus de 7 jours
const PLUS_TARD = 2 * JOUR; // « Plus tard » : on ne redemande pas avant 2 jours
// Clé interne (préfixe sauvegarde:), jamais exportée ni restaurée.
const CLE_REPORT = 'sauvegarde:rappel-reporte';

export function RappelSauvegarde() {
  const t = useTheme();
  const [visible, setVisible] = useState(false);
  const [jours, setJours] = useState<number | null>(null);
  const [enCours, setEnCours] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let actif = true;
      (async () => {
        const [derniere, report, resume] = await Promise.all([
          derniereSauvegarde(),
          AsyncStorage.getItem(CLE_REPORT),
          resumeActuel(),
        ]);
        const maintenant = Date.now();
        const depuis = derniere ? maintenant - Date.parse(derniere) : Infinity;
        const reporte = report ? maintenant < Date.parse(report) : false;
        if (!actif) return;
        setJours(derniere ? Math.floor(depuis / JOUR) : null);
        setVisible(!estVide(resume) && depuis > TOUS_LES && !reporte);
      })();
      return () => {
        actif = false;
      };
    }, []),
  );

  if (!visible) return null;

  async function sauvegarder() {
    setEnCours(true);
    try {
      if (await exporter()) setVisible(false);
    } finally {
      setEnCours(false);
    }
  }

  async function plusTard() {
    setVisible(false);
    await AsyncStorage.setItem(CLE_REPORT, new Date(Date.now() + PLUS_TARD).toISOString());
  }

  return (
    <View style={[styles.bandeau, { borderColor: t.accent }]}>
      <Ionicons name="cloud-upload-outline" size={22} color={t.accent} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.titre}>Pense à sauvegarder tes données</Text>
        <Text style={styles.texte}>
          {jours == null ? 'Aucune sauvegarde pour l’instant.' : `Dernière sauvegarde il y a ${jours} jours.`} Garde le
          fichier dans Fichiers ou envoie-le-toi par mail.
        </Text>
        <View style={styles.boutons}>
          <Pressable onPress={sauvegarder} disabled={enCours} style={[styles.bouton, { backgroundColor: t.bouton }]}>
            <Text style={[styles.boutonTexte, { color: t.boutonTexte }]}>{enCours ? 'Un instant…' : 'Sauvegarder'}</Text>
          </Pressable>
          <Pressable onPress={plusTard} style={styles.plusTard} hitSlop={8}>
            <Text style={styles.plusTardTexte}>Plus tard</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.035)',
    marginTop: Spacing.md,
  },
  titre: { color: Colors.text, fontSize: 15, fontWeight: '500' },
  texte: { color: Colors.textSecondary, fontSize: 13, lineHeight: 18 },
  boutons: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: 10 },
  bouton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999 },
  boutonTexte: { fontSize: 14, fontWeight: '500' },
  plusTard: { paddingVertical: 8 },
  plusTardTexte: { color: Colors.textSecondary, fontSize: 14 },
});
