import path from 'node:path';
import {
  createMeeting,
  updateMeetingTranscript,
  updateMeetingSummary,
  updateMeetingStatus,
  getMeeting,
  type MeetingStatus,
} from '../db/meetings';
import {
  insertRecordingSegment,
  listSegmentsForMeeting,
  updateSegmentTranscript,
} from '../db/recordingSegments';
import { replaceActionItems } from '../db/actionItems';
import { saveSegmentFile, copyUploadedAudioFile, resolveSegmentPath } from './storage';
import { transcribeAudioFile } from '../ai/transcribe';
import { t, currentIntlLocale } from '../i18n';
import { generateSummaryAndActionItems } from '../ai/summarize';

export function startMeeting(): { id: string; title: string } {
  const title = t('meeting.defaultTitle', { date: new Date().toLocaleString(currentIntlLocale()) });
  const meeting = createMeeting(title, 'recording');
  return { id: meeting.id, title: meeting.title };
}

export function createUploadedMeeting(sourcePath: string): { id: string; title: string } {
  const baseName = path.basename(sourcePath, path.extname(sourcePath));
  const title =
    baseName ||
    t('meeting.defaultTitle', { date: new Date().toLocaleString(currentIntlLocale()) });
  const meeting = createMeeting(title, 'processing');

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
    throw new Error(t('error.noTranscript'));
  }

  const { summary, actionItems } = await generateSummaryAndActionItems(meeting.transcript);
  updateMeetingSummary(meetingId, summary);
  const items = replaceActionItems(meetingId, actionItems);
  return { summary, actionItems: items.map((item) => item.content) };
}

export interface MeetingStatusEvent {
  meetingId: string;
  status: MeetingStatus;
  error: string | null;
}

/**
 * 전사 → 요약을 백그라운드로 돌리면서 진행 상태를 DB와 renderer 양쪽에 남긴다.
 * DB에 남기기 때문에 도중에 앱이 꺼져도 어느 미팅이 미완인지 알 수 있다.
 */
export async function processMeeting(
  meetingId: string,
  notify: (event: MeetingStatusEvent) => void,
): Promise<void> {
  updateMeetingStatus(meetingId, 'processing');
  notify({ meetingId, status: 'processing', error: null });

  try {
    await transcribeMeeting(meetingId);
    await regenerateSummary(meetingId);
    updateMeetingStatus(meetingId, 'ready');
    notify({ meetingId, status: 'ready', error: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    updateMeetingStatus(meetingId, 'failed', message);
    notify({ meetingId, status: 'failed', error: message });
  }
}
