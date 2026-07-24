import { ipcMain } from 'electron';
import { listActionItemsForMeeting } from '../db/actionItems';

export function registerActionItemsIpc(): void {
  ipcMain.handle('actionItems:listForMeeting', (_event, meetingId: string) => {
    return listActionItemsForMeeting(meetingId);
  });
}
