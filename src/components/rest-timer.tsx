// Chrono de repos. Quand tu valides une série, un grand panneau monte du bas
// avec un cercle qui se vide. Glisse-le vers le bas (ou touche le fond) pour le
// réduire en pastille : tu peux alors corriger ta série sans perdre le chrono de vue.
// Le téléphone vibre quand le repos est terminé.
import { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

type Props = {
  finA: number; // horodatage (ms) de fin du repos
  total: number; // durée totale en secondes
  ensuite?: string; // ex : "Série 4 · 42,5 kg × 8-10"
  onChange: (finA: number | null) => void;
};

const format = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Cercle de progression : plein au début du repos, vide à la fin.
function Anneau({ taille, epaisseur, reste }: { taille: number; epaisseur: number; reste: number }) {
  const t = useTheme();
  const r = (taille - epaisseur) / 2;
  const tour = 2 * Math.PI * r;
  return (
    <Svg width={taille} height={taille} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={taille / 2} cy={taille / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={epaisseur} />
      {reste > 0 && (
        <Circle
          cx={taille / 2}
          cy={taille / 2}
          r={r}
          fill="none"
          stroke={t.accent}
          strokeWidth={epaisseur}
          strokeLinecap="round"
          strokeDasharray={`${tour * Math.min(1, reste)} ${tour}`}
        />
      )}
    </Svg>
  );
}

export function RestTimer({ finA, total, ensuite, onChange }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [maintenant, setMaintenant] = useState(Date.now());
  const [reduit, setReduit] = useState(false);
  const restant = Math.max(0, Math.ceil((finA - maintenant) / 1000));
  const reste = total > 0 ? restant / total : 0;

  // On rafraîchit l'affichage 4 fois par seconde.
  useEffect(() => {
    const id = setInterval(() => setMaintenant(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  // Fin du repos : vibration puis fermeture du chrono.
  useEffect(() => {
    if (restant > 0) return;
    Vibration.vibrate([0, 400, 200, 400]);
    const id = setTimeout(() => onChange(null), 1500);
    return () => clearTimeout(id);
  }, [restant === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Glisser le panneau vers le bas pour le réduire.
  const glisser = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 50) setReduit(true);
      },
    }),
  ).current;

  const ajouter = (s: number) => onChange(Math.max(Date.now(), finA + s * 1000));
  const fini = restant === 0;

  if (reduit) {
    return (
      <Pressable
        onPress={() => setReduit(false)}
        accessibilityLabel="Agrandir le chrono de repos"
        style={[styles.pastille, { bottom: insets.bottom + Spacing.md, borderColor: t.accent + '66' }]}>
        <Anneau taille={48} epaisseur={4} reste={reste} />
        <View style={{ flex: 1 }}>
          <Text style={styles.pastilleTemps}>{fini ? 'C’est reparti !' : format(restant)}</Text>
          {ensuite && !fini ? (
            <Text style={styles.pastilleEnsuite} numberOfLines={1}>
              Ensuite : {ensuite}
            </Text>
          ) : null}
        </View>
        <Pressable onPress={() => ajouter(15)} style={styles.petitBouton} hitSlop={6}>
          <Text style={styles.boutonTexte}>+15 s</Text>
        </Pressable>
        <Pressable onPress={() => onChange(null)} style={[styles.petitBouton, { backgroundColor: t.bouton, borderColor: t.bouton }]} hitSlop={6}>
          <Text style={[styles.boutonTexte, { color: t.boutonTexte, fontWeight: '600' }]}>Passer</Text>
        </Pressable>
      </Pressable>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={styles.voile} onPress={() => setReduit(true)} accessibilityLabel="Réduire le chrono" />
      <View style={[styles.panneau, { paddingBottom: insets.bottom + Spacing.lg }]} {...glisser.panHandlers}>
        <Pressable onPress={() => setReduit(true)} hitSlop={12} accessibilityLabel="Réduire le chrono" style={styles.poignee} />
        <Text style={styles.label}>{fini ? 'C’EST REPARTI !' : 'RÉCUPÉRATION'}</Text>
        <View style={styles.cercle}>
          <Anneau taille={250} epaisseur={10} reste={reste} />
          <View style={[StyleSheet.absoluteFill, styles.centre]}>
            <Text style={styles.temps}>{format(restant)}</Text>
            <Text style={styles.sur}>sur {format(total)}</Text>
          </View>
        </View>
        <View style={styles.ligne}>
          <Pressable onPress={() => ajouter(-15)} style={styles.grosBouton}>
            <Text style={styles.grosBoutonTexte}>−15 s</Text>
          </Pressable>
          <Pressable onPress={() => ajouter(15)} style={styles.grosBouton}>
            <Text style={styles.grosBoutonTexte}>+15 s</Text>
          </Pressable>
        </View>
        {ensuite ? (
          <View style={styles.ensuite}>
            <Text style={[styles.ensuiteLabel, { color: t.accent }]}>ENSUITE</Text>
            <Text style={styles.ensuiteTexte} numberOfLines={1}>
              {ensuite}
            </Text>
          </View>
        ) : null}
        <Pressable onPress={() => onChange(null)} style={[styles.pret, { backgroundColor: t.bouton }]}>
          <Text style={[styles.pretTexte, { color: t.boutonTexte }]}>Je suis prêt</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  voile: { flex: 1, backgroundColor: 'rgba(5,5,6,0.72)' },
  panneau: {
    backgroundColor: '#141416',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingTop: 14,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 18,
  },
  poignee: { width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.18)' },
  label: { color: Colors.textSecondary, fontSize: 12, letterSpacing: 1.5 },
  cercle: { width: 250, height: 250 },
  centre: { alignItems: 'center', justifyContent: 'center' },
  temps: { color: Colors.text, fontSize: 72, fontWeight: '300', letterSpacing: -2, fontVariant: ['tabular-nums'] },
  sur: { color: Colors.textSecondary, fontSize: 13 },
  ligne: { flexDirection: 'row', gap: 12, alignSelf: 'stretch' },
  grosBouton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grosBoutonTexte: { color: Colors.text, fontSize: 17 },
  ensuite: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  ensuiteLabel: { fontSize: 11, letterSpacing: 1.2 },
  ensuiteTexte: { flex: 1, color: Colors.text, fontSize: 14 },
  pret: { alignSelf: 'stretch', height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  pretTexte: { fontSize: 16, fontWeight: '600' },
  pastille: {
    position: 'absolute',
    left: Spacing.md + 4,
    right: Spacing.md + 4,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#18181B',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 12,
    paddingRight: 10,
  },
  pastilleTemps: { color: Colors.text, fontSize: 24, fontVariant: ['tabular-nums'] },
  pastilleEnsuite: { color: Colors.textSecondary, fontSize: 11 },
  petitBouton: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boutonTexte: { color: Colors.text, fontSize: 14 },
});
