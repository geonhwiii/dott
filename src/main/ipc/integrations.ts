import { ipcMain } from 'electron';
import { hasJiraSettings, setJiraSettings, type JiraSettings } from '../settings/jiraSettings';
import { hasSlackSettings, setSlackSettings, type SlackSettings } from '../settings/slackSettings';
import { createJiraIssue } from '../integrations/jira';
import { postToSlack } from '../integrations/slack';
import { getActionItem, updateActionItemJiraKey, listActionItemsForMeeting } from '../db/actionItems';
import { getMeeting } from '../db/meetings';
import { t } from '../i18n';

export function registerIntegrationsIpc(): void {
  ipcMain.handle('settings:hasJiraSettings', () => hasJiraSettings());
  ipcMain.handle('settings:setJiraSettings', (_event, settings: JiraSettings) => {
    setJiraSettings(settings);
  });

  ipcMain.handle('settings:hasSlackSettings', () => hasSlackSettings());
  ipcMain.handle('settings:setSlackSettings', (_event, settings: SlackSettings) => {
    setSlackSettings(settings);
  });

  ipcMain.handle('actionItems:sendToJira', async (_event, actionItemId: string) => {
    const actionItem = getActionItem(actionItemId);
    if (!actionItem) {
      throw new Error(t('error.actionItemNotFound'));
    }
    const jiraIssueKey = await createJiraIssue(actionItem.content);
    updateActionItemJiraKey(actionItemId, jiraIssueKey);
    return { jiraIssueKey };
  });

  ipcMain.handle('meetings:shareToSlack', async (_event, meetingId: string) => {
    const meeting = getMeeting(meetingId);
    if (!meeting) {
      throw new Error(t('error.meetingNotFound'));
    }
    const actionItems = listActionItemsForMeeting(meetingId);

    const lines = [
      `*${meeting.title}*`,
      '',
      meeting.summary ?? t('slack.noSummary'),
    ];
    if (actionItems.length > 0) {
      lines.push('', `*${t('slack.actionItems')}*`);
      for (const item of actionItems) {
        lines.push(`• ${item.content}${item.jira_issue_key ? ` (${item.jira_issue_key})` : ''}`);
      }
    }

    await postToSlack(lines.join('\n'));
  });
}
