import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import { listMeetings, updateMeetingNotes, updateMeetingFolder } from '../db/meetings';

export function registerMeetingsIpc(): void {
  ipcMain.handle('meetings:list', () => {
    if (!getVaultPath()) return [];
    return listMeetings();
  });

  ipcMain.handle('meetings:updateNotes', (_event, input: { meetingId: string; notes: string }) => {
    updateMeetingNotes(input.meetingId, input.notes);
  });

  ipcMain.handle(
    'meetings:updateFolder',
    (_event, input: { meetingId: string; folderId: string | null }) => {
      updateMeetingFolder(input.meetingId, input.folderId);
    },
  );
}
