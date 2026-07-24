import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import { listMeetings } from '../db/meetings';

export function registerMeetingsIpc(): void {
  ipcMain.handle('meetings:list', () => {
    if (!getVaultPath()) return [];
    return listMeetings();
  });
}
