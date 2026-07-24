import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import { listFolders, createFolder } from '../db/folders';

export function registerFoldersIpc(): void {
  ipcMain.handle('folders:list', () => {
    if (!getVaultPath()) return [];
    return listFolders();
  });

  ipcMain.handle('folders:create', (_event, name: string) => {
    return createFolder(name);
  });
}
