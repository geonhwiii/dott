import { ipcMain } from 'electron';
import { getVaultPath } from '../vault/settings';
import {
  listMeetings,
  updateMeetingNotes,
  updateMeetingFolder,
  updateMeetingTitle,
  updateMeetingDate,
  updateMeetingParticipants,
  createManualMeeting,
  deleteMeeting,
} from '../db/meetings';
import { deleteRecordingDirectory } from '../recording/storage';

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

  ipcMain.handle('meetings:updateTitle', (_event, input: { meetingId: string; title: string }) => {
    updateMeetingTitle(input.meetingId, input.title);
  });

  ipcMain.handle(
    'meetings:updateMeetingDate',
    (_event, input: { meetingId: string; meetingDate: string }) => {
      updateMeetingDate(input.meetingId, input.meetingDate);
    },
  );

  ipcMain.handle(
    'meetings:updateParticipants',
    (_event, input: { meetingId: string; participants: string }) => {
      updateMeetingParticipants(input.meetingId, input.participants);
    },
  );

  ipcMain.handle(
    'meetings:createManual',
    (_event, input: { title: string; meetingDate: string }) => {
      return createManualMeeting(input.title, input.meetingDate);
    },
  );

  ipcMain.handle('meetings:delete', (_event, meetingId: string) => {
    deleteMeeting(meetingId);
    deleteRecordingDirectory(meetingId);
  });
}
