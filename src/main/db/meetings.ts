import { getDatabase } from './index';

export interface MeetingRow {
  id: string;
  title: string;
  folder_id: string | null;
  transcript: string | null;
  summary: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function listMeetings(): MeetingRow[] {
  return getDatabase()
    .prepare('SELECT * FROM meetings ORDER BY created_at DESC')
    .all() as MeetingRow[];
}
