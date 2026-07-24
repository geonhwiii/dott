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
