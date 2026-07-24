import { ipcMain } from 'electron';
import { regenerateSummary } from '../recording/service';

export function registerSummaryIpc(): void {
  ipcMain.handle('summary:regenerate', (_event, meetingId: string) => {
    return regenerateSummary(meetingId);
  });
}
