import type { ActionItem } from '../model/types';

interface ActionItemRowDto {
  id: string;
  meeting_id: string;
  content: string;
  jira_issue_key: string | null;
  created_at: string;
}

function toActionItem(row: ActionItemRowDto): ActionItem {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    content: row.content,
    jiraIssueKey: row.jira_issue_key,
    createdAt: row.created_at,
  };
}

export const actionItemApi = {
  listForMeeting: async (meetingId: string): Promise<ActionItem[]> => {
    const rows = (await window.api.actionItems.listForMeeting(meetingId)) as ActionItemRowDto[];
    return rows.map(toActionItem);
  },
  sendToJira: (actionItemId: string): Promise<{ jiraIssueKey: string }> => {
    return window.api.actionItems.sendToJira(actionItemId);
  },
};
