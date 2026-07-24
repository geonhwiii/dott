import { ipcMain } from 'electron';
import { hasOpenAiKey, setOpenAiKey } from '../settings/openaiKey';

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:hasOpenAiKey', () => {
    return hasOpenAiKey();
  });

  ipcMain.handle('settings:setOpenAiKey', (_event, key: string) => {
    setOpenAiKey(key);
  });
}
