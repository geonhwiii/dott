import { randomUUID } from 'node:crypto';
import { getDatabase } from './index';

export interface RecordingSegmentRow {
  id: string;
  meeting_id: string;
  file_path: string;
  order_index: number;
  transcript_text: string | null;
  started_at: string;
  ended_at: string | null;
}

export function insertRecordingSegment(input: {
  meetingId: string;
  filePath: string;
  orderIndex: number;
  startedAt: string;
  endedAt: string;
}): RecordingSegmentRow {
  const id = randomUUID();
  getDatabase()
    .prepare(
      'INSERT INTO recording_segments (id, meeting_id, file_path, order_index, transcript_text, started_at, ended_at) VALUES (?, ?, ?, ?, NULL, ?, ?)',
    )
    .run(id, input.meetingId, input.filePath, input.orderIndex, input.startedAt, input.endedAt);
  return {
    id,
    meeting_id: input.meetingId,
    file_path: input.filePath,
    order_index: input.orderIndex,
    transcript_text: null,
    started_at: input.startedAt,
    ended_at: input.endedAt,
  };
}

export function listSegmentsForMeeting(meetingId: string): RecordingSegmentRow[] {
  return getDatabase()
    .prepare('SELECT * FROM recording_segments WHERE meeting_id = ? ORDER BY order_index ASC')
    .all(meetingId) as RecordingSegmentRow[];
}

export function getSegment(segmentId: string): RecordingSegmentRow | undefined {
  return getDatabase()
    .prepare('SELECT * FROM recording_segments WHERE id = ?')
    .get(segmentId) as RecordingSegmentRow | undefined;
}

export function updateSegmentTranscript(segmentId: string, text: string): void {
  getDatabase()
    .prepare('UPDATE recording_segments SET transcript_text = ? WHERE id = ?')
    .run(text, segmentId);
}
