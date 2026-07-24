import { getSlackSettings } from '../settings/slackSettings';

export async function postToSlack(text: string): Promise<void> {
  const settings = getSlackSettings();
  if (!settings) {
    throw new Error('Slack 설정이 되어있지 않습니다');
  }

  const response = await fetch(settings.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Slack 전송 실패 (${response.status}): ${errorText}`);
  }
}
