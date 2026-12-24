// Silhouette (face + dos) avec les muscles travaillés d'une séance en couleur.
// Dessin : react-native-body-highlighter (licence MIT).
import Body, { type ExtendedBodyPart } from 'react-native-body-highlighter';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/components/ui';
import { ficheExercice } from '@/lib/exercices';
import type { Exercise } from '@/lib/types';

type Slug = NonNullable<ExtendedBodyPart['slug']>;

// Mots trouvés dans la liste « muscles » des fiches -> zones du dessin.
// L'ordre compte : la première règle qui correspond l'emporte.
const REGLES: [RegExp, Slug[]][] = [
  [/arrière.*épaule|avant.*épaule|épaule|deltoïde/, ['deltoids']],
  [/haut du dos|dos \(milieu\)|grand dorsal|dorsaux|^dos/, ['upper-back']],
  [/trapèze/, ['trapezius']],
  [/lombaire/, ['lower-back']],
  [/pectora/, ['chest']],
  [/triceps/, ['triceps']],
  [/biceps|brachial/, ['biceps']],
  [/avant-bras|grip/, ['forearm']],
  [/quadriceps/, ['quadriceps']],
  [/ischio/, ['hamstring']],
  [/moyen fessier/, ['gluteal']],
  [/fessier/, ['gluteal']],
  [/adducteur/, ['adductors']],
  [/mollet/, ['calves']],
  [/oblique/, ['obliques']],
  [/abdo|gainage/, ['abs']],
  [/chaîne (postérieure|arrière)/, ['gluteal', 'hamstring', 'lower-back']],
  [/^jambes/, ['quadriceps', 'gluteal', 'hamstring']],
];

function zones(muscle: string): Slug[] {
  const m = muscle.trim().toLowerCase();
  return REGLES.find(([motif]) => motif.test(m))?.[1] ?? [];
}

// Score de chaque zone : 2 pour le muscle principal d'un exercice, 1 pour les autres.
// Les zones les plus sollicitées sortent en couleur vive, les autres en couleur douce.
export function musclesSeance(exercices: Exercise[]): ExtendedBodyPart[] {
  const score = new Map<Slug, number>();
  for (const ex of exercices) {
    const fiche = ficheExercice(ex.nom);
    if (!fiche) continue;
    fiche.muscles.split(',').forEach((muscle, i) => {
      for (const z of zones(muscle)) score.set(z, (score.get(z) ?? 0) + (i === 0 ? 2 : 1));
    });
  }
  const max = Math.max(0, ...score.values());
  return [...score].map(([slug, s]) => ({ slug, intensity: s >= max / 2 ? 2 : 1 }));
}

export function CorpsMuscles({
  exercices,
  hauteur = 120,
  femme,
}: {
  exercices: Exercise[];
  hauteur?: number;
  femme?: boolean;
}) {
  const theme = useTheme();
  const data = musclesSeance(exercices);
  if (data.length === 0) return null;
  const commun = {
    data,
    scale: hauteur / 400,
    gender: femme ? ('female' as const) : ('male' as const),
    colors: [`${theme.accent}70`, theme.accent], // douce, vive
    defaultFill: '#2E2E33',
    border: 'none' as const,
  };
  return (
    <View style={styles.ligne} accessibilityLabel="Muscles travaillés pendant la séance">
      <Body {...commun} side="front" />
      <Body {...commun} side="back" />
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center' },
});
