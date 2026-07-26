import { getSlackSettings } from '../settings/slackSettings';
import { t } from '../i18n';

export async function postToSlack(text: string): Promise<void> {
  const settings = getSlackSettings();
  if (!settings) {
    throw new Error(t('error.slackNotConfigured'));
  }

  const response = await fetch(settings.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(t('error.slackRequestFailed', { detail: `${response.status} ${errorText}` }));
  }
}
