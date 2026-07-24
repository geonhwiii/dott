import { registerVaultIpc } from './vault';
import { registerMeetingsIpc } from './meetings';
import { registerFoldersIpc } from './folders';

export function registerIpcHandlers(): void {
  registerVaultIpc();
  registerMeetingsIpc();
  registerFoldersIpc();
}
