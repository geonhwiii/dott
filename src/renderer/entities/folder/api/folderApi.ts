import type { Folder } from '../model/types';

interface FolderRowDto {
  id: string;
  name: string;
  created_at: string;
}

function toFolder(row: FolderRowDto): Folder {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
  };
}

export const folderApi = {
  list: async (): Promise<Folder[]> => {
    const rows = (await window.api.folders.list()) as FolderRowDto[];
    return rows.map(toFolder);
  },
  create: async (name: string): Promise<Folder> => {
    const row = (await window.api.folders.create(name)) as FolderRowDto;
    return toFolder(row);
  },
  rename: (folderId: string, name: string): Promise<void> => {
    return window.api.folders.rename({ folderId, name });
  },
  delete: (folderId: string): Promise<void> => {
    return window.api.folders.delete(folderId);
  },
};
