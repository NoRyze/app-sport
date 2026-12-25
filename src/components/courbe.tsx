// Courbe simple (une ligne et des points), dessinée avec react-native-svg.
import { useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useTheme } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

export function Courbe({
  points,
  format = (v) => String(v),
  hauteur = 140,
}: {
  points: { label: string; valeur: number; attenue?: boolean }[];
  format?: (v: number) => string;
  hauteur?: number;
}) {
  const t = useTheme();
  const [largeur, setLargeur] = useState(0);
  if (points.length === 0) return null;
  const valeurs = points.map((p) => p.valeur);
  let min = Math.min(...valeurs);
  let max = Math.max(...valeurs);
  // Un peu de marge en haut et en bas pour bien voir les variations.
  const marge = Math.max(1, (max - min) * 0.15);
  min -= marge;
  max += marge;
  const bord = 8;
  const x = (i: number) => (points.length === 1 ? largeur / 2 : bord + (i * (largeur - 2 * bord)) / (points.length - 1));
  const y = (v: number) => bord + (1 - (v - min) / (max - min)) * (hauteur - 2 * bord);
  const trace = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.valeur).toFixed(1)}`).join(' ');

  return (
    <View onLayout={(e: LayoutChangeEvent) => setLargeur(e.nativeEvent.layout.width)} style={{ marginTop: Spacing.sm }}>
      <View style={styles.axe}>
        <Text style={styles.axeTexte}>{format(Math.max(...valeurs))}</Text>
      </View>
      {largeur > 0 && (
        <Svg width={largeur} height={hauteur}>
          <Line x1={0} x2={largeur} y1={y(Math.max(...valeurs))} y2={y(Math.max(...valeurs))} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
          <Line x1={0} x2={largeur} y1={y(Math.min(...valeurs))} y2={y(Math.min(...valeurs))} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
          <Path d={trace} stroke={t.accent} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <Circle key={i} cx={x(i)} cy={y(p.valeur)} r={4} fill={p.attenue ? Colors.background : t.accent} stroke={t.accent} strokeWidth={2} />
          ))}
        </Svg>
      )}
      <View style={styles.axe}>
        <Text style={styles.axeTexte}>{format(Math.min(...valeurs))}</Text>
      </View>
      <View style={styles.dates}>
        <Text style={styles.axeTexte}>{points[0].label}</Text>
        {points.length > 1 && <Text style={styles.axeTexte}>{points[points.length - 1].label}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  axe: { alignItems: 'flex-end' },
  axeTexte: { color: Colors.textSecondary, fontSize: 11 },
  dates: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
});
