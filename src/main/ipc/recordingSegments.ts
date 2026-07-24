import fs from 'node:fs';
import { ipcMain, shell } from 'electron';
import { listSegmentsForMeeting, getSegment } from '../db/recordingSegments';
import { resolveSegmentPath } from '../recording/storage';

export function registerRecordingSegmentsIpc(): void {
  ipcMain.handle('recordingSegments:listForMeeting', (_event, meetingId: string) => {
    return listSegmentsForMeeting(meetingId);
  });

  ipcMain.handle('recordingSegments:readAudio', (_event, segmentId: string) => {
    const segment = getSegment(segmentId);
    if (!segment) return null;
    const bytes = fs.readFileSync(resolveSegmentPath(segment.file_path));
    return `data:audio/webm;base64,${bytes.toString('base64')}`;
  });

  ipcMain.handle('recordingSegments:revealInFolder', (_event, segmentId: string) => {
    const segment = getSegment(segmentId);
    if (!segment) return;
    shell.showItemInFolder(resolveSegmentPath(segment.file_path));
  });
}
