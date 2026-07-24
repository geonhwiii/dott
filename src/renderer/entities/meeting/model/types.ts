export interface Meeting {
  id: string;
  title: string;
  folderId: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  meetingDate: string | null;
  participants: string | null;
  createdAt: string;
  updatedAt: string;
}
