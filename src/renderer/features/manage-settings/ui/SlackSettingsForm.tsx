import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { useT } from '@/renderer/shared/i18n';
import { useSlackSettingsStatus } from '../model/useSlackSettingsStatus';

export function SlackSettingsForm() {
  const t = useT();
  const { hasSettings, saveSettings } = useSlackSettingsStatus();
  const [webhookUrl, setWebhookUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = webhookUrl.trim();
    if (!trimmed) return;
    setSaving(true);
    await saveSettings(trimmed);
    setWebhookUrl('');
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="slack-webhook-url">Slack Incoming Webhook URL</FieldLabel>
          <Input
            id="slack-webhook-url"
            placeholder="https://hooks.slack.com/services/..."
            value={webhookUrl}
            onChange={(event) => setWebhookUrl(event.target.value)}
          />
          <FieldDescription>
            {hasSettings ? t('integration.connected') : t('integration.notConnected')}
          </FieldDescription>
        </Field>
        <Button type="submit" size="sm" disabled={saving} className="w-fit">
          {t('common.save')}
        </Button>
      </FieldGroup>
    </form>
  );
}
