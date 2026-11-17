import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Bouton from '@/components/Bouton';
import { especes, type Espece } from '@/constants/especes';
import { couleurs, espaces, rayons } from '@/constants/colors';
import IconeAnimal from '@/components/IconeAnimal';

export default function Bienvenue() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [autre, setAutre] = useState('');
  const [message, setMessage] = useState('');

  function basculer(nom: string) {
    setChoisis((actuel) =>
      actuel.includes(nom) ? actuel.filter((n) => n !== nom) : [...actuel, nom]
    );
  }

  async function valider() {
    const liste: Espece[] = especes.filter((e) => choisis.includes(e.nom));
    const nomAutre = autre.trim();
    if (nomAutre) {
      liste.push({ nom: nomAutre, icone: 'paw', motNaissance: 'Naissance' });
    }
    if (liste.length === 0) {
      setMessage('Choisissez au moins un animal.');
      return;
    }

    await db.withTransactionAsync(async () => {
      for (const e of liste) {
        await db.runAsync(
  'INSERT INTO elevages (nom, icone, mot_naissance) VALUES (?, ?, ?)',
  [e.nom, e.icone, e.motNaissance]
);
      }
    });
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <Text style={styles.titre}>Qu'élevez-vous ?</Text>
        <Text style={styles.sous}>Choisissez un ou plusieurs animaux.</Text>

        <View style={styles.grille}>
          {especes.map((e) => {
            const actif = choisis.includes(e.nom);
            return (
              <Pressable
                key={e.nom}
                onPress={() => basculer(e.nom)}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                style={[styles.puce, actif && styles.puceActive]}
              >
                <IconeAnimal nom={e.icone} taille={22} couleur={actif ? '#fff' : couleurs.vert} />
                <Text style={[styles.puceTexte, actif && { color: '#fff' }]}>{e.nom}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Un autre animal ?</Text>
        <TextInput
          value={autre}
          onChangeText={setAutre}
          placeholder="Ex : Cobayes, Dindons..."
          placeholderTextColor="#7a8a80"
          style={styles.champ}
        />

        {message !== '' && <Text style={styles.erreur}>{message}</Text>}
        <Bouton titre="Commencer" onPress={valider} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  contenu: { padding: espaces.l, gap: espaces.m },
  titre: { fontSize: 30, fontWeight: '800', color: couleurs.vert },
  sous: { fontSize: 16, color: couleurs.texte },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: espaces.s },
  puce: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: rayons.l,
        borderWidth: 2,
        borderColor: couleurs.trait,
        backgroundColor: couleurs.surface,
  },
  puceActive: { backgroundColor: couleurs.vert, borderColor: couleurs.vert },
  puceTexte: { fontSize: 16, color: couleurs.texte },
  label: { fontSize: 16, fontWeight: '600', color: couleurs.texte, marginTop: espaces.m },
  champ: {
    minHeight: 48,
    borderWidth: 2,
    borderColor: couleurs.trait,
    borderRadius: rayons.m,
    paddingHorizontal: espaces.m,
    fontSize: 16,
    backgroundColor: couleurs.surface,
  },
  erreur: { color: couleurs.depense, fontSize: 15 },
});