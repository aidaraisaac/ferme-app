import { View, Text, StyleSheet } from 'react-native';
import Puce from '@/components/Puce';
import SelecteurDate from '@/components/SelecteurDate';
import { couleurs } from '@/constants/colors';
import { police } from '@/constants/typo';
import { dateIso } from '@/utils/format';

type Props = { valeur: string; onChange: (iso: string) => void; couleur: string };

export default function ChampDate({ valeur, onChange, couleur }: Props) {
  return (
    <View style={styles.groupe}>
      <Text style={styles.label}>Date</Text>
      <View style={styles.grille}>
        <Puce
          nom="Aujourd’hui"
          actif={valeur === dateIso(0)}
          couleur={couleur}
          onPress={() => onChange(dateIso(0))}
        />
        <Puce
          nom="Hier"
          actif={valeur === dateIso(1)}
          couleur={couleur}
          onPress={() => onChange(dateIso(1))}
        />
      </View>
      <SelecteurDate label="Date choisie" valeur={valeur} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  groupe: { gap: 10 },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});