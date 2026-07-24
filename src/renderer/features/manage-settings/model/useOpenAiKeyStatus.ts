import { useCallback, useEffect, useState } from 'react';

export function useOpenAiKeyStatus() {
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  const refresh = useCallback(async () => {
    const result = await window.api.settings.hasOpenAiKey();
    setHasKey(result);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = useCallback(
    async (key: string) => {
      await window.api.settings.setOpenAiKey(key);
      await refresh();
    },
    [refresh],
  );

  return { hasKey, saveKey };
}
