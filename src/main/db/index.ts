import path from 'node:path';
import Database from 'better-sqlite3';
import { applySchema } from './schema';

let db: Database.Database | null = null;

export function openDatabase(vaultPath: string): Database.Database {
  db?.close();
  db = new Database(path.join(vaultPath, 'dott.sqlite3'));
  applySchema(db);
  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized — no Vault has been selected yet');
  }
  return db;
}
