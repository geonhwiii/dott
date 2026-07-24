import { useCallback, useEffect, useState } from 'react';

export interface JiraSettingsInput {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
}

export function useJiraSettingsStatus() {
  const [hasSettings, setHasSettings] = useState<boolean | null>(null);

  const refresh = useCallback(async () => {
    const result = await window.api.settings.hasJiraSettings();
    setHasSettings(result);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveSettings = useCallback(
    async (input: JiraSettingsInput) => {
      await window.api.settings.setJiraSettings(input);
      await refresh();
    },
    [refresh],
  );

  return { hasSettings, saveSettings };
}
