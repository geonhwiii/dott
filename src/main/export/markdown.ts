import { getMeeting, type MeetingRow } from '../db/meetings';
import { listActionItemsForMeeting } from '../db/actionItems';
import { getFolder } from '../db/folders';
import { t } from '../i18n';

/** YAML 이중따옴표 스칼라 규칙이 JSON 문자열과 같아서 그대로 쓸 수 있다. */
function yamlString(value: string): string {
  return JSON.stringify(value);
}

/** 파일 이름에 못 쓰는 문자를 걷어낸다. */
function sanitizeFileName(value: string): string {
  return value.replace(/[/\\:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function buildMeetingFileName(meeting: MeetingRow): string {
  const date = (meeting.meeting_date ?? meeting.created_at).slice(0, 10);
  const title = sanitizeFileName(meeting.title) || 'meeting';
  return `${date} ${title}.md`;
}

export function buildMeetingMarkdown(meetingId: string): {
  fileName: string;
  content: string;
} {
  const meeting = getMeeting(meetingId);
  if (!meeting) {
    throw new Error(t('error.meetingNotFound'));
  }

  const actionItems = listActionItemsForMeeting(meetingId);
  const folder = meeting.folder_id ? getFolder(meeting.folder_id) : undefined;

  const frontMatter = [
    '---',
    `title: ${yamlString(meeting.title)}`,
    `date: ${yamlString(meeting.meeting_date ?? meeting.created_at)}`,
  ];
  if (meeting.participants) {
    frontMatter.push(`participants: ${yamlString(meeting.participants)}`);
  }
  if (folder) {
    frontMatter.push(`folder: ${yamlString(folder.name)}`);
  }
  frontMatter.push('---');

  const sections = [frontMatter.join('\n'), `# ${meeting.title}`];

  if (meeting.summary) {
    sections.push(`## ${t('export.summary')}\n\n${meeting.summary.trim()}`);
  }

  if (actionItems.length > 0) {
    const lines = actionItems.map(
      (item) => `- [ ] ${item.content}${item.jira_issue_key ? ` (${item.jira_issue_key})` : ''}`,
    );
    sections.push(`## ${t('export.actionItems')}\n\n${lines.join('\n')}`);
  }

  if (meeting.notes?.trim()) {
    sections.push(`## ${t('export.notes')}\n\n${meeting.notes.trim()}`);
  }

  if (meeting.transcript?.trim()) {
    sections.push(`## ${t('export.transcript')}\n\n${meeting.transcript.trim()}`);
  }

  return {
    fileName: buildMeetingFileName(meeting),
    content: `${sections.join('\n\n')}\n`,
  };
}
