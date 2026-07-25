export type MeetingStatus = 'recording' | 'processing' | 'ready' | 'failed';

export interface Meeting {
  id: string;
  title: string;
  folderId: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  meetingDate: string | null;
  participants: string | null;
  status: MeetingStatus;
  processingError: string | null;
  createdAt: string;
  updatedAt: string;
}
