import { useCallback, useEffect, useState } from 'react';

export function useSlackSettingsStatus() {
  const [hasSettings, setHasSettings] = useState<boolean | null>(null);

  const refresh = useCallback(async () => {
    const result = await window.api.settings.hasSlackSettings();
    setHasSettings(result);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveSettings = useCallback(
    async (webhookUrl: string) => {
      await window.api.settings.setSlackSettings({ webhookUrl });
      await refresh();
    },
    [refresh],
  );

  return { hasSettings, saveSettings };
}
