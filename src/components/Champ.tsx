import { useState } from 'react';
import { View, Text, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { couleurs, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';

type Props = TextInputProps & { label: string; aide?: string; erreur?: string };

export default function Champ({ label, aide, erreur, style, ...reste }: Props) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={styles.bloc}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...reste}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        placeholderTextColor={couleurs.doux}
        style={[styles.champ, focus && styles.focus, !!erreur && styles.invalide, style]}
      />
      {erreur ? (
        <Text style={styles.erreur}>{erreur}</Text>
      ) : aide ? (
        <Text style={styles.aide}>{aide}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 6 },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  champ: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    borderRadius: rayons.m,
    paddingHorizontal: 14,
    fontFamily: police.texte,
    fontSize: 17,
    color: couleurs.encre,
    backgroundColor: couleurs.surface,
  },
  focus: { borderColor: couleurs.encre, borderWidth: 2 },
  invalide: { borderColor: '#B3261E' },
  erreur: { fontFamily: police.texte, fontSize: 14, color: '#B3261E' },
  aide: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
});