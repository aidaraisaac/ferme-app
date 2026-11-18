import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import IconeAnimal from '@/components/IconeAnimal';
import SelecteurDate from '@/components/SelecteurDate';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';
import { depuisDate, dateIso } from '@/utils/format';
import { presets, type Periode } from '@/utils/periode';

type Props = {
  titre: string;
  periode: Periode;
  onChoisir: (p: Periode) => void;
  onFermer: () => void;
};

export default function ChoixPeriode({ titre, periode, onChoisir, onFermer }: Props) {
  const [perso, setPerso] = useState(periode.cle === 'perso');
  const [debut, setDebut] = useState(
    periode.cle === 'perso' && periode.debut
      ? periode.debut
      : depuisDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  );
  const [fin, setFin] = useState(
    periode.cle === 'perso' && periode.fin ? periode.fin : dateIso(0)
  );
  const invalide = debut > fin;

  return (
    <Modal transparent animationType="slide" onRequestClose={onFermer} statusBarTranslucent>
      <View style={styles.fond}>
        <Pressable
          style={styles.voile}
          onPress={onFermer}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
        />
        <SafeAreaView edges={['bottom']} style={styles.feuille}>
          <ScrollView contentContainerStyle={styles.contenu} bounces={false}>
            <View style={styles.poignee} />
            <Text style={styles.titre}>{titre}</Text>

            {presets.map((p) => {
              const actif = periode.cle === p.cle;
              return (
                <Pressable
                  key={p.cle}
                  onPress={() => onChoisir({ cle: p.cle })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: actif }}
                  style={styles.ligne}
                >
                  <Text style={[styles.texte, actif && styles.texteActif]}>{p.nom}</Text>
                  {actif && <IconeAnimal nom="check" taille={22} couleur={couleurs.feuille} />}
                </Pressable>
              );
            })}

            <Pressable
              onPress={() => setPerso((v) => !v)}
              accessibilityRole="button"
              accessibilityState={{ expanded: perso }}
              style={styles.ligne}
            >
              <Text style={[styles.texte, periode.cle === 'perso' && styles.texteActif]}>
                Dates choisies
              </Text>
              <IconeAnimal
                nom={perso ? 'chevron-up' : 'chevron-down'}
                taille={22}
                couleur={couleurs.doux}
              />
            </Pressable>

            {perso && (
              <View style={styles.perso}>
                <SelecteurDate label="Du" valeur={debut} onChange={setDebut} />
                <SelecteurDate label="Au" valeur={fin} onChange={setFin} />
                {invalide && (
                  <Text style={styles.erreur}>
                    La date de début doit être avant la date de fin.
                  </Text>
                )}
                <Pressable
                  onPress={() => onChoisir({ cle: 'perso', debut, fin })}
                  disabled={invalide}
                  accessibilityRole="button"
                  style={[styles.appliquer, invalide && { opacity: 0.4 }]}
                >
                  <Text style={styles.appliquerTexte}>Appliquer la période</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, justifyContent: 'flex-end' },
  voile: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.4)',
},
  feuille: {
    maxHeight: '85%',
    backgroundColor: couleurs.fond,
    borderTopLeftRadius: rayons.l,
    borderTopRightRadius: rayons.l,
  },
  contenu: { paddingHorizontal: espaces.l, paddingBottom: espaces.l },
  poignee: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: couleurs.trait,
    marginTop: espaces.s,
  },
  titre: {
    fontFamily: police.titre,
    fontSize: 20,
    color: couleurs.encre,
    marginTop: espaces.m,
    marginBottom: espaces.s,
  },
  ligne: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  texte: { fontFamily: police.texte, fontSize: 17, color: couleurs.encre },
  texteActif: { fontFamily: police.titre, color: couleurs.feuille },
  perso: { gap: espaces.s, paddingTop: espaces.m },
  erreur: { fontFamily: police.texte, fontSize: 14, color: '#B3261E' },
  appliquer: {
    minHeight: 52,
    borderRadius: rayons.l,
    backgroundColor: couleurs.feuille,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: espaces.s,
  },
  appliquerTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});