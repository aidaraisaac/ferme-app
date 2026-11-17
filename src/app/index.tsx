import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import IconeAnimal from '@/components/IconeAnimal';
import LigneOperation from '@/components/LigneOperation';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';
import { chargerTableauDeBord, type LigneElevage, type TableauDeBord } from '@/db/requetes';
import { formaterMontant } from '@/utils/format';

function signe(n: number) {
  return n > 0 ? '+ ' : n < 0 ? '− ' : '';
}

export default function Accueil() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [donnees, setDonnees] = useState<TableauDeBord | null>(null);

  useFocusEffect(
    useCallback(() => {
      chargerTableauDeBord(db).then(setDonnees);
    }, [db])
  );

  if (donnees === null) return null;
  if (donnees.elevages.length === 0) return <Redirect href="/bienvenue" />;

  const { totaux, elevages, commun, recentes } = donnees;
  const solde = totaux.ventes - totaux.depenses;
  const lignes: LigneElevage[] = commun
    ? [...elevages, { id: 0, nom: 'Toute la ferme', icone: 'barn', ...commun }]
    : elevages;

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
        <View style={styles.hero}>
          <SafeAreaView edges={['top']}>
            <Text style={styles.nomFerme}>Ma ferme</Text>
            <Text style={styles.etiquette}>Solde</Text>
            <View style={styles.montantLigne}>
              <Text style={styles.solde} numberOfLines={1} adjustsFontSizeToFit>
                {signe(solde)}
                {formaterMontant(Math.abs(solde))}
              </Text>
              <Text style={styles.devise}>FCFA</Text>
            </View>

            <View
              style={styles.barre}
              accessible
              accessibilityLabel={`Dépenses ${formaterMontant(totaux.depenses)}, ventes ${formaterMontant(totaux.ventes)} francs CFA`}
            >
              <View style={{ flex: totaux.depenses, backgroundColor: couleurs.indigoVif }} />
              <View style={{ flex: totaux.ventes, backgroundColor: couleurs.feuilleVive }} />
            </View>

            <View style={styles.deux}>
              <View style={styles.colonne}>
                <Text style={styles.petit}>Dépenses</Text>
                <Text style={[styles.valeur, { color: couleurs.indigoVif }]}>
                  {formaterMontant(totaux.depenses)}
                </Text>
                {totaux.investi > 0 && (
                  <Text style={styles.petit}>
                    dont {formaterMontant(totaux.investi)} d’investissement
                  </Text>
                )}
              </View>
              <View style={styles.colonne}>
                <Text style={styles.petit}>Ventes</Text>
                <Text style={[styles.valeur, { color: couleurs.feuilleVive }]}>
                  {formaterMontant(totaux.ventes)}
                </Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.section}>
          <Text style={styles.titreSection}>Par élevage</Text>
          {lignes.map((l) => {
            const net = l.ventes - l.depenses;
            const vide = l.ventes === 0 && l.depenses === 0;
            return (
              <View key={l.id} style={styles.ligneElevage}>
                <View style={styles.pastille}>
                  <IconeAnimal nom={l.icone} taille={22} />
                </View>
                <Text style={styles.nomElevage}>{l.nom}</Text>
                {vide ? (
                  <Text style={styles.vide}>Aucune opération</Text>
                ) : (
                  <Text
                    style={[styles.net, { color: net >= 0 ? couleurs.feuille : couleurs.indigo }]}
                  >
                    {signe(net)}
                    {formaterMontant(Math.abs(net))}
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.titreSection}>Dernières opérations</Text>
          {recentes.length === 0 ? (
            <Text style={styles.invitation}>
              Aucune opération pour le moment. Notez votre première dépense ou vente avec le
              bouton ci-dessous.
            </Text>
          ) : (
            recentes.map((o) => <LigneOperation key={o.id} operation={o} />)
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.zoneBouton}>
        <Pressable
          onPress={() => router.push('/operation')}
          accessibilityRole="button"
          style={styles.nouvelle}
        >
          <IconeAnimal nom="plus" taille={22} couleur="#fff" />
          <Text style={styles.nouvelleTexte}>Nouvelle opération</Text>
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
  nomFerme: {
    fontFamily: police.moyen,
    fontSize: 17,
    color: 'rgba(255,255,255,0.75)',
    marginTop: espaces.s,
  },
  etiquette: {
    fontFamily: police.moyen,
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    marginTop: espaces.l,
  },
  montantLigne: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  solde: {
    flexShrink: 1,
    fontFamily: police.titre,
    fontSize: 56,
    color: '#fff',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  devise: { fontFamily: police.moyen, fontSize: 20, color: 'rgba(255,255,255,0.8)' },
  barre: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginTop: espaces.m,
  },
  deux: { flexDirection: 'row', gap: espaces.l, marginTop: espaces.l },
  colonne: { flex: 1, gap: 2 },
  petit: { fontFamily: police.texte, fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  valeur: { fontFamily: police.titre, fontSize: 22, fontVariant: ['tabular-nums'] },
  section: { paddingHorizontal: espaces.l, marginTop: espaces.xl },
  titreSection: {
    fontFamily: police.titre,
    fontSize: 20,
    color: couleurs.encre,
    marginBottom: espaces.s,
  },
  ligneElevage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  pastille: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: couleurs.brume,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nomElevage: { flex: 1, fontFamily: police.moyen, fontSize: 17, color: couleurs.encre },
  net: { fontFamily: police.titre, fontSize: 17, fontVariant: ['tabular-nums'] },
  vide: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  invitation: { fontFamily: police.texte, fontSize: 16, lineHeight: 24, color: couleurs.doux },
  zoneBouton: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.s,
  },
  nouvelle: {
    minHeight: 56,
    borderRadius: rayons.l,
    backgroundColor: couleurs.encre,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nouvelleTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});