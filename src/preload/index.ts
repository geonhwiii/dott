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
  recording: {
    start: () => ipcRenderer.invoke('recording:start') as Promise<{ id: string; title: string }>,
    saveSegment: (input: {
      meetingId: string;
      orderIndex: number;
      buffer: ArrayBuffer;
      startedAt: string;
      endedAt: string;
    }) => ipcRenderer.invoke('recording:saveSegment', input) as Promise<void>,
    finish: (meetingId: string) =>
      ipcRenderer.invoke('recording:finish', meetingId) as Promise<string>,
  },
  settings: {
    hasOpenAiKey: () => ipcRenderer.invoke('settings:hasOpenAiKey') as Promise<boolean>,
    setOpenAiKey: (key: string) =>
      ipcRenderer.invoke('settings:setOpenAiKey', key) as Promise<void>,
  },
};

contextBridge.exposeInMainWorld('api', api);

export type DottApi = typeof api;
