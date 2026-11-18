import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import Champ from '@/components/Champ';
import IconeAnimal from '@/components/IconeAnimal';
import Puce from '@/components/Puce';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { especes, type Espece } from '@/constants/especes';
import { police } from '@/constants/typo';

const MOTS = ['Mise bas', 'Éclosion', 'Naissance'];

type Props = {
  titre: string;
  sousTitre: string;
  existants: string[];
  bouton: string;
  onFermer?: () => void;
  onTermine: () => void;
};

export default function ChoixElevages({
  titre,
  sousTitre,
  existants,
  bouton,
  onFermer,
  onTermine,
}: Props) {
  const db = useSQLiteContext();
  const [choisis, setChoisis] = useState<string[]>([]);
  const [autre, setAutre] = useState('');
  const [mot, setMot] = useState('Naissance');
  const [tente, setTente] = useState(false);
  const [enCours, setEnCours] = useState(false);

  const pris = existants.map((n) => n.toLowerCase());
  const disponibles = especes.filter((e) => !pris.includes(e.nom.toLowerCase()));
  const nomAutre = autre.trim();
  const doublon = nomAutre !== '' && pris.includes(nomAutre.toLowerCase());
  const aucun = choisis.length === 0 && nomAutre === '';

  function basculer(nom: string) {
    setChoisis((actuel) =>
      actuel.includes(nom) ? actuel.filter((n) => n !== nom) : [...actuel, nom]
    );
  }

  async function valider() {
    setTente(true);
    if (aucun || doublon || enCours) return;
    setEnCours(true);

    const liste: Espece[] = disponibles.filter((e) => choisis.includes(e.nom));
    if (nomAutre) liste.push({ nom: nomAutre, icone: 'paw', motNaissance: mot });

    await db.withTransactionAsync(async () => {
      for (const e of liste) {
        await db.runAsync(
          'INSERT INTO elevages (nom, icone, mot_naissance) VALUES (?, ?, ?)',
          [e.nom, e.icone, e.motNaissance]
        );
      }
    });
    onTermine();
  }

  return (
    <KeyboardAvoidingView
      style={styles.ecran}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.entete}>
        <SafeAreaView edges={['top']}>
          {onFermer ? (
            <Pressable
              onPress={onFermer}
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              style={styles.fermer}
            >
              <IconeAnimal nom="close" taille={26} couleur="#fff" />
            </Pressable>
          ) : (
            <View style={styles.fermer} />
          )}
          <Text style={styles.titre}>{titre}</Text>
          <Text style={styles.sousTitre}>{sousTitre}</Text>
        </SafeAreaView>
      </View>

      <ScrollView contentContainerStyle={styles.corps} keyboardShouldPersistTaps="handled">
        {disponibles.length > 0 ? (
          <View style={styles.groupe}>
            <Text style={styles.label}>Dans la liste</Text>
            <View style={styles.grille}>
              {disponibles.map((e) => (
                <Puce
                  key={e.nom}
                  nom={e.nom}
                  icone={e.icone}
                  actif={choisis.includes(e.nom)}
                  couleur={couleurs.feuille}
                  onPress={() => basculer(e.nom)}
                />
              ))}
            </View>
          </View>
        ) : (
          <Text style={styles.info}>
            Tous les animaux de la liste sont déjà dans votre ferme. Saisissez un autre animal
            ci-dessous.
          </Text>
        )}

        <Champ
          label="Un autre animal ?"
          value={autre}
          onChangeText={setAutre}
          placeholder="Ex : cobayes, dindons…"
          erreur={doublon ? 'Cet élevage existe déjà dans votre ferme.' : undefined}
        />

        {nomAutre !== '' && (
          <View style={styles.groupe}>
            <Text style={styles.label}>Comment appelle-t-on la naissance ?</Text>
            <View style={styles.grille}>
              {MOTS.map((m) => (
                <Puce
                  key={m}
                  nom={m}
                  actif={mot === m}
                  couleur={couleurs.feuille}
                  onPress={() => setMot(m)}
                />
              ))}
            </View>
          </View>
        )}

        {tente && aucun && <Text style={styles.erreur}>Choisissez au moins un animal.</Text>}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.pied}>
        <Pressable
          onPress={valider}
          disabled={enCours}
          accessibilityRole="button"
          style={({ pressed }) => [styles.bouton, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.boutonTexte}>{bouton}</Text>
        </Pressable>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: {
    backgroundColor: couleurs.feuille,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.l,
  },
  fermer: {
    width: 44,
    height: 44,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titre: { fontFamily: police.titre, fontSize: 32, color: '#fff', marginTop: espaces.s },
  sousTitre: {
    fontFamily: police.texte,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
  },
  corps: { padding: espaces.l, gap: espaces.l },
  groupe: { gap: 10 },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  info: { fontFamily: police.texte, fontSize: 16, lineHeight: 24, color: couleurs.doux },
  erreur: { fontFamily: police.texte, fontSize: 14, color: '#B3261E' },
  pied: {
    paddingHorizontal: espaces.m,
    paddingTop: espaces.m,
    backgroundColor: couleurs.fond,
    borderTopWidth: 1,
    borderTopColor: couleurs.trait,
  },
  bouton: {
    minHeight: 56,
    borderRadius: rayons.l,
    backgroundColor: couleurs.feuille,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boutonTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});