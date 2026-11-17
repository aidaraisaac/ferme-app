import { View, Text, StyleSheet } from 'react-native';
import IconeAnimal from '@/components/IconeAnimal';
import { trouverCategorie } from '@/constants/categories';
import { couleurs, espaces } from '@/constants/colors';
import { police } from '@/constants/typo';
import type { Operation } from '@/db/requetes';
import { formaterMontant, libelleDate } from '@/utils/format';

export default function LigneOperation({ operation: o }: { operation: Operation }) {
  const vente = o.sens === 'vente';
  const couleur = vente ? couleurs.feuille : couleurs.indigo;
  const categorie = trouverCategorie(o.sens, o.categorie);

  return (
    <View style={styles.ligne}>
      <View
        style={[
          styles.pastille,
          { backgroundColor: vente ? couleurs.feuilleClair : couleurs.indigoClair },
        ]}
      >
        <IconeAnimal nom={categorie?.icone ?? 'dots-horizontal'} taille={22} couleur={couleur} />
      </View>
      <View style={styles.texte}>
        <Text style={styles.libelle} numberOfLines={1}>
          {o.libelle}
        </Text>
        <Text style={styles.date}>{libelleDate(o.date)}</Text>
      </View>
      <Text style={[styles.montant, { color: couleur }]}>
        {vente ? '+' : '−'} {formaterMontant(o.montant)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  pastille: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  texte: { flex: 1 },
  libelle: { fontFamily: police.moyen, fontSize: 17, color: couleurs.encre },
  date: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  montant: { fontFamily: police.titre, fontSize: 17, fontVariant: ['tabular-nums'] },
});