import { type SQLiteDatabase } from 'expo-sqlite';

const VERSION_ACTUELLE = 2;

export async function migrerBase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const ligne = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const version = ligne?.user_version ?? 0;
  if (version >= VERSION_ACTUELLE) return;

  if (version === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE elevages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        icone TEXT NOT NULL DEFAULT 'paw',
        mot_naissance TEXT NOT NULL DEFAULT 'Naissance'
      );

      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        elevage_id INTEGER REFERENCES elevages(id) ON DELETE SET NULL,
        sens TEXT NOT NULL CHECK (sens IN ('depense', 'vente')),
        categorie TEXT NOT NULL,
        libelle TEXT NOT NULL,
        quantite REAL NOT NULL DEFAULT 1,
        prix_unitaire REAL NOT NULL,
        date TEXT NOT NULL,
        note TEXT
      );

      CREATE TABLE evenements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        elevage_id INTEGER NOT NULL REFERENCES elevages(id) ON DELETE CASCADE,
        type TEXT NOT NULL CHECK (type IN ('arrivee', 'naissance', 'perte', 'vente', 'sortie')),
        nombre INTEGER NOT NULL,
        date TEXT NOT NULL,
        note TEXT
      );
    `);
  }

  if (version === 1) {
  await db.execAsync(`
    ALTER TABLE elevages RENAME COLUMN emoji TO icone;
    UPDATE elevages SET icone = 'paw';
  `);
}

  await db.execAsync(`PRAGMA user_version = ${VERSION_ACTUELLE}`);
}