import { useCallback, useEffect, useState } from 'react';
import { folderApi } from '../api/folderApi';
import type { Folder } from './types';

export function useFolders(vaultPath: string | null) {
  const [folders, setFolders] = useState<Folder[]>([]);

  const refetch = useCallback(async () => {
    const result = await folderApi.list();
    setFolders(result);
  }, []);

  useEffect(() => {
    if (!vaultPath) {
      setFolders([]);
      return;
    }
    refetch();
  }, [vaultPath, refetch]);

  const createFolder = useCallback(
    async (name: string) => {
      await folderApi.create(name);
      await refetch();
    },
    [refetch],
  );

  const renameFolder = useCallback(
    async (folderId: string, name: string) => {
      await folderApi.rename(folderId, name);
      await refetch();
    },
    [refetch],
  );

  const deleteFolder = useCallback(
    async (folderId: string) => {
      await folderApi.delete(folderId);
      await refetch();
    },
    [refetch],
  );

  return { folders, createFolder, renameFolder, deleteFolder };
}
