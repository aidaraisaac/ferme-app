import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Champ from '@/components/Champ';
import IconeAnimal from '@/components/IconeAnimal';
import Puce from '@/components/Puce';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { typesPour, type TypeEvenement } from '@/constants/evenements';
import { police } from '@/constants/typo';
import { lireElevage, type Elevage } from '@/db/requetes';
import { dateIso, lireNombre } from '@/utils/format';
import ChampDate from '@/components/ChampDate';

export default function Evenement() {
  const { elevageId } = useLocalSearchParams<{ elevageId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();

  const [elevage, setElevage] = useState<Elevage | null>(null);
  const [cle, setCle] = useState<TypeEvenement['cle']>('naissance');
  const [nombre, setNombre] = useState('1');
  const [prix, setPrix] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(dateIso(0));
  const [tente, setTente] = useState(false);
  const [enregistre, setEnregistre] = useState(false);

  const augmente = cle === 'arrivee' || cle === 'naissance';
  const mode = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    lireElevage(db, Number(elevageId)).then((e) => {
      setElevage(e);
      if (e && e.effectif === 0) setCle('arrivee');
    });
  }, [db, elevageId]);

  useEffect(() => {
    Animated.timing(mode, {
      toValue: augmente ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [augmente, mode]);

  const fondEntete = mode.interpolate({
    inputRange: [0, 1],
    outputRange: [couleurs.indigo, couleurs.feuille],
  });

  if (!elevage) return null;

  const couleurMode = augmente ? couleurs.feuille : couleurs.indigo;
  const types = typesPour(elevage.motNaissance);
  const type = types.find((t) => t.cle === cle)!;
  const n = Math.floor(lireNombre(nombre));
  const trop = type.signe < 0 && n > elevage.effectif;
  const apres = trop ? elevage.effectif : elevage.effectif + type.signe * n;
  const avecPrix = cle === 'arrivee' || cle === 'vente';
  const p = lireNombre(prix);

  async function enregistrer() {
    setTente(true);
    if (!elevage || n <= 0 || trop) return;
    

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'INSERT INTO evenements (elevage_id, type, nombre, date, note) VALUES (?, ?, ?, ?, ?)',
        [elevage.id, cle, n, date, note.trim() || null]
      );
      if (avecPrix && p > 0) {
        const estVente = cle === 'vente';
        await db.runAsync(
          `INSERT INTO transactions
             (elevage_id, sens, categorie, libelle, quantite, prix_unitaire, date)
           VALUES (?, ?, 'animaux', ?, ?, ?, ?)`,
          [
            elevage.id,
            estVente ? 'vente' : 'depense',
            `${estVente ? 'Vente' : 'Achat'} : ${elevage.nom.toLowerCase()}`,
            n,
            p,
            date,
          ]
        );
      }
    });

    setEnregistre(true);
    setTimeout(() => router.back(), 700);
  }

  return (
    <KeyboardAvoidingView
      style={styles.ecran}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Animated.View style={[styles.entete, { backgroundColor: fondEntete }]}>
        <SafeAreaView edges={['top']}>
          <View style={styles.barre}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              style={styles.fermer}
            >
              <IconeAnimal nom="close" taille={26} couleur="#fff" />
            </Pressable>
            <View style={styles.titreBarre}>
              <IconeAnimal nom={elevage.icone} taille={22} couleur="#fff" />
              <Text style={styles.nomElevage}>{elevage.nom}</Text>
            </View>
            <View style={styles.fermer} />
          </View>

          <View style={styles.montant}>
            <Text style={styles.chiffre} numberOfLines={1} adjustsFontSizeToFit>
              {apres}
            </Text>
            <Text style={styles.unite}>{apres > 1 ? 'animaux' : 'animal'}</Text>
          </View>
          <Text style={styles.calcul}>
            {n > 0 && !trop
              ? `${elevage.effectif} ${type.signe > 0 ? '+' : '−'} ${n}`
              : `Effectif actuel : ${elevage.effectif}`}
          </Text>
        </SafeAreaView>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.corps} keyboardShouldPersistTaps="handled">
        <View style={styles.groupe}>
          <Text style={styles.label}>Que s’est-il passé ?</Text>
          <View style={styles.grille}>
            {types.map((t) => (
              <Puce
                key={t.cle}
                nom={t.nom}
                icone={t.icone}
                actif={cle === t.cle}
                couleur={couleurMode}
                onPress={() => setCle(t.cle)}
              />
            ))}
          </View>
          <Text style={styles.aide}>{type.aide}</Text>
        </View>

        <Champ
          label="Nombre d’animaux"
          value={nombre}
          onChangeText={setNombre}
          keyboardType="number-pad"
          erreur={
            trop
              ? `Il n’y a que ${elevage.effectif} animaux dans cet élevage.`
              : tente && n <= 0
                ? 'Indiquez un nombre.'
                : undefined
          }
        />

        {avecPrix && (
          <Champ
            label="Prix unitaire (FCFA, facultatif)"
            value={prix}
            onChangeText={setPrix}
            keyboardType="number-pad"
            aide="Si vous l’indiquez, l’opération est aussi ajoutée à vos dépenses ou ventes."
          />
        )}

        <ChampDate valeur={date} onChange={setDate} couleur={couleurMode} />
        <Champ
          label="Note (facultatif)"
          value={note}
          onChangeText={setNote}
          placeholder="Ex : portée de la cage 4"
        />
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.pied}>
        <Pressable
          onPress={enregistrer}
          disabled={enregistre}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.enregistrer,
            { backgroundColor: enregistre ? couleurs.oeuf : couleurMode },
            pressed && { opacity: 0.8 },
          ]}
        >
          {enregistre && <IconeAnimal nom="check" taille={22} couleur={couleurs.encre} />}
          <Text style={[styles.enregistrerTexte, enregistre && { color: couleurs.encre }]}>
            {enregistre ? 'Événement enregistré' : 'Enregistrer l’événement'}
          </Text>
        </Pressable>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  entete: { paddingHorizontal: espaces.l, paddingBottom: espaces.l },
  barre: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: espaces.s,
  },
  fermer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  titreBarre: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nomElevage: { fontFamily: police.moyen, fontSize: 17, color: '#fff' },
  montant: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: espaces.l,
  },
  chiffre: {
    flexShrink: 1,
    fontFamily: police.titre,
    fontSize: 64,
    color: '#fff',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  unite: { fontFamily: police.moyen, fontSize: 20, color: 'rgba(255,255,255,0.8)' },
  calcul: {
    fontFamily: police.texte,
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  corps: { padding: espaces.l, gap: espaces.l },
  groupe: { gap: 10 },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  aide: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pied: {
    paddingHorizontal: espaces.m,
    paddingTop: espaces.m,
    backgroundColor: couleurs.fond,
    borderTopWidth: 1,
    borderTopColor: couleurs.trait,
  },
  enregistrer: {
    minHeight: 56,
    borderRadius: rayons.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  enregistrerTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});