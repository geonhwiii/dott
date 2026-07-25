import path from 'node:path';
import { createMeeting, updateMeetingTranscript, updateMeetingSummary, getMeeting } from '../db/meetings';
import {
  insertRecordingSegment,
  listSegmentsForMeeting,
  updateSegmentTranscript,
} from '../db/recordingSegments';
import { replaceActionItems } from '../db/actionItems';
import { saveSegmentFile, copyUploadedAudioFile, resolveSegmentPath } from './storage';
import { transcribeAudioFile } from '../ai/transcribe';
import { generateSummaryAndActionItems } from '../ai/summarize';

export function startMeeting(): { id: string; title: string } {
  const title = `미팅 ${new Date().toLocaleString('ko-KR')}`;
  const meeting = createMeeting(title);
  return { id: meeting.id, title: meeting.title };
}

export function createUploadedMeeting(sourcePath: string): { id: string; title: string } {
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const title = baseName || `미팅 ${new Date().toLocaleString('ko-KR')}`;
  const meeting = createMeeting(title);

  const relativePath = copyUploadedAudioFile(meeting.id, 0, sourcePath);
  const now = new Date().toISOString();
  insertRecordingSegment({
    meetingId: meeting.id,
    filePath: relativePath,
    orderIndex: 0,
    startedAt: now,
    endedAt: now,
  });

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

async function transcribeMeeting(meetingId: string): Promise<string> {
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

export async function regenerateSummary(meetingId: string): Promise<{
  summary: string;
  actionItems: string[];
}> {
  const meeting = getMeeting(meetingId);
  if (!meeting?.transcript) {
    throw new Error('전사된 내용이 없습니다');
  }

  const { summary, actionItems } = await generateSummaryAndActionItems(meeting.transcript);
  updateMeetingSummary(meetingId, summary);
  const items = replaceActionItems(meetingId, actionItems);
  return { summary, actionItems: items.map((item) => item.content) };
}

export async function finishMeeting(meetingId: string): Promise<{
  transcript: string;
  summary: string;
  actionItems: string[];
}> {
  const transcript = await transcribeMeeting(meetingId);
  const { summary, actionItems } = await regenerateSummary(meetingId);
  return { transcript, summary, actionItems };
}
