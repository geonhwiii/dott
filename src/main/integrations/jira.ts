import { getJiraSettings } from '../settings/jiraSettings';
import { t } from '../i18n';

export async function createJiraIssue(content: string): Promise<string> {
  const settings = getJiraSettings();
  if (!settings) {
    throw new Error(t('error.jiraNotConfigured'));
  }

  const auth = Buffer.from(`${settings.email}:${settings.apiToken}`).toString('base64');

  const response = await fetch(`${settings.baseUrl}/rest/api/3/issue`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        project: { key: settings.projectKey },
        summary: content.slice(0, 255),
        issuetype: { name: 'Task' },
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: content }],
            },
          ],
        },
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(t('error.jiraRequestFailed', { detail: `${response.status} ${text}` }));
  }

  const data = (await response.json()) as { key: string };
  return data.key;
}
