import { registerVaultIpc } from './vault';
import { registerMeetingsIpc } from './meetings';
import { registerFoldersIpc } from './folders';
import { registerRecordingIpc } from './recording';
import { registerSettingsIpc } from './settings';

export function registerIpcHandlers(): void {
  registerVaultIpc();
  registerMeetingsIpc();
  registerFoldersIpc();
  registerRecordingIpc();
  registerSettingsIpc();
}
