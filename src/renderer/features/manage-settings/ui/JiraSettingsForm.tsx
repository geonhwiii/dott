import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { useT } from '@/renderer/shared/i18n';
import { useJiraSettingsStatus } from '../model/useJiraSettingsStatus';

export function JiraSettingsForm() {
  const t = useT();
  const { hasSettings, saveSettings } = useJiraSettingsStatus();
  const [baseUrl, setBaseUrl] = useState('');
  const [email, setEmail] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [projectKey, setProjectKey] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!baseUrl.trim() || !email.trim() || !apiToken.trim() || !projectKey.trim()) return;
    setSaving(true);
    await saveSettings({
      baseUrl: baseUrl.trim().replace(/\/$/, ''),
      email: email.trim(),
      apiToken: apiToken.trim(),
      projectKey: projectKey.trim(),
    });
    setBaseUrl('');
    setEmail('');
    setApiToken('');
    setProjectKey('');
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="jira-base-url">{t('integration.jiraUrl')}</FieldLabel>
          <Input
            id="jira-base-url"
            placeholder="https://yourorg.atlassian.net"
            value={baseUrl}
            onChange={(event) => setBaseUrl(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="jira-email">{t('integration.email')}</FieldLabel>
          <Input
            id="jira-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="jira-token">{t('integration.apiToken')}</FieldLabel>
          <Input
            id="jira-token"
            type="password"
            value={apiToken}
            onChange={(event) => setApiToken(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="jira-project-key">{t('integration.projectKey')}</FieldLabel>
          <Input
            id="jira-project-key"
            placeholder="PROJ"
            value={projectKey}
            onChange={(event) => setProjectKey(event.target.value)}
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
