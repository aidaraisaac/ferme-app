import { type SQLiteDatabase } from 'expo-sqlite';

const MONTANT = 'quantite * prix_unitaire';
const VENTES = `COALESCE(SUM(CASE WHEN sens = 'vente' THEN ${MONTANT} END), 0)`;
const DEPENSES = `COALESCE(SUM(CASE WHEN sens = 'depense' THEN ${MONTANT} END), 0)`;
const EFFECTIF = `COALESCE(SUM(CASE WHEN type IN ('arrivee', 'naissance') THEN nombre ELSE -nombre END), 0)`;

export type Montants = { ventes: number; depenses: number };
export type LigneElevage = Montants & { id: number; nom: string; icone: string; effectif: number };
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
    `SELECT e.id, e.nom, e.icone, ${VENTES} AS ventes, ${DEPENSES} AS depenses,
            (SELECT ${EFFECTIF} FROM evenements WHERE elevage_id = e.id) AS effectif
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

export type Elevage = {
  id: number;
  nom: string;
  icone: string;
  motNaissance: string;
  effectif: number;
};

export async function lireElevage(db: SQLiteDatabase, id: number): Promise<Elevage | null> {
  return db.getFirstAsync<Elevage>(
    `SELECT e.id, e.nom, e.icone, e.mot_naissance AS motNaissance,
            (SELECT ${EFFECTIF} FROM evenements WHERE elevage_id = e.id) AS effectif
     FROM elevages e
     WHERE e.id = ?`,
    [id]
  );
}

export type LigneEvenement = {
  id: number;
  type: string;
  nombre: number;
  date: string;
  note: string | null;
};

export type Fiche = {
  elevage: Elevage;
  naissances: number;
  pertes: number;
  tauxPerte: number;
  historique: LigneEvenement[];
};

export async function chargerFiche(db: SQLiteDatabase, id: number): Promise<Fiche | null> {
  const elevage = await lireElevage(db, id);
  if (!elevage) return null;

  const stats = await db.getFirstAsync<{ naissances: number; pertes: number; entrees: number }>(
    `SELECT COALESCE(SUM(CASE WHEN type = 'naissance' THEN nombre END), 0) AS naissances,
            COALESCE(SUM(CASE WHEN type = 'perte' THEN nombre END), 0) AS pertes,
            COALESCE(SUM(CASE WHEN type IN ('arrivee', 'naissance') THEN nombre END), 0) AS entrees
     FROM evenements
     WHERE elevage_id = ?`,
    [id]
  );
  const historique = await db.getAllAsync<LigneEvenement>(
    `SELECT id, type, nombre, date, note
     FROM evenements
     WHERE elevage_id = ?
     ORDER BY date DESC, id DESC
     LIMIT 50`,
    [id]
  );

  const pertes = stats?.pertes ?? 0;
  const entrees = stats?.entrees ?? 0;
  return {
    elevage,
    naissances: stats?.naissances ?? 0,
    pertes,
    tauxPerte: entrees > 0 ? Math.round((pertes / entrees) * 100) : 0,
    historique,
  };
}

export async function chargerOperations(
  db: SQLiteDatabase,
  sens: 'tout' | 'depense' | 'vente'
): Promise<Operation[]> {
  return db.getAllAsync<Operation>(
    `SELECT id, sens, categorie, libelle, ${MONTANT} AS montant, date
     FROM transactions
     WHERE (? = 'tout' OR sens = ?)
     ORDER BY date DESC, id DESC`,
    [sens, sens]
  );
}

export async function supprimerOperation(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
}

export type TotauxPeriode = { ventes: number; depenses: number; investi: number };

export async function totauxPeriode(
  db: SQLiteDatabase,
  debut: string | null,
  fin: string | null
): Promise<TotauxPeriode> {
  const ligne = await db.getFirstAsync<TotauxPeriode>(
    `SELECT ${VENTES} AS ventes,
            ${DEPENSES} AS depenses,
            COALESCE(SUM(CASE WHEN sens = 'depense' AND categorie = 'investissement'
                              THEN ${MONTANT} END), 0) AS investi
     FROM transactions
     WHERE (? IS NULL OR date >= ?) AND (? IS NULL OR date <= ?)`,
    [debut, debut, fin, fin]
  );
  return ligne ?? { ventes: 0, depenses: 0, investi: 0 };
}

export type LigneCategorie = { categorie: string; montant: number };

export async function repartition(
  db: SQLiteDatabase,
  sens: 'depense' | 'vente',
  debut: string | null,
  fin: string | null
): Promise<LigneCategorie[]> {
  return db.getAllAsync<LigneCategorie>(
    `SELECT categorie, SUM(${MONTANT}) AS montant
     FROM transactions
     WHERE sens = ? AND (? IS NULL OR date >= ?) AND (? IS NULL OR date <= ?)
     GROUP BY categorie
     ORDER BY montant DESC`,
    [sens, debut, debut, fin, fin]
  );
}