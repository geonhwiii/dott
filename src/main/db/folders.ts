import { randomUUID } from 'node:crypto';
import { getDatabase } from './index';

export interface FolderRow {
  id: string;
  name: string;
  created_at: string;
}

export function listFolders(): FolderRow[] {
  return getDatabase()
    .prepare('SELECT * FROM folders ORDER BY name ASC')
    .all() as FolderRow[];
}

export function createFolder(name: string): FolderRow {
  const id = randomUUID();
  const created_at = new Date().toISOString();
  getDatabase()
    .prepare('INSERT INTO folders (id, name, created_at) VALUES (?, ?, ?)')
    .run(id, name, created_at);
  return { id, name, created_at };
}
