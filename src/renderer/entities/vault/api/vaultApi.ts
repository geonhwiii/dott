import type { VaultState } from '../model/types';

export const vaultApi = {
  get: (): Promise<VaultState> => window.api.vault.get(),
  choose: (): Promise<VaultState> => window.api.vault.choose(),
};
