import { contextBridge, ipcRenderer } from 'electron';

const api = {
  vault: {
    get: () => ipcRenderer.invoke('vault:get') as Promise<{ path: string | null }>,
    choose: () => ipcRenderer.invoke('vault:choose') as Promise<{ path: string | null }>,
  },
  meetings: {
    list: () => ipcRenderer.invoke('meetings:list'),
  },
  folders: {
    list: () => ipcRenderer.invoke('folders:list'),
  },
};

contextBridge.exposeInMainWorld('api', api);

export type DottApi = typeof api;
