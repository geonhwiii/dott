import { useMemo, useState } from 'react';
import { useVault } from '@/renderer/entities/vault';
import { useMeetings } from '@/renderer/entities/meeting';
import { useFolders } from '@/renderer/entities/folder';
import { useProfile } from '@/renderer/entities/profile';
import { useOpenAiKeyStatus } from '@/renderer/features/manage-settings';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/renderer/shared/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { MeetingList } from './MeetingList';
import { MeetingDetailView } from './MeetingDetailView';
import { OnboardingScreen } from './OnboardingScreen';

export function HomePage() {
  const { vault, loading: vaultLoading, chooseVault } = useVault();
  const { meetings, loading: meetingsLoading, refetch } = useMeetings(vault.path);
  const { folders, createFolder } = useFolders(vault.path);
  const { hasKey, saveKey } = useOpenAiKeyStatus();
  const { nickname, loading: profileLoading, saveNickname } = useProfile();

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

  if (vaultLoading || hasKey === null || profileLoading) {
    return null;
  }

  if (!vault.path || !hasKey || !nickname) {
    return (
      <OnboardingScreen
        vaultPath={vault.path}
        onChooseVault={chooseVault}
        onComplete={async ({ nickname: newNickname, openAiKey }) => {
          await Promise.all([saveNickname(newNickname), saveKey(openAiKey)]);
        }}
      />
    );
  }

  return (
    <SidebarProvider className="h-screen flex-col">
      {/*
        A single strip spanning the full window width, above the sidebar and
        content, doubles as the title bar: it's draggable (app-drag) so the
        window can be moved from anywhere in it, and it reserves the left
        ~88px for the native inset traffic lights (see src/main/index.ts).
      */}
      <div className="app-drag flex h-11 shrink-0 items-center gap-2 pl-[88px]">
        <SidebarTrigger className="app-no-drag" />
      </div>
      <div className="flex min-h-0 flex-1">
        <AppSidebar
          nickname={nickname}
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
          onSaveNickname={saveNickname}
        />
        <SidebarInset className="min-h-0 overflow-auto">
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
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
