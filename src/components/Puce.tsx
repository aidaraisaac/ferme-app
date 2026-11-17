import { Pressable, Text, StyleSheet } from 'react-native';
import IconeAnimal from '@/components/IconeAnimal';
import { couleurs, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';

type Props = {
  nom: string;
  icone?: string;
  actif: boolean;
  couleur: string;
  onPress: () => void;
};

export default function Puce({ nom, icone, actif, couleur, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: actif }}
      style={[styles.puce, actif && { backgroundColor: couleur, borderColor: couleur }]}
    >
      {icone && (
        <IconeAnimal nom={icone} taille={20} couleur={actif ? '#fff' : couleurs.doux} />
      )}
      <Text style={[styles.texte, actif && { color: '#fff' }]}>{nom}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  puce: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: rayons.l,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  texte: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
});