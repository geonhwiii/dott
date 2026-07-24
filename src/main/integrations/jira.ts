import { getJiraSettings } from '../settings/jiraSettings';

export async function createJiraIssue(content: string): Promise<string> {
  const settings = getJiraSettings();
  if (!settings) {
    throw new Error('Jira 설정이 되어있지 않습니다');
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
    throw new Error(`Jira 이슈 생성 실패 (${response.status}): ${text}`);
  }

  const data = (await response.json()) as { key: string };
  return data.key;
}
