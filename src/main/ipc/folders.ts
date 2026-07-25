import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import { listFolders, createFolder, renameFolder, deleteFolder } from '../db/folders';

export function registerFoldersIpc(): void {
  ipcMain.handle('folders:list', () => {
    if (!getVaultPath()) return [];
    return listFolders();
  });

  ipcMain.handle('folders:create', (_event, name: string) => {
    return createFolder(name);
  });

  ipcMain.handle('folders:rename', (_event, input: { folderId: string; name: string }) => {
    renameFolder(input.folderId, input.name);
  });

  ipcMain.handle('folders:delete', (_event, folderId: string) => {
    deleteFolder(folderId);
  });
}
