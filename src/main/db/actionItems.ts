import { randomUUID } from 'node:crypto';
import { getDatabase } from './index';

export interface ActionItemRow {
  id: string;
  meeting_id: string;
  content: string;
  jira_issue_key: string | null;
  created_at: string;
}

export function listActionItemsForMeeting(meetingId: string): ActionItemRow[] {
  return getDatabase()
    .prepare('SELECT * FROM action_items WHERE meeting_id = ? ORDER BY created_at ASC')
    .all(meetingId) as ActionItemRow[];
}

export function getActionItem(actionItemId: string): ActionItemRow | undefined {
  return getDatabase()
    .prepare('SELECT * FROM action_items WHERE id = ?')
    .get(actionItemId) as ActionItemRow | undefined;
}

export function updateActionItemJiraKey(actionItemId: string, jiraIssueKey: string): void {
  getDatabase()
    .prepare('UPDATE action_items SET jira_issue_key = ? WHERE id = ?')
    .run(jiraIssueKey, actionItemId);
}

export function replaceActionItems(meetingId: string, contents: string[]): ActionItemRow[] {
  const db = getDatabase();
  const now = new Date().toISOString();

  const transaction = db.transaction(() => {
    db.prepare('DELETE FROM action_items WHERE meeting_id = ?').run(meetingId);
    const insert = db.prepare(
      'INSERT INTO action_items (id, meeting_id, content, jira_issue_key, created_at) VALUES (?, ?, ?, NULL, ?)',
    );
    for (const content of contents) {
      insert.run(randomUUID(), meetingId, content, now);
    }
  });
  transaction();

  return listActionItemsForMeeting(meetingId);
}
