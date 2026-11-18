import { useCallback, useState } from 'react';
import { Alert, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import IconeAnimal from '@/components/IconeAnimal';
import LigneOperation from '@/components/LigneOperation';
import { couleurs, espaces } from '@/constants/colors';
import { police } from '@/constants/typo';
import { chargerOperations, supprimerOperation, type Operation } from '@/db/requetes';
import { formaterMontant, libelleMois, signe } from '@/utils/format';

type Filtre = 'tout' | 'depense' | 'vente';

const filtres: { cle: Filtre; nom: string }[] = [
  { cle: 'tout', nom: 'Tout' },
  { cle: 'depense', nom: 'Dépenses' },
  { cle: 'vente', nom: 'Ventes' },
];

export default function Operations() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [filtre, setFiltre] = useState<Filtre>('tout');
  const [operations, setOperations] = useState<Operation[] | null>(null);

  const charger = useCallback(
    () => chargerOperations(db, filtre).then(setOperations),
    [db, filtre]
  );

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  if (operations === null) return null;

  const groupes: { cle: string; net: number; lignes: Operation[] }[] = [];
  for (const o of operations) {
    const cle = o.date.slice(0, 7);
    let groupe = groupes[groupes.length - 1];
    if (!groupe || groupe.cle !== cle) {
      groupe = { cle, net: 0, lignes: [] };
      groupes.push(groupe);
    }
    groupe.lignes.push(o);
    groupe.net += o.sens === 'vente' ? o.montant : -o.montant;
  }

  function confirmer(o: Operation) {
    Alert.alert('Supprimer cette opération ?', `${o.libelle} : ${formaterMontant(o.montant)} FCFA`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await supprimerOperation(db, o.id);
          charger();
        },
      },
    ]);
  }

  return (
    <View style={styles.ecran}>
      <View style={styles.hero}>
        <SafeAreaView edges={['top']}>
          <View style={styles.barre}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              style={styles.retour}
            >
              <IconeAnimal nom="chevron-left" taille={28} couleur="#fff" />
            </Pressable>
            <Text style={styles.titre}>Opérations</Text>
          </View>
          <View style={styles.segment}>
            {filtres.map((f) => (
              <Pressable
                key={f.cle}
                onPress={() => setFiltre(f.cle)}
                accessibilityRole="button"
                accessibilityState={{ selected: filtre === f.cle }}
                style={[styles.segmentBtn, filtre === f.cle && styles.segmentActif]}
              >
                <Text style={[styles.segmentTexte, filtre === f.cle && { color: couleurs.encre }]}>
                  {f.nom}
                </Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </View>

      <ScrollView contentContainerStyle={styles.corps}>
        {operations.length === 0 ? (
          <Text style={styles.vide}>
            {filtre === 'tout'
              ? 'Aucune opération pour le moment.'
              : 'Aucune opération de ce type.'}
          </Text>
        ) : (
          <>
            <Text style={styles.aide}>Touchez une opération pour la supprimer.</Text>
            {groupes.map((g) => (
              <View key={g.cle} style={styles.groupe}>
                <View style={styles.enteteMois}>
                  <Text style={styles.mois}>{libelleMois(g.cle)}</Text>
                  <Text
                    style={[styles.net, { color: g.net >= 0 ? couleurs.feuille : couleurs.indigo }]}
                  >
                    {signe(g.net)}
                    {formaterMontant(Math.abs(g.net))}
                  </Text>
                </View>
                {g.lignes.map((o) => (
                  <LigneOperation key={o.id} operation={o} onPress={() => confirmer(o)} />
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  hero: {
    backgroundColor: couleurs.encre,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.m,
  },
  barre: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: espaces.s },
  retour: { width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' },
  titre: { fontFamily: police.titre, fontSize: 28, color: '#fff' },
  segment: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    padding: 4,
    marginTop: espaces.m,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  segmentActif: { backgroundColor: '#fff' },
  segmentTexte: { fontFamily: police.moyen, fontSize: 15, color: '#fff' },
  corps: { paddingHorizontal: espaces.l, paddingTop: espaces.m, paddingBottom: 40 },
  aide: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  vide: { fontFamily: police.texte, fontSize: 16, color: couleurs.doux, marginTop: espaces.m },
  groupe: { marginTop: espaces.l },
  enteteMois: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: espaces.s,
  },
  mois: { fontFamily: police.titre, fontSize: 18, color: couleurs.encre },
  net: { fontFamily: police.titre, fontSize: 17, fontVariant: ['tabular-nums'] },
});