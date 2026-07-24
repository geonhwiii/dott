import { useMemo, useState } from 'react';
import { useVault } from '@/renderer/entities/vault';
import { useMeetings } from '@/renderer/entities/meeting';
import { useFolders } from '@/renderer/entities/folder';
import { SelectVaultPrompt } from '@/renderer/features/select-vault';
import { OpenAiKeyForm, useOpenAiKeyStatus } from '@/renderer/features/manage-settings';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/renderer/shared/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { MeetingList } from './MeetingList';
import { MeetingDetailView } from './MeetingDetailView';

export function HomePage() {
  const { vault, loading: vaultLoading, chooseVault } = useVault();
  const { meetings, loading: meetingsLoading, refetch } = useMeetings(vault.path);
  const { folders, createFolder } = useFolders(vault.path);
  const { hasKey, saveKey } = useOpenAiKeyStatus();

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  const visibleMeetings = useMemo(
    () =>
      selectedFolderId === null
        ? meetings
        : meetings.filter((meeting) => meeting.folderId === selectedFolderId),
    [meetings, selectedFolderId],
  );

  const selectedMeeting = useMemo(
    () => meetings.find((meeting) => meeting.id === selectedMeetingId) ?? null,
    [meetings, selectedMeetingId],
  );

  if (vaultLoading || hasKey === null) {
    return null;
  }

  if (!vault.path) {
    return <SelectVaultPrompt onChoose={chooseVault} />;
  }

  if (!hasKey) {
    return <OpenAiKeyForm onSaved={saveKey} />;
  }

  return (
    <SidebarProvider>
      <AppSidebar
        folders={folders}
        selectedFolderId={selectedFolderId}
        onSelectFolder={(folderId) => {
          setSelectedFolderId(folderId);
          setSelectedMeetingId(null);
        }}
        onCreateFolder={createFolder}
        onRecordingFinished={refetch}
        vaultPath={vault.path}
        onChooseVault={chooseVault}
        onSaveOpenAiKey={saveKey}
      />
      <SidebarInset className="flex h-svh flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b p-2">
          <SidebarTrigger />
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          {selectedMeeting ? (
            <MeetingDetailView
              meeting={selectedMeeting}
              folders={folders}
              onBack={() => setSelectedMeetingId(null)}
              onMeetingUpdated={refetch}
            />
          ) : (
            <MeetingList
              meetings={visibleMeetings}
              loading={meetingsLoading}
              onSelect={setSelectedMeetingId}
            />
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
