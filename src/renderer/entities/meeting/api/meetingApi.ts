import type { Meeting, MeetingStatus } from '../model/types';

interface MeetingRowDto {
  id: string;
  title: string;
  folder_id: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  meeting_date: string | null;
  participants: string | null;
  status: MeetingStatus;
  processing_error: string | null;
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
    meetingDate: row.meeting_date,
    participants: row.participants,
    status: row.status,
    processingError: row.processing_error,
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
  updateTitle: (meetingId: string, title: string): Promise<void> => {
    return window.api.meetings.updateTitle({ meetingId, title });
  },
  updateMeetingDate: (meetingId: string, meetingDate: string): Promise<void> => {
    return window.api.meetings.updateMeetingDate({ meetingId, meetingDate });
  },
  updateParticipants: (meetingId: string, participants: string): Promise<void> => {
    return window.api.meetings.updateParticipants({ meetingId, participants });
  },
  createManual: async (title: string, meetingDate: string): Promise<Meeting> => {
    const row = (await window.api.meetings.createManual({ title, meetingDate })) as MeetingRowDto;
    return toMeeting(row);
  },
  delete: (meetingId: string): Promise<void> => {
    return window.api.meetings.delete(meetingId);
  },
  /** 저장한 파일 이름을 돌려준다. 사용자가 취소하면 null. */
  exportMarkdown: (meetingId: string): Promise<string | null> => {
    return window.api.export.meetingMarkdown(meetingId);
  },
  exportAll: (): Promise<number | null> => {
    return window.api.export.allMeetings();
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
