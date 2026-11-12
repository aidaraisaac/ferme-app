import { Pressable, Text, StyleSheet } from 'react-native';
import { couleurs, rayons, espaces } from '@/constants/colors';

type Props = {
  titre: string;
  onPress: () => void;
  variante?: 'plein' | 'contour';
};

export default function Bouton({ titre, onPress, variante = 'plein' }: Props) {
  const plein = variante === 'plein';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        plein ? styles.plein : styles.contour,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={[styles.texte, { color: plein ? '#fff' : couleurs.vert }]}>
        {titre}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: espaces.l,
    borderRadius: rayons.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plein: { backgroundColor: couleurs.vert },
  contour: { borderWidth: 2, borderColor: couleurs.vert },
  texte: { fontSize: 16, fontWeight: '600' },
});