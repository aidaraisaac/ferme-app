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
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import Champ from '@/components/Champ';
import IconeAnimal from '@/components/IconeAnimal';
import Puce from '@/components/Puce';
import { categoriesDepense, categoriesVente } from '@/constants/categories';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';
import { dateIso, formaterMontant, lireNombre } from '@/utils/format';

type Sens = 'depense' | 'vente';
type Elevage = { id: number; nom: string; icone: string };

export default function Operation() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [sens, setSens] = useState<Sens>('depense');
  const [elevages, setElevages] = useState<Elevage[]>([]);
  const [elevageId, setElevageId] = useState<number | null>(null);
  const [categorie, setCategorie] = useState('');
  const [libelle, setLibelle] = useState('');
  const [quantite, setQuantite] = useState('1');
  const [prix, setPrix] = useState('');
  const [hier, setHier] = useState(false);
  const [tente, setTente] = useState(false);
  const [enregistre, setEnregistre] = useState(false);

  const mode = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    db.getAllAsync<Elevage>('SELECT id, nom, icone FROM elevages ORDER BY id').then(
      setElevages
    );
  }, [db]);

  useEffect(() => {
    Animated.timing(mode, {
      toValue: sens === 'vente' ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [sens, mode]);

  const fondEntete = mode.interpolate({
    inputRange: [0, 1],
    outputRange: [couleurs.indigo, couleurs.feuille],
  });

  const vente = sens === 'vente';
  const couleurMode = vente ? couleurs.feuille : couleurs.indigo;
  const categories = vente ? categoriesVente : categoriesDepense;
  const q = lireNombre(quantite);
  const p = lireNombre(prix);
  const total = q * p;

  function changerSens(nouveau: Sens) {
    setSens(nouveau);
    setCategorie('');
  }

  async function enregistrer() {
    setTente(true);
    if (!categorie || total <= 0) return;
    const nomCategorie = categories.find((c) => c.cle === categorie)?.nom ?? categorie;
    await db.runAsync(
      `INSERT INTO transactions
         (elevage_id, sens, categorie, libelle, quantite, prix_unitaire, date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [elevageId, sens, categorie, libelle.trim() || nomCategorie, q, p, dateIso(hier ? 1 : 0)]
    );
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
            <View style={styles.segment}>
              {(['depense', 'vente'] as Sens[]).map((s) => (
                <Pressable
                  key={s}
                  onPress={() => changerSens(s)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sens === s }}
                  style={[styles.segmentBtn, sens === s && styles.segmentActif]}
                >
                  <Text style={[styles.segmentTexte, sens === s && { color: couleurMode }]}>
                    {s === 'depense' ? 'Dépense' : 'Vente'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.fermer} />
          </View>

          <View style={styles.montant}>
            <Text style={styles.chiffre} numberOfLines={1} adjustsFontSizeToFit>
              {formaterMontant(total)}
            </Text>
            <Text style={styles.devise}>FCFA</Text>
          </View>
          <Text style={styles.calcul}>
            {q > 0 && p > 0
              ? `${String(q).replace('.', ',')} × ${formaterMontant(p)} FCFA`
              : vente
                ? 'Quantité × prix de vente'
                : 'Quantité × prix d’achat'}
          </Text>
        </SafeAreaView>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.corps} keyboardShouldPersistTaps="handled">
        <View style={styles.groupe}>
          <Text style={styles.label}>Pour quel élevage ?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rang}
          >
            <Puce
              nom="Toute la ferme"
              icone="barn"
              actif={elevageId === null}
              couleur={couleurMode}
              onPress={() => setElevageId(null)}
            />
            {elevages.map((e) => (
              <Puce
                key={e.id}
                nom={e.nom}
                icone={e.icone}
                actif={elevageId === e.id}
                couleur={couleurMode}
                onPress={() => setElevageId(e.id)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.groupe}>
          <Text style={styles.label}>Catégorie</Text>
          <View style={styles.grille}>
            {categories.map((c) => (
              <Puce
                key={c.cle}
                nom={c.nom}
                icone={c.icone}
                actif={categorie === c.cle}
                couleur={couleurMode}
                onPress={() => setCategorie(c.cle)}
              />
            ))}
          </View>
          {tente && !categorie && (
            <Text style={styles.erreur}>Choisissez une catégorie.</Text>
          )}
        </View>

        <Champ
          label="Détail (facultatif)"
          value={libelle}
          onChangeText={setLibelle}
          placeholder={vente ? 'Ex : plateaux du marché' : 'Ex : sacs de provende'}
        />

        <View style={styles.rang2}>
          <View style={{ flex: 1 }}>
            <Champ
              label="Quantité"
              value={quantite}
              onChangeText={setQuantite}
              keyboardType="decimal-pad"
              erreur={tente && q <= 0 ? 'Indiquez une quantité.' : undefined}
            />
          </View>
          <View style={{ flex: 1.4 }}>
            <Champ
              label="Prix unitaire (FCFA)"
              value={prix}
              onChangeText={setPrix}
              keyboardType="number-pad"
              erreur={tente && p <= 0 ? 'Indiquez un prix.' : undefined}
            />
          </View>
        </View>

        <View style={styles.groupe}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.grille}>
            <Puce nom="Aujourd’hui" actif={!hier} couleur={couleurMode} onPress={() => setHier(false)} />
            <Puce nom="Hier" actif={hier} couleur={couleurMode} onPress={() => setHier(true)} />
          </View>
        </View>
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
            {enregistre
              ? vente
                ? 'Vente enregistrée'
                : 'Dépense enregistrée'
              : vente
                ? 'Enregistrer la vente'
                : 'Enregistrer la dépense'}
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
  segment: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    padding: 4,
  },
  segmentBtn: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 999,
  },
  segmentActif: { backgroundColor: '#fff' },
  segmentTexte: { fontFamily: police.moyen, fontSize: 15, color: '#fff' },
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
  devise: { fontFamily: police.moyen, fontSize: 20, color: 'rgba(255,255,255,0.8)' },
  calcul: {
    fontFamily: police.texte,
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  corps: { padding: espaces.l, gap: espaces.l },
  groupe: { gap: 10 },
  label: { fontFamily: police.moyen, fontSize: 15, color: couleurs.encre },
  rang: { gap: 8 },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rang2: { flexDirection: 'row', gap: espaces.m },
  erreur: { fontFamily: police.texte, fontSize: 14, color: '#B3261E' },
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