// Fiche d'un exercice : les photos de départ et d'arrivée en boucle pour montrer
// le mouvement, les muscles travaillés, la bonne position et les conseils
// de sécurité (quoi engager, erreurs fréquentes, respiration).
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card, Halo, SousTitre, Surtitre, Texte, Titre, useTheme } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { CREDIT_ANIMATIONS, animationExercice } from '@/lib/animations';
import { conseilsExercice } from '@/lib/conseils';
import { ficheExercice, imagesExercice } from '@/lib/exercices';

// Les deux photos alternent toutes les 1,2 s, en fondu : ça donne l'effet du mouvement.
function Animation({ images, compacte }: { images: string[]; compacte?: boolean }) {
  const t = useTheme();
  const [etape, setEtape] = useState(0);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    if (pause || images.length < 2) return;
    const id = setInterval(() => setEtape((e) => (e + 1) % images.length), 1200);
    return () => clearInterval(id);
  }, [pause, images.length]);

  return (
    <View style={{ gap: Spacing.sm }}>
      {!compacte && (
      <Pressable
        onPress={() => setPause(!pause)}
        accessibilityLabel={pause ? 'Relancer l’animation' : 'Mettre l’animation en pause'}
        style={styles.animation}>
        {images.map((uri, i) => (
          <Image
            key={uri}
            source={{ uri }}
            style={[StyleSheet.absoluteFill, { opacity: i === etape ? 1 : 0 }]}
            contentFit="cover"
            transition={400}
          />
        ))}
        <View style={styles.badge}>
          <Ionicons name={pause ? 'pause' : 'play'} size={10} color={Colors.text} />
          <Text style={styles.badgeTexte}>{pause ? 'EN PAUSE' : etape === 0 ? 'DÉPART' : 'ARRIVÉE'}</Text>
        </View>
        <View style={styles.reperes}>
          {images.map((uri, i) => (
            <View key={uri} style={[styles.repere, { backgroundColor: i === etape ? t.accent : 'rgba(255,255,255,0.3)' }]} />
          ))}
        </View>
      </Pressable>
      )}
      {/* Les deux positions, à toucher pour les voir en grand */}
      <View style={styles.miniatures}>
        {images.map((uri, i) => (
          <Pressable
            key={uri}
            onPress={() => {
              setPause(true);
              setEtape(i);
            }}
            style={[styles.miniature, i === etape && { borderColor: t.accent }]}>
            <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
            <Text style={styles.miniatureTexte}>{i === 0 ? 'Départ' : 'Arrivée'}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Section({
  icone,
  titre,
  points,
}: {
  icone: ComponentProps<typeof Ionicons>['name'];
  titre: string;
  points: string[];
}) {
  const t = useTheme();
  return (
    <Card>
      <View style={styles.sectionTitre}>
        <Ionicons name={icone} size={18} color={t.accent} />
        <SousTitre>{titre}</SousTitre>
      </View>
      {points.map((p, i) => (
        <View key={i} style={styles.point}>
          <View style={[styles.puce, { backgroundColor: t.accent }]} />
          <View style={{ flex: 1 }}>
            <Texte>{p}</Texte>
          </View>
        </View>
      ))}
    </Card>
  );
}

export default function ExerciceScreen() {
  const t = useTheme();
  const { nom } = useLocalSearchParams<{ nom: string }>();
  const fiche = ficheExercice(nom);
  const images = fiche ? imagesExercice(fiche) : [];
  const animation = animationExercice(nom);
  const conseils = fiche ? conseilsExercice(nom, fiche) : null;
  const muscles = fiche ? fiche.muscles.split(',').map((m) => m.trim()).filter(Boolean).map((m) => m[0].toUpperCase() + m.slice(1)) : [];

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Stack.Screen options={{ title: 'Fiche exercice' }} />
      <Halo />
      {fiche && <Surtitre>{fiche.materiel}</Surtitre>}
      <Titre>{nom}</Titre>

      {animation ? (
        <View style={{ gap: Spacing.sm }}>
          {/* Animation 3D : muscles travaillés en rouge */}
          <View style={styles.anim3d}>
            <Image
              source={{ uri: animation.gif }}
              style={StyleSheet.absoluteFill}
              contentFit="contain"
              accessibilityLabel={`Animation du mouvement : ${nom}`}
            />
            <View style={styles.legendeMuscle}>
              <View style={styles.pointRouge} />
              <Text style={styles.legendeMuscleTexte}>Muscles travaillés</Text>
            </View>
          </View>
          {images.length > 0 && (
            <>
              <Text style={styles.sousLabel}>EN PHOTO</Text>
              <Animation images={images} compacte />
            </>
          )}
        </View>
      ) : (
        images.length > 0 && <Animation images={images} />
      )}

      {fiche && conseils ? (
        <>
          <View style={styles.muscles}>
            {muscles.map((m, i) => (
              <View
                key={m}
                style={[styles.muscle, i === 0 && { backgroundColor: t.bouton, borderColor: t.bouton }]}>
                <Text style={[styles.muscleTexte, i === 0 && { color: t.boutonTexte }]}>{m}</Text>
              </View>
            ))}
          </View>

          <Card>
            <SousTitre>Exécution</SousTitre>
            {fiche.position.map((etape, i) => (
              <View key={i} style={styles.etape}>
                <Text style={[styles.numero, { borderColor: t.accent + '88', color: t.accent }]}>{i + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Texte>{etape}</Texte>
                </View>
              </View>
            ))}
          </Card>
          <Section icone="body-outline" titre="Ce que tu dois engager" points={conseils.engager} />
          <Section icone="shield-checkmark-outline" titre="Pour ta sécurité" points={conseils.securite} />
          <Section icone="alert-circle-outline" titre="Erreurs fréquentes" points={conseils.erreurs} />
          <Card>
            <View style={styles.sectionTitre}>
              <Ionicons name="pulse-outline" size={18} color={t.accent} />
              <SousTitre>Respiration</SousTitre>
            </View>
            <Texte>{conseils.respiration}</Texte>
          </Card>
          <Text style={styles.credit}>
            En cas de douleur, arrête l’exercice et demande conseil à un coach ou un professionnel de santé.
          </Text>
          {animation && <Text style={styles.credit}>Animation : {CREDIT_ANIMATIONS}</Text>}
          {images.length > 0 && <Text style={styles.credit}>Photos : Free Exercise DB (domaine public)</Text>}
        </>
      ) : (
        <Texte secondaire>Pas encore de fiche pour cet exercice.</Texte>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: Spacing.md + 4, paddingBottom: Spacing.xl },
  animation: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: Colors.cardActive,
    marginTop: Spacing.md,
  },
  anim3d: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    marginTop: Spacing.md,
  },
  legendeMuscle: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(11,11,12,0.75)',
  },
  pointRouge: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D9433B' },
  legendeMuscleTexte: { color: Colors.text, fontSize: 11 },
  sousLabel: { color: Colors.textSecondary, fontSize: 11, letterSpacing: 1.5, marginTop: Spacing.sm },
  badge: {
    position: 'absolute',
    left: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(11,11,12,0.7)',
  },
  badgeTexte: { color: Colors.text, fontSize: 11, letterSpacing: 1 },
  reperes: { position: 'absolute', left: 12, right: 12, bottom: 12, flexDirection: 'row', gap: 6 },
  repere: { flex: 1, height: 3, borderRadius: 2 },
  miniatures: { flexDirection: 'row', gap: Spacing.sm },
  miniature: {
    flex: 1,
    height: 72,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: Colors.cardActive,
    justifyContent: 'flex-end',
  },
  miniatureTexte: {
    color: Colors.text,
    fontSize: 11,
    margin: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(11,11,12,0.7)',
    overflow: 'hidden',
  },
  muscles: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginVertical: Spacing.md },
  muscle: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  muscleTexte: { color: '#C9CBD0', fontSize: 13 },
  etape: { flexDirection: 'row', gap: 12, marginBottom: Spacing.sm },
  numero: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 12,
    overflow: 'hidden',
  },
  sectionTitre: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  point: { flexDirection: 'row', gap: 12, marginBottom: Spacing.sm, alignItems: 'flex-start' },
  puce: { width: 5, height: 5, borderRadius: 3, marginTop: 9 },
  credit: { color: Colors.textSecondary, fontSize: 11, textAlign: 'center', marginBottom: Spacing.sm, lineHeight: 16 },
});
