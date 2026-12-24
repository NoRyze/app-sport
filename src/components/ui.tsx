// Petits composants visuels réutilisés sur tous les écrans.
import { createContext, useContext, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Colors, Radius, Spacing, Themes, type CategorieTheme, type NomTheme } from '@/constants/theme';

// Thème de la catégorie en cours (Muscu par défaut). Un écran CrossFit
// s'enveloppe dans <Categorie theme="crossfit"> pour prendre sa couleur.
const ThemeContext = createContext<CategorieTheme>(Themes.muscu);
export const useTheme = () => useContext(ThemeContext);

export function Categorie({ theme, children }: { theme: NomTheme; children: ReactNode }) {
  return <ThemeContext.Provider value={Themes[theme]}>{children}</ThemeContext.Provider>;
}

// Légère lueur colorée en haut de l'écran, à placer en premier dans la page.
export function Halo({ hauteur = 420 }: { hauteur?: number }) {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height: hauteur }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="halo" cx="85%" cy="10%" rx="90%" ry="75%" fx="85%" fy="10%">
            <Stop offset="0" stopColor={t.halo} stopOpacity={0.26} />
            <Stop offset="1" stopColor={t.halo} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#halo)" />
      </Svg>
    </View>
  );
}

// Petit texte en capitales espacées, au-dessus d'un titre.
export function Surtitre({ children, couleur }: { children: ReactNode; couleur?: string }) {
  const t = useTheme();
  return <Text style={[styles.surtitre, { color: couleur ?? t.accent }]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Titre({ children }: { children: ReactNode }) {
  return <Text style={styles.titre}>{children}</Text>;
}

export function SousTitre({ children }: { children: ReactNode }) {
  return <Text style={styles.sousTitre}>{children}</Text>;
}

export function Texte({ children, secondaire }: { children: ReactNode; secondaire?: boolean }) {
  return <Text style={[styles.texte, secondaire && { color: Colors.textSecondary }]}>{children}</Text>;
}

export function Bouton({
  titre,
  onPress,
  chargement,
  variante = 'plein',
}: {
  titre: string;
  onPress: () => void;
  chargement?: boolean;
  variante?: 'plein' | 'contour';
}) {
  const t = useTheme();
  const plein = variante === 'plein';
  return (
    <Pressable
      onPress={onPress}
      disabled={chargement}
      style={({ pressed }) => [
        styles.bouton,
        plein ? { backgroundColor: t.bouton } : styles.boutonContour,
        pressed && { opacity: 0.8 },
      ]}>
      {chargement ? (
        <ActivityIndicator color={plein ? t.boutonTexte : Colors.text} />
      ) : (
        <Text style={[styles.boutonTexte, { color: plein ? t.boutonTexte : Colors.text }]}>{titre}</Text>
      )}
    </Pressable>
  );
}

// Liste de choix sous forme de "pastilles" (une seule sélectionnée).
export function Choix<T extends string>({
  label,
  valeur,
  options,
  onChange,
}: {
  label: string;
  valeur: T;
  options: Record<T, string>;
  onChange: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={styles.champ}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pastilles}>
        {(Object.keys(options) as T[]).map((cle) => {
          const actif = cle === valeur;
          return (
            <Pressable key={cle} onPress={() => onChange(cle)} style={[styles.pastille, actif && { backgroundColor: t.bouton, borderColor: t.bouton }]}>
              <Text style={[styles.pastilleTexte, actif && { color: t.boutonTexte }]}>{options[cle]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Sélecteur numérique avec boutons - et +.
export function Compteur({
  label,
  valeur,
  onChange,
  min,
  max,
  pas = 1,
  unite = '',
}: {
  label: string;
  valeur: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  pas?: number;
  unite?: string;
}) {
  const changer = (delta: number) => onChange(Math.min(max, Math.max(min, valeur + delta)));
  return (
    <View style={[styles.champ, styles.compteur]}>
      <Text style={[styles.label, { marginBottom: 0, flex: 1 }]}>{label}</Text>
      <Pressable onPress={() => changer(-pas)} style={styles.compteurBouton} hitSlop={8}>
        <Text style={styles.compteurSigne}>−</Text>
      </Pressable>
      <Text style={styles.compteurValeur}>
        {valeur}
        {unite && <Text style={{ color: Colors.textSecondary, fontSize: 14 }}> {unite}</Text>}
      </Text>
      <Pressable onPress={() => changer(pas)} style={styles.compteurBouton} hitSlop={8}>
        <Text style={styles.compteurSigne}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  titre: { color: Colors.text, fontSize: 28, fontWeight: '500', letterSpacing: -0.4, marginBottom: Spacing.xs },
  sousTitre: { color: Colors.text, fontSize: 17, fontWeight: '500', marginBottom: Spacing.sm },
  surtitre: { fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 },
  texte: { color: Colors.text, fontSize: 15, lineHeight: 22 },
  bouton: { borderRadius: 999, paddingVertical: 15, alignItems: 'center', marginVertical: Spacing.sm },
  boutonContour: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  boutonTexte: { fontSize: 15, fontWeight: '600' },
  champ: { marginBottom: Spacing.md },
  label: { color: Colors.textSecondary, fontSize: 12, fontWeight: '500', letterSpacing: 1.2, marginBottom: Spacing.sm, textTransform: 'uppercase' },
  pastilles: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  pastille: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  pastilleTexte: { color: Colors.textSecondary, fontSize: 14, fontWeight: '500' },
  compteur: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  compteurBouton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compteurSigne: { color: Colors.text, fontSize: 20, fontWeight: '400' },
  compteurValeur: { color: Colors.text, fontSize: 18, fontWeight: '500', minWidth: 64, textAlign: 'center' },
});
