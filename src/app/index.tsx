import { View, Text, StyleSheet } from 'react-native';
import Bouton from '@/components/Bouton';
import { couleurs, espaces } from '@/constants/colors';

export default function Accueil() {
  return (
    <View style={styles.ecran}>
      <Text style={styles.titre}>Ma ferme</Text>
      <Bouton titre="Test du bouton" onPress={() => console.log('clic')} />
      <Bouton titre="Bouton contour" variante="contour" onPress={() => {}} />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: couleurs.fond,
    padding: espaces.l,
    justifyContent: 'center',
    gap: espaces.m,
  },
  titre: { fontSize: 32, fontWeight: '800', color: couleurs.vert },
});