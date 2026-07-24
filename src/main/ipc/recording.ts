import { ipcMain } from 'electron';
import { startMeeting, saveSegment, finishMeeting } from '../recording/service';

export function registerRecordingIpc(): void {
  ipcMain.handle('recording:start', () => {
    return startMeeting();
  });

  ipcMain.handle(
    'recording:saveSegment',
    (
      _event,
      input: {
        meetingId: string;
        orderIndex: number;
        buffer: ArrayBuffer;
        startedAt: string;
        endedAt: string;
      },
    ) => {
      saveSegment({
        meetingId: input.meetingId,
        orderIndex: input.orderIndex,
        bytes: new Uint8Array(input.buffer),
        startedAt: input.startedAt,
        endedAt: input.endedAt,
      });
    },
  );

  ipcMain.handle('recording:finish', (_event, meetingId: string) => {
    return finishMeeting(meetingId);
  });
}
