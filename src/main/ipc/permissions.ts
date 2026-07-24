import { ipcMain, systemPreferences, shell } from 'electron';

export function registerPermissionsIpc(): void {
  ipcMain.handle('permissions:getMicrophoneStatus', () => {
    if (process.platform !== 'darwin') return 'granted';
    return systemPreferences.getMediaAccessStatus('microphone');
  });

  ipcMain.handle('permissions:requestMicrophoneAccess', async () => {
    if (process.platform !== 'darwin') return true;
    return systemPreferences.askForMediaAccess('microphone');
  });

  ipcMain.handle('permissions:openMicrophoneSettings', async () => {
    if (process.platform !== 'darwin') return;
    await shell.openExternal(
      'x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone',
    );
  });
}
