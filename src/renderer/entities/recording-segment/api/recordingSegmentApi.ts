import type { RecordingSegment } from '../model/types';

interface RecordingSegmentRowDto {
  id: string;
  meeting_id: string;
  order_index: number;
  started_at: string;
  ended_at: string | null;
}

function toRecordingSegment(row: RecordingSegmentRowDto): RecordingSegment {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    orderIndex: row.order_index,
    startedAt: row.started_at,
    endedAt: row.ended_at,
  };
}

export const recordingSegmentApi = {
  listForMeeting: async (meetingId: string): Promise<RecordingSegment[]> => {
    const rows = (await window.api.recordingSegments.listForMeeting(
      meetingId,
    )) as RecordingSegmentRowDto[];
    return rows.map(toRecordingSegment);
  },
  readAudio: (segmentId: string): Promise<string | null> => {
    return window.api.recordingSegments.readAudio(segmentId);
  },
  revealInFolder: (segmentId: string): Promise<void> => {
    return window.api.recordingSegments.revealInFolder(segmentId);
  },
};
