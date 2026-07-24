import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import { listFolders } from '../db/folders';

export function registerFoldersIpc(): void {
  ipcMain.handle('folders:list', () => {
    if (!getVaultPath()) return [];
    return listFolders();
  });
}
