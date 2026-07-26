import { contextBridge, ipcRenderer } from 'electron';

const api = {
  vault: {
    get: () => ipcRenderer.invoke('vault:get') as Promise<{ path: string | null }>,
    choose: () => ipcRenderer.invoke('vault:choose') as Promise<{ path: string | null }>,
  },
  meetings: {
    list: () => ipcRenderer.invoke('meetings:list'),
    updateNotes: (input: { meetingId: string; notes: string }) =>
      ipcRenderer.invoke('meetings:updateNotes', input) as Promise<void>,
    updateFolder: (input: { meetingId: string; folderId: string | null }) =>
      ipcRenderer.invoke('meetings:updateFolder', input) as Promise<void>,
    updateTitle: (input: { meetingId: string; title: string }) =>
      ipcRenderer.invoke('meetings:updateTitle', input) as Promise<void>,
    updateMeetingDate: (input: { meetingId: string; meetingDate: string }) =>
      ipcRenderer.invoke('meetings:updateMeetingDate', input) as Promise<void>,
    updateParticipants: (input: { meetingId: string; participants: string }) =>
      ipcRenderer.invoke('meetings:updateParticipants', input) as Promise<void>,
    createManual: (input: { title: string; meetingDate: string }) =>
      ipcRenderer.invoke('meetings:createManual', input),
    delete: (meetingId: string) =>
      ipcRenderer.invoke('meetings:delete', meetingId) as Promise<void>,
    shareToSlack: (meetingId: string) =>
      ipcRenderer.invoke('meetings:shareToSlack', meetingId) as Promise<void>,
  },
  export: {
    meetingMarkdown: (meetingId: string) =>
      ipcRenderer.invoke('export:meetingMarkdown', meetingId) as Promise<string | null>,
    allMeetings: () => ipcRenderer.invoke('export:allMeetings') as Promise<number | null>,
  },
  permissions: {
    getMicrophoneStatus: () =>
      ipcRenderer.invoke('permissions:getMicrophoneStatus') as Promise<
        'not-determined' | 'granted' | 'denied' | 'restricted' | 'unknown'
      >,
    requestMicrophoneAccess: () =>
      ipcRenderer.invoke('permissions:requestMicrophoneAccess') as Promise<boolean>,
    openMicrophoneSettings: () =>
      ipcRenderer.invoke('permissions:openMicrophoneSettings') as Promise<void>,
  },
  folders: {
    list: () => ipcRenderer.invoke('folders:list'),
    create: (name: string) => ipcRenderer.invoke('folders:create', name),
    rename: (input: { folderId: string; name: string }) =>
      ipcRenderer.invoke('folders:rename', input) as Promise<void>,
    delete: (folderId: string) => ipcRenderer.invoke('folders:delete', folderId) as Promise<void>,
  },
  recording: {
    start: () => ipcRenderer.invoke('recording:start') as Promise<{ id: string; title: string }>,
    pickAudioFile: () =>
      ipcRenderer.invoke('recording:pickAudioFile') as Promise<{
        id: string;
        title: string;
      } | null>,
    saveSegment: (input: {
      meetingId: string;
      orderIndex: number;
      buffer: ArrayBuffer;
      startedAt: string;
      endedAt: string;
    }) => ipcRenderer.invoke('recording:saveSegment', input) as Promise<void>,
    finish: (meetingId: string) =>
      ipcRenderer.invoke('recording:finish', meetingId) as Promise<void>,
    onStatusChanged: (
      callback: (event: {
        meetingId: string;
        status: 'recording' | 'processing' | 'ready' | 'failed';
        error: string | null;
      }) => void,
    ) => {
      const listener = (_event: unknown, payload: Parameters<typeof callback>[0]) =>
        callback(payload);
      ipcRenderer.on('recording:statusChanged', listener);
      return () => {
        ipcRenderer.removeListener('recording:statusChanged', listener);
      };
    },
  },
  summary: {
    regenerate: (meetingId: string) =>
      ipcRenderer.invoke('summary:regenerate', meetingId) as Promise<{
        summary: string;
        actionItems: string[];
      }>,
  },
  actionItems: {
    listForMeeting: (meetingId: string) =>
      ipcRenderer.invoke('actionItems:listForMeeting', meetingId),
    sendToJira: (actionItemId: string) =>
      ipcRenderer.invoke('actionItems:sendToJira', actionItemId) as Promise<{
        jiraIssueKey: string;
      }>,
  },
  recordingSegments: {
    listForMeeting: (meetingId: string) =>
      ipcRenderer.invoke('recordingSegments:listForMeeting', meetingId),
    readAudio: (segmentId: string) =>
      ipcRenderer.invoke('recordingSegments:readAudio', segmentId) as Promise<string | null>,
    revealInFolder: (segmentId: string) =>
      ipcRenderer.invoke('recordingSegments:revealInFolder', segmentId) as Promise<void>,
  },
  settings: {
    hasOpenAiKey: () => ipcRenderer.invoke('settings:hasOpenAiKey') as Promise<boolean>,
    setOpenAiKey: (key: string) =>
      ipcRenderer.invoke('settings:setOpenAiKey', key) as Promise<void>,
    getLocale: () => ipcRenderer.invoke('settings:getLocale') as Promise<'ko' | 'en'>,
    setLocale: (locale: string) =>
      ipcRenderer.invoke('settings:setLocale', locale) as Promise<'ko' | 'en'>,
    getNickname: () => ipcRenderer.invoke('settings:getNickname') as Promise<string | null>,
    setNickname: (nickname: string) =>
      ipcRenderer.invoke('settings:setNickname', nickname) as Promise<void>,
    hasJiraSettings: () => ipcRenderer.invoke('settings:hasJiraSettings') as Promise<boolean>,
    setJiraSettings: (settings: {
      baseUrl: string;
      email: string;
      apiToken: string;
      projectKey: string;
    }) => ipcRenderer.invoke('settings:setJiraSettings', settings) as Promise<void>,
    hasSlackSettings: () => ipcRenderer.invoke('settings:hasSlackSettings') as Promise<boolean>,
    setSlackSettings: (settings: { webhookUrl: string }) =>
      ipcRenderer.invoke('settings:setSlackSettings', settings) as Promise<void>,
  },
};

contextBridge.exposeInMainWorld('api', api);

export type DottApi = typeof api;
