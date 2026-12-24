// Couleurs et espacements de l'app, au même endroit pour garder un style cohérent.
// Style sobre et épuré : fond presque noir, cartes discrètes, et une couleur
// d'accent par catégorie (Muscu, HYROX, CrossFit).

export type CategorieTheme = {
  nom: string;
  accent: string; // couleur principale (titres, jauges, onglet actif)
  accentSoft: string; // fond très léger teinté (pastilles, icônes)
  bouton: string; // fond des boutons pleins
  boutonTexte: string; // texte des boutons pleins
  halo: string; // lueur en haut de l'écran
};

export const Themes = {
  muscu: {
    nom: 'Muscu',
    accent: '#CC8D76', // terracotta
    accentSoft: '#2B1D18',
    bouton: '#CC8D76',
    boutonTexte: '#141210',
    halo: '#CC8D76',
  },
  hyrox: {
    nom: 'HYROX',
    accent: '#8FB0C8', // bleu acier
    accentSoft: '#1A232A',
    bouton: '#8FB0C8',
    boutonTexte: '#141210',
    halo: '#8FB0C8',
  },
  crossfit: {
    nom: 'CrossFit',
    accent: '#B9604F', // brique foncé
    accentSoft: '#2A1512',
    bouton: '#9A4537',
    boutonTexte: '#FFFFFF',
    halo: '#8C3428',
  },
} satisfies Record<string, CategorieTheme>;

export type NomTheme = keyof typeof Themes;

export const Colors = {
  background: '#0B0B0C',
  card: '#151517',
  cardActive: '#222226',
  border: '#26262A',
  text: '#F2F0EC',
  textSecondary: '#9A9DA3',
  accent: Themes.muscu.accent,
  accentSoft: Themes.muscu.accentSoft,
  success: '#7BC79A',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 10,
  md: 18,
  lg: 24,
} as const;
