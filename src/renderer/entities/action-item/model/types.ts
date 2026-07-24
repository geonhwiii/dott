export interface ActionItem {
  id: string;
  meetingId: string;
  content: string;
  jiraIssueKey: string | null;
  createdAt: string;
}
