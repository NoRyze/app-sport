// Fenêtre de choix d'un exercice : recherche dans la bibliothèque, filtre
// machines guidées / poids libres / poids du corps, classement par groupe
// musculaire, ou saisie d'un exercice libre.
// Quand on remplace un exercice, les exercices du même mouvement sont proposés en premier.
import { useMemo, useState } from 'react';
import { Modal, Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Choix } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { FICHES, GROUPES, TYPE_LABELS, ficheExercice, typeExercice, type TypeExercice } from '@/lib/exercices';
import { exercicesProches } from '@/lib/generator';

type Filtre = 'tous' | TypeExercice;
const FILTRES: Record<Filtre, string> = { tous: 'Tous', ...TYPE_LABELS };

const sansAccents = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function ChoixExercice({
  visible,
  onFermer,
  onChoisir,
  actuel,
}: {
  visible: boolean;
  onFermer: () => void;
  onChoisir: (nom: string) => void;
  actuel?: string; // exercice à remplacer
}) {
  const insets = useSafeAreaInsets();
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('tous');

  const sections = useMemo(() => {
    const texte = sansAccents(recherche);
    const garder = (nom: string) => {
      const fiche = FICHES[nom];
      if (!fiche || nom === actuel) return false;
      if (filtre !== 'tous' && typeExercice(fiche) !== filtre) return false;
      return sansAccents(`${nom} ${(fiche.aussi ?? []).join(' ')} ${fiche.materiel} ${fiche.muscles}`).includes(texte);
    };
    const proches = actuel ? exercicesProches(actuel).filter(garder) : [];
    // Si l'exercice n'appartient à aucun mouvement connu, on propose son groupe musculaire.
    const groupeActuel = actuel ? ficheExercice(actuel)?.groupe : undefined;
    const ordre = groupeActuel ? [groupeActuel, ...GROUPES.filter((g) => g !== groupeActuel)] : GROUPES;
    const liste = [
      ...(proches.length ? [{ title: 'Même mouvement', data: proches }] : []),
      ...ordre.map((groupe) => ({
        title: groupe,
        data: Object.keys(FICHES).filter((nom) => FICHES[nom].groupe === groupe && garder(nom) && !proches.includes(nom)),
      })),
    ];
    return liste.filter((s) => s.data.length > 0);
  }, [recherche, filtre, actuel]);

  function choisir(nom: string) {
    setRecherche('');
    onChoisir(nom);
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onFermer}>
      <View style={[styles.modal, { paddingTop: Spacing.md, paddingBottom: insets.bottom }]}>
        <View style={styles.entete}>
          <Text style={styles.titre} numberOfLines={2}>
            {actuel ? `Remplacer ${actuel}` : 'Choisir un exercice'}
          </Text>
          <Pressable onPress={onFermer} hitSlop={8}>
            <Text style={styles.lien}>Fermer</Text>
          </Pressable>
        </View>
        <View style={{ paddingHorizontal: Spacing.md }}>
          <TextInput
            value={recherche}
            onChangeText={setRecherche}
            placeholder="Rechercher (ex : bûcheron, squat, machine, dos…)"
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
          />
          <View style={{ height: Spacing.sm }} />
          <Choix label="Type" valeur={filtre} options={FILTRES} onChange={setFiltre} />
        </View>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: Spacing.md, paddingBottom: Spacing.xl }}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => <Text style={styles.groupe}>{section.title}</Text>}
          renderItem={({ item }) => {
            const fiche = FICHES[item];
            const type = typeExercice(fiche);
            return (
              <Pressable onPress={() => choisir(item)} style={styles.choix}>
                <View style={styles.ligne}>
                  <Text style={styles.nom}>{item}</Text>
                  <Text style={[styles.badge, type === 'machine' && styles.badgeMachine]}>{TYPE_LABELS[type]}</Text>
                </View>
                {fiche.aussi?.length ? <Text style={styles.aussi}>Aussi appelé : {fiche.aussi.join(', ')}</Text> : null}
                <Text style={styles.materiel}>
                  {fiche.materiel} · {fiche.muscles}
                </Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={<Text style={styles.materiel}>Aucun exercice ne correspond.</Text>}
          ListFooterComponent={
            recherche.trim() ? (
              <Pressable onPress={() => choisir(recherche.trim())} style={[styles.choix, { borderColor: Colors.accent }]}>
                <Text style={styles.nom}>+ Utiliser « {recherche.trim()} »</Text>
                <Text style={styles.materiel}>Exercice libre (sans fiche ni images)</Text>
              </Pressable>
            ) : null
          }
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, backgroundColor: Colors.background },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  titre: { color: Colors.text, fontSize: 20, fontWeight: '600', flex: 1 },
  lien: { color: Colors.accent, fontWeight: '500', fontSize: 15 },
  input: {
    backgroundColor: Colors.cardActive,
    color: Colors.text,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 16,
  },
  groupe: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  choix: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  nom: { color: Colors.text, fontWeight: '500', fontSize: 15, flex: 1 },
  badge: {
    color: Colors.textSecondary,
    backgroundColor: Colors.cardActive,
    borderRadius: Radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 11,
    fontWeight: '500',
    overflow: 'hidden',
  },
  badgeMachine: { color: Colors.text, backgroundColor: Colors.accentSoft },
  materiel: { color: Colors.textSecondary, fontSize: 13, marginTop: 2 },
  aussi: { color: Colors.accent, fontSize: 12, marginTop: 2, fontWeight: '600' },
});
