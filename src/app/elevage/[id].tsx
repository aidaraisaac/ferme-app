import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import IconeAnimal from '@/components/IconeAnimal';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { typesPour } from '@/constants/evenements';
import { police } from '@/constants/typo';
import { chargerFiche, type Fiche } from '@/db/requetes';
import { libelleDate } from '@/utils/format';

export default function FicheElevage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [fiche, setFiche] = useState<Fiche | null>(null);

  useFocusEffect(
    useCallback(() => {
      chargerFiche(db, Number(id)).then(setFiche);
    }, [db, id])
  );

  if (fiche === null) return null;

  const { elevage, naissances, pertes, tauxPerte, historique } = fiche;
  const types = typesPour(elevage.motNaissance);

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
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
              <IconeAnimal nom={elevage.icone} taille={22} couleur="#fff" />
              <Text style={styles.nom}>{elevage.nom}</Text>
            </View>

            <Text style={styles.etiquette}>Effectif</Text>
            <View style={styles.montantLigne}>
              <Text style={styles.chiffre}>{elevage.effectif}</Text>
              <Text style={styles.unite}>{elevage.effectif > 1 ? 'animaux' : 'animal'}</Text>
            </View>

            <View style={styles.trois}>
              <View style={styles.colonne}>
                <Text style={styles.petit}>Naissances</Text>
                <Text style={[styles.valeur, { color: couleurs.feuilleVive }]}>{naissances}</Text>
              </View>
              <View style={styles.colonne}>
                <Text style={styles.petit}>Pertes</Text>
                <Text style={[styles.valeur, { color: couleurs.indigoVif }]}>{pertes}</Text>
              </View>
              <View style={styles.colonne}>
                <Text style={styles.petit}>Taux de perte</Text>
                <Text style={styles.valeur}>{tauxPerte} %</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.section}>
          <Text style={styles.titreSection}>Historique</Text>
          {historique.length === 0 ? (
            <Text style={styles.invitation}>
              Aucun événement pour le moment. Commencez par noter l’arrivée de vos animaux avec
              le bouton ci-dessous.
            </Text>
          ) : (
            historique.map((h) => {
              const t = types.find((x) => x.cle === h.type);
              const plus = (t?.signe ?? 1) > 0;
              const couleur = plus ? couleurs.feuille : couleurs.indigo;
              return (
                <View key={h.id} style={styles.ligne}>
                  <View
                    style={[
                      styles.pastille,
                      { backgroundColor: plus ? couleurs.feuilleClair : couleurs.indigoClair },
                    ]}
                  >
                    <IconeAnimal nom={t?.icone ?? 'history'} taille={22} couleur={couleur} />
                  </View>
                  <View style={styles.texte}>
                    <Text style={styles.libelle}>{t?.nom ?? h.type}</Text>
                    <Text style={styles.date}>{libelleDate(h.date)}</Text>
                    {h.note ? <Text style={styles.date}>{h.note}</Text> : null}
                  </View>
                  <Text style={[styles.nombre, { color: couleur }]}>
                    {plus ? '+' : '−'} {h.nombre}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.zoneBouton}>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/evenement', params: { elevageId: String(elevage.id) } })
          }
          accessibilityRole="button"
          style={styles.bouton}
        >
          <IconeAnimal nom="plus" taille={22} couleur="#fff" />
          <Text style={styles.boutonTexte}>Noter un événement</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  defilement: { paddingBottom: 120 },
  hero: {
    backgroundColor: couleurs.encre,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.xl,
  },
  barre: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: espaces.s },
  retour: { width: 44, height: 44, marginLeft: -12, alignItems: 'center', justifyContent: 'center' },
  nom: { fontFamily: police.moyen, fontSize: 17, color: '#fff' },
  etiquette: {
    fontFamily: police.moyen,
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    marginTop: espaces.m,
  },
  montantLigne: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  chiffre: {
    fontFamily: police.titre,
    fontSize: 64,
    color: '#fff',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  unite: { fontFamily: police.moyen, fontSize: 20, color: 'rgba(255,255,255,0.8)' },
  trois: { flexDirection: 'row', gap: espaces.l, marginTop: espaces.l },
  colonne: { flex: 1, gap: 2 },
  petit: { fontFamily: police.texte, fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  valeur: { fontFamily: police.titre, fontSize: 22, color: '#fff', fontVariant: ['tabular-nums'] },
  section: { paddingHorizontal: espaces.l, marginTop: espaces.xl },
  titreSection: {
    fontFamily: police.titre,
    fontSize: 20,
    color: couleurs.encre,
    marginBottom: espaces.s,
  },
  invitation: { fontFamily: police.texte, fontSize: 16, lineHeight: 24, color: couleurs.doux },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 64,
    paddingVertical: espaces.s,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  pastille: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  texte: { flex: 1 },
  libelle: { fontFamily: police.moyen, fontSize: 17, color: couleurs.encre },
  date: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  nombre: { fontFamily: police.titre, fontSize: 17, fontVariant: ['tabular-nums'] },
  zoneBouton: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.s,
  },
  bouton: {
    minHeight: 56,
    borderRadius: rayons.l,
    backgroundColor: couleurs.encre,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  boutonTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});