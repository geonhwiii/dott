import { ipcMain, dialog, BrowserWindow } from 'electron';
import { startMeeting, saveSegment, finishMeeting, createUploadedMeeting } from '../recording/service';

export function registerRecordingIpc(): void {
  ipcMain.handle('recording:start', () => {
    return startMeeting();
  });

  ipcMain.handle('recording:pickAudioFile', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(window ?? undefined, {
      properties: ['openFile'],
      filters: [
        { name: '오디오 파일', extensions: ['mp3', 'wav', 'm4a', 'webm', 'ogg', 'aac', 'flac'] },
      ],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return createUploadedMeeting(result.filePaths[0]);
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
