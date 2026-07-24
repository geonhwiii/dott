import { useCallback, useEffect, useState } from 'react';

export function useProfile() {
  const [nickname, setNicknameState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.api.settings.getNickname().then((value) => {
      setNicknameState(value);
      setLoading(false);
    });
  }, []);

  const saveNickname = useCallback(async (value: string) => {
    await window.api.settings.setNickname(value);
    setNicknameState(value);
  }, []);

  return { nickname, loading, saveNickname };
}
