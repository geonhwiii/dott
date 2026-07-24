import { useCallback, useEffect, useState } from 'react';
import { vaultApi } from '../api/vaultApi';
import type { VaultState } from './types';

export function useVault() {
  const [vault, setVault] = useState<VaultState>({ path: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vaultApi.get().then((state) => {
      setVault(state);
      setLoading(false);
    });
  }, []);

  const chooseVault = useCallback(async () => {
    const state = await vaultApi.choose();
    setVault(state);
    return state;
  }, []);

  return { vault, loading, chooseVault };
}
