import { ipcMain, dialog, BrowserWindow } from 'electron';
import {
  startMeeting,
  saveSegment,
  processMeeting,
  createUploadedMeeting,
  type MeetingStatusEvent,
} from '../recording/service';

function broadcastStatus(event: MeetingStatusEvent): void {
  for (const window of BrowserWindow.getAllWindows()) {
    if (window.isDestroyed()) continue;
    window.webContents.send('recording:statusChanged', event);
  }
}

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

    const meeting = createUploadedMeeting(result.filePaths[0]);
    void processMeeting(meeting.id, broadcastStatus);
    return meeting;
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

  // 전사·요약은 수 분이 걸리므로 renderer를 기다리게 하지 않는다.
  // 진행 상황은 DB의 status와 'recording:statusChanged' 이벤트로 전달된다.
  ipcMain.handle('recording:finish', (_event, meetingId: string) => {
    void processMeeting(meetingId, broadcastStatus);
  });
}
