import { Platform, Pressable, Text, View, StyleSheet } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import IconeAnimal from '@/components/IconeAnimal';
import { couleurs, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';
import { dateIso, depuisDate, libelleDate, versDate } from '@/utils/format';

type Props = {
  label: string;
  valeur: string;
  onChange: (iso: string) => void;
  maximum?: string;
};

export default function SelecteurDate({ label, valeur, onChange, maximum = dateIso(0) }: Props) {
  if (Platform.OS === 'ios') {
    return (
      <View style={styles.rang}>
        <Text style={styles.label}>{label}</Text>
        <DateTimePicker
          value={versDate(valeur)}
          mode="date"
          display="compact"
          locale="fr-FR"
          maximumDate={versDate(maximum)}
          onValueChange={(_, d) => onChange(depuisDate(d))}
        />
      </View>
    );
  }

  function ouvrir() {
    DateTimePickerAndroid.open({
      value: versDate(valeur),
      mode: 'date',
      maximumDate: versDate(maximum),
      onValueChange: (_, d) => onChange(depuisDate(d)),
    });
  }

  return (
    <Pressable
      onPress={ouvrir}
      accessibilityRole="button"
      accessibilityLabel={`${label} : ${libelleDate(valeur)}. Changer la date`}
      style={styles.rang}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valeur}>
        <Text style={styles.texte}>{libelleDate(valeur)}</Text>
        <IconeAnimal nom="calendar-month" taille={22} couleur={couleurs.doux} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rang: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    borderRadius: rayons.m,
    paddingHorizontal: 14,
    backgroundColor: couleurs.surface,
  },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  valeur: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  texte: { fontFamily: police.texte, fontSize: 17, color: couleurs.encre },
});