import { ipcMain, dialog, BrowserWindow } from 'electron';
import { getVaultPath, setVaultPath } from '../vault/settings';
import { openDatabase } from '../db';

export function registerVaultIpc(): void {
  ipcMain.handle('vault:get', () => {
    return { path: getVaultPath() };
  });

  ipcMain.handle('vault:choose', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(window ?? undefined, {
      properties: ['openDirectory', 'createDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { path: getVaultPath() };
    }

    const [vaultPath] = result.filePaths;
    setVaultPath(vaultPath);
    openDatabase(vaultPath);
    return { path: vaultPath };
  });
}
