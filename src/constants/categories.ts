export type Categorie = { cle: string; nom: string; icone: string };

export const categoriesDepense: Categorie[] = [
  { cle: 'investissement', nom: 'Investissement', icone: 'warehouse' },
  { cle: 'animaux', nom: 'Achat d’animaux', icone: 'paw' },
  { cle: 'aliment', nom: 'Aliment', icone: 'grain' },
  { cle: 'sante', nom: 'Santé', icone: 'medical-bag' },
  { cle: 'materiel', nom: 'Matériel', icone: 'wrench' },
  { cle: 'eau-energie', nom: 'Eau et énergie', icone: 'water' },
  { cle: 'main-oeuvre', nom: 'Main-d’œuvre', icone: 'account-hard-hat' },
  { cle: 'autre', nom: 'Autre', icone: 'dots-horizontal' },
];

export const categoriesVente: Categorie[] = [
  { cle: 'oeufs', nom: 'Œufs', icone: 'egg' },
  { cle: 'animaux', nom: 'Animaux', icone: 'paw' },
  { cle: 'fumier', nom: 'Fumier', icone: 'sprout' },
  { cle: 'autre', nom: 'Autre', icone: 'dots-horizontal' },
];

export function trouverCategorie(sens: string, cle: string): Categorie | undefined {
  const liste = sens === 'vente' ? categoriesVente : categoriesDepense;
  return liste.find((c) => c.cle === cle);
}