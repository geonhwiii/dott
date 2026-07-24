import { createMeeting, updateMeetingTranscript } from '../db/meetings';
import {
  insertRecordingSegment,
  listSegmentsForMeeting,
  updateSegmentTranscript,
} from '../db/recordingSegments';
import { saveSegmentFile, resolveSegmentPath } from './storage';
import { transcribeAudioFile } from '../ai/transcribe';

export function startMeeting(): { id: string; title: string } {
  const title = `미팅 ${new Date().toLocaleString('ko-KR')}`;
  const meeting = createMeeting(title);
  return { id: meeting.id, title: meeting.title };
}

export function saveSegment(input: {
  meetingId: string;
  orderIndex: number;
  bytes: Uint8Array;
  startedAt: string;
  endedAt: string;
}): void {
  const relativePath = saveSegmentFile(input.meetingId, input.orderIndex, input.bytes);
  insertRecordingSegment({
    meetingId: input.meetingId,
    filePath: relativePath,
    orderIndex: input.orderIndex,
    startedAt: input.startedAt,
    endedAt: input.endedAt,
  });
}

export async function finishMeeting(meetingId: string): Promise<string> {
  const segments = listSegmentsForMeeting(meetingId);

  const texts: string[] = [];
  for (const segment of segments) {
    const text =
      segment.transcript_text ??
      (await transcribeAudioFile(resolveSegmentPath(segment.file_path)));
    if (!segment.transcript_text) {
      updateSegmentTranscript(segment.id, text);
    }
    texts.push(text);
  }

  const transcript = texts.join('\n\n');
  updateMeetingTranscript(meetingId, transcript);
  return transcript;
}
