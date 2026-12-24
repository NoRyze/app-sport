// Éléments visuels du Bilan : jauge en arc, bande des jours, petites cartes de stats.
import type { ComponentProps, ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

// Arc de 270° ouvert en bas, rempli selon `valeur` (0 à 1).
export function Jauge({ valeur, taille = 200, children }: { valeur: number; taille?: number; children: ReactNode }) {
  const t = useTheme();
  const epaisseur = 3;
  const r = taille / 2 - epaisseur * 2;
  const tour = 2 * Math.PI * r;
  const arc = tour * 0.75;
  const rempli = arc * Math.max(0, Math.min(1, valeur));
  return (
    <View style={{ width: taille, height: taille }}>
      <Svg width={taille} height={taille} style={{ transform: [{ rotate: '135deg' }] }}>
        <Circle
          cx={taille / 2}
          cy={taille / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={epaisseur}
          strokeDasharray={`${arc} ${tour}`}
          strokeLinecap="round"
        />
        {rempli > 0 && (
          <Circle
            cx={taille / 2}
            cy={taille / 2}
            r={r}
            fill="none"
            stroke={t.accent}
            strokeWidth={epaisseur}
            strokeDasharray={`${rempli} ${tour}`}
            strokeLinecap="round"
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.centre]}>{children}</View>
    </View>
  );
}

// Les 7 jours de la semaine en cours ; un point sous les jours entraînés.
export function BandeJours({ lundi, actifs }: { lundi: Date; actifs: boolean[] }) {
  const t = useTheme();
  const aujourdhui = new Date().toDateString();
  return (
    <View style={styles.jours}>
      {JOURS.map((nom, i) => {
        const d = new Date(lundi);
        d.setDate(lundi.getDate() + i);
        const estAujourdhui = d.toDateString() === aujourdhui;
        return (
          <View key={nom} style={[styles.jour, estAujourdhui && { borderColor: t.accent + '66', backgroundColor: 'rgba(255,255,255,0.03)' }]}>
            <Text style={[styles.jourNom, estAujourdhui && { color: Colors.text }]}>{nom}</Text>
            <Text style={[styles.jourNum, estAujourdhui && { color: Colors.text }]}>{d.getDate()}</Text>
            <View style={[styles.point, actifs[i] && { backgroundColor: t.accent }]} />
          </View>
        );
      })}
    </View>
  );
}

// Petite carte : icône, titre, barre de progression et valeur.
export function CarteStat({
  icone,
  titre,
  valeur,
  progression,
}: {
  icone: ComponentProps<typeof Ionicons>['name'];
  titre: string;
  valeur: string;
  progression: number; // 0 à 1
}) {
  const t = useTheme();
  return (
    <View style={styles.carte}>
      <Ionicons name={icone} size={20} color={t.accent} />
      <Text style={styles.carteTitre}>{titre}</Text>
      <View style={styles.barre}>
        <View style={[styles.barreRemplie, { backgroundColor: t.accent, width: `${Math.round(Math.max(0, Math.min(1, progression)) * 100)}%` }]} />
      </View>
      <Text style={styles.carteValeur} numberOfLines={1}>
        {valeur}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { alignItems: 'center', justifyContent: 'center' },
  jours: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: Spacing.md },
  jour: {
    width: 42,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  jourNom: { color: '#7C7F86', fontSize: 11 },
  jourNum: { color: '#A9ACB2', fontSize: 15 },
  point: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent' },
  carte: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  carteTitre: { color: Colors.text, fontSize: 13 },
  barre: { alignSelf: 'stretch', height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.1)' },
  barreRemplie: { height: 3, borderRadius: 2 },
  carteValeur: { color: Colors.textSecondary, fontSize: 11 },
});
