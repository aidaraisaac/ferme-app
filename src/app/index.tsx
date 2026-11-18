import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ChoixPeriode from '@/components/ChoixPeriode';
import IconeAnimal from '@/components/IconeAnimal';
import LigneOperation from '@/components/LigneOperation';
import Repartition, { type LigneRepartition } from '@/components/Repartition';
import { trouverCategorie } from '@/constants/categories';
import { couleurs, espaces, rayons } from '@/constants/colors';
import { police } from '@/constants/typo';
import {
  chargerTableauDeBord,
  repartition,
  totauxPeriode,
  type LigneCategorie,
  type LigneElevage,
  type TableauDeBord,
  type TotauxPeriode,
} from '@/db/requetes';
import { formaterMontant, signe } from '@/utils/format';
import { bornes, nomPeriode, type Periode } from '@/utils/periode';

// Mettez false pour que le bénéfice compte aussi l’investissement.
const SANS_INVESTISSEMENT = true;

type Onglet = 'dep' | 'rev' | 'ben';
type Bilan = { onglet: Onglet; totaux: TotauxPeriode; lignes: LigneCategorie[] };
type Vue = {
  montant: number;
  notes: string[];
  titreListe: string;
  couleur: string;
  pourcent: boolean;
  vide: string;
  lignes: LigneRepartition[];
};

const ONGLETS: { cle: Onglet; nom: string }[] = [
  { cle: 'dep', nom: 'Dépenses' },
  { cle: 'rev', nom: 'Revenus' },
  { cle: 'ben', nom: 'Bénéfice' },
];

const TITRES_PERIODE: Record<Onglet, string> = {
  dep: 'Période des dépenses',
  rev: 'Période des revenus',
  ben: 'Période du bénéfice',
};

function construire(onglet: Onglet, b: Bilan): Vue {
  const t = b.totaux;

  if (onglet === 'ben') {
    const horsInvestissement = t.depenses - t.investi;
    const apres = t.ventes - t.depenses;
    const lignes: LigneRepartition[] = [
      { cle: 'rev', nom: 'Revenus', montant: t.ventes, couleur: couleurs.feuille },
      {
        cle: 'dep',
        nom: SANS_INVESTISSEMENT ? 'Dépenses hors investissement' : 'Dépenses',
        montant: SANS_INVESTISSEMENT ? horsInvestissement : t.depenses,
        couleur: couleurs.indigo,
      },
    ];
    if (SANS_INVESTISSEMENT && t.investi > 0) {
      lignes.push({ cle: 'inv', nom: 'Investissement', montant: t.investi, couleur: couleurs.indigoVif });
    }
    return {
      montant: SANS_INVESTISSEMENT ? t.ventes - horsInvestissement : apres,
      notes: SANS_INVESTISSEMENT
        ? [
            'Revenus moins dépenses, hors investissement',
            ...(t.investi > 0
              ? [`Après investissement : ${signe(apres)}${formaterMontant(Math.abs(apres))} FCFA`]
              : []),
          ]
        : ['Revenus moins toutes les dépenses'],
      titreListe: 'Revenus et dépenses',
      couleur: couleurs.feuille,
      pourcent: false,
      vide: t.ventes === 0 && t.depenses === 0 ? 'Aucune opération sur cette période.' : '',
      lignes,
    };
  }

  const depense = onglet === 'dep';
  return {
    montant: depense ? t.depenses : t.ventes,
    notes: depense && t.investi > 0 ? [`dont ${formaterMontant(t.investi)} d’investissement`] : [],
    titreListe: depense ? 'Où va l’argent' : 'D’où vient l’argent',
    couleur: depense ? couleurs.indigo : couleurs.feuille,
    pourcent: true,
    vide:
      b.lignes.length === 0
        ? depense
          ? 'Aucune dépense sur cette période.'
          : 'Aucun revenu sur cette période.'
        : '',
    lignes: b.lignes.map((l) => ({
      cle: l.categorie,
      nom: trouverCategorie(depense ? 'depense' : 'vente', l.categorie)?.nom ?? l.categorie,
      montant: l.montant,
    })),
  };
}

export default function Accueil() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [donnees, setDonnees] = useState<TableauDeBord | null>(null);
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const [onglet, setOnglet] = useState<Onglet>('dep');
  const [pDep, setPDep] = useState<Periode>({ cle: 'mois' });
  const [pRev, setPRev] = useState<Periode>({ cle: 'mois' });
  const [pBen, setPBen] = useState<Periode>({ cle: 'mois' });
  const [selection, setSelection] = useState(false);

  const periode = onglet === 'dep' ? pDep : onglet === 'rev' ? pRev : pBen;

  useFocusEffect(
    useCallback(() => {
      const b = bornes(periode);
      const liste =
        onglet === 'ben'
          ? Promise.resolve<LigneCategorie[]>([])
          : repartition(db, onglet === 'dep' ? 'depense' : 'vente', b.debut, b.fin);
      Promise.all([chargerTableauDeBord(db), totauxPeriode(db, b.debut, b.fin), liste]).then(
        ([d, totaux, lignes]) => {
          setDonnees(d);
          setBilan({ onglet, totaux, lignes });
        }
      );
    }, [db, onglet, periode])
  );

  if (donnees === null) return null;
  if (donnees.elevages.length === 0) return <Redirect href="/bienvenue" />;

  const { elevages, commun, recentes } = donnees;
  const lignesElevages: LigneElevage[] = commun
    ? [...elevages, { id: 0, nom: 'Toute la ferme', icone: 'barn', effectif: 0, ...commun }]
    : elevages;

  const vue = bilan && bilan.onglet === onglet ? construire(onglet, bilan) : null;

  function choisir(p: Periode) {
    if (onglet === 'dep') setPDep(p);
    if (onglet === 'rev') setPRev(p);
    if (onglet === 'ben') setPBen(p);
    setSelection(false);
  }

  return (
    <View style={styles.ecran}>
      <ScrollView contentContainerStyle={styles.defilement}>
        <SafeAreaView edges={['top']}>
          <Text style={styles.nomFerme}>Ma ferme</Text>
        </SafeAreaView>

        <View style={styles.onglets} accessibilityRole="tablist">
          {ONGLETS.map((o) => {
            const actif = onglet === o.cle;
            return (
              <Pressable
                key={o.cle}
                onPress={() => setOnglet(o.cle)}
                accessibilityRole="tab"
                accessibilityState={{ selected: actif }}
                style={[styles.onglet, actif && styles.ongletActif]}
              >
                <Text style={[styles.ongletTexte, actif && styles.ongletTexteActif]}>{o.nom}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.bilan}>
          <Pressable
            onPress={() => setSelection(true)}
            accessibilityRole="button"
            accessibilityLabel={`Période : ${nomPeriode(periode)}. Changer la période`}
            style={styles.pilule}
          >
            <Text style={styles.piluleTexte}>{nomPeriode(periode)}</Text>
            <IconeAnimal nom="chevron-down" taille={18} couleur={couleurs.doux} />
          </Pressable>

          {vue && (
            <>
              <View style={styles.montantLigne}>
                <Text style={styles.chiffre} numberOfLines={1} adjustsFontSizeToFit>
                  {vue.montant < 0 ? '− ' : ''}
                  {formaterMontant(Math.abs(vue.montant))}
                </Text>
                <Text style={styles.devise}>FCFA</Text>
              </View>
              {vue.notes.map((n) => (
                <Text key={n} style={styles.note}>
                  {n}
                </Text>
              ))}

              <Text style={styles.titreListe}>{vue.titreListe}</Text>
              {vue.vide !== '' ? (
                <Text style={styles.invitation}>{vue.vide}</Text>
              ) : (
                <Repartition lignes={vue.lignes} couleur={vue.couleur} pourcent={vue.pourcent} />
              )}
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.titreSection}>Par élevage</Text>
          {lignesElevages.map((l) => {
            const net = l.ventes - l.depenses;
            const vide = l.ventes === 0 && l.depenses === 0;
            const ouvrable = l.id !== 0;
            return (
              <Pressable
                key={l.id}
                disabled={!ouvrable}
                onPress={() =>
                  router.push({ pathname: '/elevage/[id]', params: { id: String(l.id) } })
                }
                accessibilityRole={ouvrable ? 'button' : undefined}
                style={styles.ligneElevage}
              >
                <View style={styles.pastille}>
                  <IconeAnimal nom={l.icone} taille={22} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nomElevage}>{l.nom}</Text>
                  {ouvrable && (
                    <Text style={styles.effectif}>
                      {l.effectif} {l.effectif > 1 ? 'animaux' : 'animal'}
                    </Text>
                  )}
                </View>
                {vide ? (
                  <Text style={styles.vide}>Aucune opération</Text>
                ) : (
                  <Text
                    style={[styles.net, { color: net >= 0 ? couleurs.feuille : couleurs.indigo }]}
                  >
                    {signe(net)}
                    {formaterMontant(Math.abs(net))}
                  </Text>
                )}
                {ouvrable ? (
                  <IconeAnimal nom="chevron-right" taille={22} couleur={couleurs.doux} />
                ) : (
                  <View style={{ width: 22 }} />
                )}
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => router.push('/ajouter')}
            accessibilityRole="button"
            style={styles.ajouterElevage}
          >
            <IconeAnimal nom="plus" taille={22} couleur={couleurs.feuille} />
            <Text style={styles.ajouterTexte}>Ajouter un élevage</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.enteteSection}>
            <Text style={[styles.titreSection, { marginBottom: 0 }]}>Dernières opérations</Text>
            {recentes.length > 0 && (
              <Pressable
                onPress={() => router.push('/operations')}
                accessibilityRole="button"
                hitSlop={10}
              >
                <Text style={styles.toutVoir}>Tout voir</Text>
              </Pressable>
            )}
          </View>
          {recentes.length === 0 ? (
            <Text style={styles.invitation}>
              Aucune opération pour le moment. Notez votre première dépense ou vente avec le
              bouton ci-dessous.
            </Text>
          ) : (
            recentes.map((o) => <LigneOperation key={o.id} operation={o} />)
          )}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.zoneBouton}>
        <Pressable
          onPress={() => router.push('/operation')}
          accessibilityRole="button"
          style={styles.nouvelle}
        >
          <IconeAnimal nom="plus" taille={22} couleur="#fff" />
          <Text style={styles.nouvelleTexte}>Nouvelle opération</Text>
        </Pressable>
      </SafeAreaView>

      {selection && (
        <ChoixPeriode
          titre={TITRES_PERIODE[onglet]}
          periode={periode}
          onChoisir={choisir}
          onFermer={() => setSelection(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: couleurs.fond },
  defilement: { paddingBottom: 120 },
  nomFerme: {
    fontFamily: police.titre,
    fontSize: 28,
    color: couleurs.encre,
    paddingHorizontal: espaces.l,
    paddingTop: espaces.m,
    paddingBottom: espaces.m,
  },
  onglets: {
    flexDirection: 'row',
    gap: espaces.l,
    paddingHorizontal: espaces.l,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  onglet: {
    minHeight: 48,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  ongletActif: { borderBottomColor: couleurs.encre },
  ongletTexte: { fontFamily: police.moyen, fontSize: 17, color: couleurs.doux },
  ongletTexteActif: { fontFamily: police.titre, color: couleurs.encre },
  bilan: { paddingHorizontal: espaces.l, paddingTop: espaces.l },
  pilule: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: couleurs.trait,
    backgroundColor: couleurs.surface,
  },
  piluleTexte: { fontFamily: police.moyen, fontSize: 14, color: couleurs.encre },
  montantLigne: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: espaces.m },
  chiffre: {
    flexShrink: 1,
    fontFamily: police.titre,
    fontSize: 48,
    color: couleurs.encre,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  devise: { fontFamily: police.moyen, fontSize: 18, color: couleurs.doux },
  note: { fontFamily: police.texte, fontSize: 15, color: couleurs.doux, marginTop: 2 },
  titreListe: {
    fontFamily: police.titre,
    fontSize: 18,
    color: couleurs.encre,
    marginTop: espaces.xl,
    marginBottom: espaces.m,
  },
  section: { paddingHorizontal: espaces.l, marginTop: espaces.xl },
  titreSection: {
    fontFamily: police.titre,
    fontSize: 20,
    color: couleurs.encre,
    marginBottom: espaces.s,
  },
  enteteSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: espaces.s,
  },
  toutVoir: { fontFamily: police.moyen, fontSize: 15, color: couleurs.feuille },
  ligneElevage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 64,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.trait,
  },
  pastille: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: couleurs.brume,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nomElevage: { fontFamily: police.moyen, fontSize: 17, color: couleurs.encre },
  effectif: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  net: { fontFamily: police.titre, fontSize: 17, fontVariant: ['tabular-nums'] },
  vide: { fontFamily: police.texte, fontSize: 14, color: couleurs.doux },
  ajouterElevage: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 },
  ajouterTexte: { fontFamily: police.moyen, fontSize: 17, color: couleurs.feuille },
  invitation: { fontFamily: police.texte, fontSize: 16, lineHeight: 24, color: couleurs.doux },
  zoneBouton: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: espaces.l,
    paddingBottom: espaces.s,
  },
  nouvelle: {
    minHeight: 56,
    borderRadius: rayons.l,
    backgroundColor: couleurs.encre,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nouvelleTexte: { fontFamily: police.titre, fontSize: 17, color: '#fff' },
});