import type { Meeting } from '../model/types';

interface MeetingRowDto {
  id: string;
  title: string;
  folder_id: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

function toMeeting(row: MeetingRowDto): Meeting {
  return {
    id: row.id,
    title: row.title,
    folderId: row.folder_id,
    transcript: row.transcript,
    summary: row.summary,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const meetingApi = {
  list: async (): Promise<Meeting[]> => {
    const rows = (await window.api.meetings.list()) as MeetingRowDto[];
    return rows.map(toMeeting);
  },
  updateNotes: (meetingId: string, notes: string): Promise<void> => {
    return window.api.meetings.updateNotes({ meetingId, notes });
  },
  updateFolder: (meetingId: string, folderId: string | null): Promise<void> => {
    return window.api.meetings.updateFolder({ meetingId, folderId });
  },
  shareToSlack: (meetingId: string): Promise<void> => {
    return window.api.meetings.shareToSlack(meetingId);
  },
  regenerateSummary: (
    meetingId: string,
  ): Promise<{ summary: string; actionItems: string[] }> => {
    return window.api.summary.regenerate(meetingId);
  },
};
