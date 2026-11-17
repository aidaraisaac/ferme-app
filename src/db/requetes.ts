import { type SQLiteDatabase } from 'expo-sqlite';

const MONTANT = 'quantite * prix_unitaire';
const VENTES = `COALESCE(SUM(CASE WHEN sens = 'vente' THEN ${MONTANT} END), 0)`;
const DEPENSES = `COALESCE(SUM(CASE WHEN sens = 'depense' THEN ${MONTANT} END), 0)`;

export type Montants = { ventes: number; depenses: number };
export type LigneElevage = Montants & { id: number; nom: string; icone: string };
export type Operation = {
  id: number;
  sens: 'depense' | 'vente';
  categorie: string;
  libelle: string;
  montant: number;
  date: string;
};
export type TableauDeBord = {
  totaux: Montants & { investi: number };
  elevages: LigneElevage[];
  commun: Montants | null;
  recentes: Operation[];
};

export async function chargerTableauDeBord(db: SQLiteDatabase): Promise<TableauDeBord> {
  const totaux = await db.getFirstAsync<Montants & { investi: number }>(
    `SELECT ${VENTES} AS ventes,
            ${DEPENSES} AS depenses,
            COALESCE(SUM(CASE WHEN sens = 'depense' AND categorie = 'investissement'
                              THEN ${MONTANT} END), 0) AS investi
     FROM transactions`
  );

  const elevages = await db.getAllAsync<LigneElevage>(
    `SELECT e.id, e.nom, e.icone, ${VENTES} AS ventes, ${DEPENSES} AS depenses
     FROM elevages e
     LEFT JOIN transactions t ON t.elevage_id = e.id
     GROUP BY e.id
     ORDER BY e.id`
  );

  const commun = await db.getFirstAsync<Montants>(
    `SELECT ${VENTES} AS ventes, ${DEPENSES} AS depenses
     FROM transactions
     WHERE elevage_id IS NULL`
  );

  const recentes = await db.getAllAsync<Operation>(
    `SELECT id, sens, categorie, libelle, ${MONTANT} AS montant, date
     FROM transactions
     ORDER BY date DESC, id DESC
     LIMIT 20`
  );

  return {
    totaux: totaux ?? { ventes: 0, depenses: 0, investi: 0 },
    elevages,
    commun: commun && (commun.ventes || commun.depenses) ? commun : null,
    recentes,
  };
}