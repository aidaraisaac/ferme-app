import { View, Text, StyleSheet } from 'react-native';
import { couleurs } from '@/constants/colors';
import { police } from '@/constants/typo';
import { formaterMontant } from '@/utils/format';

export type LigneRepartition = { cle: string; nom: string; montant: number; couleur?: string };

type Props = {
  lignes: LigneRepartition[];
  couleur: string;
  pourcent?: boolean;
};

export default function Repartition({ lignes, couleur, pourcent = false }: Props) {
  const max = Math.max(...lignes.map((l) => l.montant), 1);
  const somme = lignes.reduce((s, l) => s + l.montant, 0);

  return (
    <View style={styles.liste}>
      {lignes.map((l) => {
        const largeur = l.montant > 0 ? Math.max((l.montant / max) * 100, 2) : 0;
        return (
          <View key={l.cle} style={styles.ligne}>
            <View style={styles.texte}>
              <Text style={styles.nom}>{l.nom}</Text>
              <Text style={styles.montant}>
                {formaterMontant(l.montant)}
                {pourcent && somme > 0 ? (
                  <Text style={styles.pct}>{`   ${Math.round((l.montant / somme) * 100)} %`}</Text>
                ) : null}
              </Text>
            </View>
            <View style={styles.piste}>
              <View
                style={[
                  styles.barre,
                  { width: `${largeur}%`, backgroundColor: l.couleur ?? couleur },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: 18 },
  ligne: { gap: 8 },
  texte: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  nom: { fontFamily: police.texte, fontSize: 16, color: couleurs.encre },
  montant: { fontFamily: police.moyen, fontSize: 16, color: couleurs.encre, fontVariant: ['tabular-nums'] },
  pct: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  piste: { height: 6, borderRadius: 3, backgroundColor: couleurs.brume, overflow: 'hidden' },
  barre: { height: 6, borderRadius: 3 },
});