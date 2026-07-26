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

export function getFolder(folderId: string): FolderRow | undefined {
  return getDatabase()
    .prepare('SELECT * FROM folders WHERE id = ?')
    .get(folderId) as FolderRow | undefined;
}

export function renameFolder(folderId: string, name: string): void {
  getDatabase().prepare('UPDATE folders SET name = ? WHERE id = ?').run(name, folderId);
}

// meetings.folder_id는 ON DELETE SET NULL이라 폴더를 지워도 미팅은 남는다.
export function deleteFolder(folderId: string): void {
  getDatabase().prepare('DELETE FROM folders WHERE id = ?').run(folderId);
}

export function createFolder(name: string): FolderRow {
  const id = randomUUID();
  const created_at = new Date().toISOString();
  getDatabase()
    .prepare('INSERT INTO folders (id, name, created_at) VALUES (?, ?, ?)')
    .run(id, name, created_at);
  return { id, name, created_at };
}
