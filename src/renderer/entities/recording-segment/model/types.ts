export interface RecordingSegment {
  id: string;
  meetingId: string;
  orderIndex: number;
  startedAt: string;
  endedAt: string | null;
}
