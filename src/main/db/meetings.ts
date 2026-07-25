import { randomUUID } from 'node:crypto';
import { getDatabase } from './index';

export type MeetingStatus = 'recording' | 'processing' | 'ready' | 'failed';

export interface MeetingRow {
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

export function listMeetings(): MeetingRow[] {
  return getDatabase()
    .prepare('SELECT * FROM meetings ORDER BY meeting_date DESC')
    .all() as MeetingRow[];
}

function insertMeeting(title: string, meetingDate: string, status: MeetingStatus): MeetingRow {
  const id = randomUUID();
  const now = new Date().toISOString();
  getDatabase()
    .prepare(
      'INSERT INTO meetings (id, title, folder_id, transcript, summary, notes, meeting_date, participants, status, processing_error, created_at, updated_at) VALUES (?, ?, NULL, NULL, NULL, NULL, ?, NULL, ?, NULL, ?, ?)',
    )
    .run(id, title, meetingDate, status, now, now);
  return {
    id,
    title,
    folder_id: null,
    transcript: null,
    summary: null,
    notes: null,
    meeting_date: meetingDate,
    participants: null,
    status,
    processing_error: null,
    created_at: now,
    updated_at: now,
  };
}

export function createMeeting(title: string, status: MeetingStatus = 'ready'): MeetingRow {
  return insertMeeting(title, new Date().toISOString(), status);
}

export function createManualMeeting(title: string, meetingDate: string): MeetingRow {
  return insertMeeting(title, meetingDate, 'ready');
}

export function updateMeetingTranscript(meetingId: string, transcript: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET transcript = ?, updated_at = ? WHERE id = ?')
    .run(transcript, new Date().toISOString(), meetingId);
}

export function updateMeetingSummary(meetingId: string, summary: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET summary = ?, updated_at = ? WHERE id = ?')
    .run(summary, new Date().toISOString(), meetingId);
}

export function getMeeting(meetingId: string): MeetingRow | undefined {
  return getDatabase()
    .prepare('SELECT * FROM meetings WHERE id = ?')
    .get(meetingId) as MeetingRow | undefined;
}

export function updateMeetingNotes(meetingId: string, notes: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET notes = ?, updated_at = ? WHERE id = ?')
    .run(notes, new Date().toISOString(), meetingId);
}

export function updateMeetingFolder(meetingId: string, folderId: string | null): void {
  getDatabase()
    .prepare('UPDATE meetings SET folder_id = ?, updated_at = ? WHERE id = ?')
    .run(folderId, new Date().toISOString(), meetingId);
}

export function updateMeetingTitle(meetingId: string, title: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET title = ?, updated_at = ? WHERE id = ?')
    .run(title, new Date().toISOString(), meetingId);
}

export function updateMeetingDate(meetingId: string, meetingDate: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET meeting_date = ?, updated_at = ? WHERE id = ?')
    .run(meetingDate, new Date().toISOString(), meetingId);
}

export function updateMeetingParticipants(meetingId: string, participants: string): void {
  getDatabase()
    .prepare('UPDATE meetings SET participants = ?, updated_at = ? WHERE id = ?')
    .run(participants, new Date().toISOString(), meetingId);
}

export function updateMeetingStatus(
  meetingId: string,
  status: MeetingStatus,
  processingError: string | null = null,
): void {
  getDatabase()
    .prepare('UPDATE meetings SET status = ?, processing_error = ?, updated_at = ? WHERE id = ?')
    .run(status, processingError, new Date().toISOString(), meetingId);
}

export function deleteMeeting(meetingId: string): void {
  getDatabase().prepare('DELETE FROM meetings WHERE id = ?').run(meetingId);
}
