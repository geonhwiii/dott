import { ipcMain } from 'electron';
import { hasOpenAiKey, setOpenAiKey } from '../settings/openaiKey';
import { getNickname, setNickname } from '../vault/settings';

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:hasOpenAiKey', () => {
    return hasOpenAiKey();
  });

  ipcMain.handle('settings:setOpenAiKey', (_event, key: string) => {
    setOpenAiKey(key);
  });

  ipcMain.handle('settings:getNickname', () => {
    return getNickname();
  });

  ipcMain.handle('settings:setNickname', (_event, nickname: string) => {
    setNickname(nickname);
  });
}
