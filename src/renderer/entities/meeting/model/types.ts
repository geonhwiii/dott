export interface Meeting {
  id: string;
  title: string;
  folderId: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
