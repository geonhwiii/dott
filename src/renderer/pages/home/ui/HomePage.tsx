import { useMemo, useState } from "react";
import { useVault } from "@/renderer/entities/vault";
import { useMeetings, meetingApi } from "@/renderer/entities/meeting";
import { useFolders } from "@/renderer/entities/folder";
import { useProfile } from "@/renderer/entities/profile";
import { useOpenAiKeyStatus } from "@/renderer/features/manage-settings";
import { RecorderProvider, RecordingIsland, RecordMenu } from "@/renderer/features/record-meeting";
import { Plus } from "reicon-react/icons/Plus";
import { Button } from "@/renderer/shared/ui/button";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/renderer/shared/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { MeetingList } from "./MeetingList";
import { MeetingDetailView } from "./MeetingDetailView";
import { OnboardingScreen } from "./OnboardingScreen";

export function HomePage() {
  const { vault, loading: vaultLoading, chooseVault } = useVault();
  const {
    meetings,
    loading: meetingsLoading,
    refetch,
  } = useMeetings(vault.path);
  const { folders, createFolder } = useFolders(vault.path);
  const { hasKey, saveKey } = useOpenAiKeyStatus();
  const { nickname, loading: profileLoading, saveNickname } = useProfile();

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(
    null,
  );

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

  const selectedFolder = useMemo(
    () => folders.find((folder) => folder.id === selectedFolderId) ?? null,
    [folders, selectedFolderId],
  );

  const handleCreateMeeting = async (title: string, meetingDate: string) => {
    await meetingApi.createManual(title, meetingDate);
    await refetch();
  };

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
    <RecorderProvider onFinished={refetch}>
      <SidebarProvider>
        <AppSidebar
          nickname={nickname}
          folders={folders}
          selectedFolderId={selectedFolderId}
          onSelectFolder={(folderId) => {
            setSelectedFolderId(folderId);
            setSelectedMeetingId(null);
          }}
          onCreateFolder={createFolder}
          vaultPath={vault.path}
          onChooseVault={chooseVault}
          onSaveOpenAiKey={saveKey}
          onSaveNickname={saveNickname}
        />
        <SidebarInset className="min-h-0">
          <div className="app-drag relative flex h-11 shrink-0 items-center gap-2 px-2">
            <SidebarTrigger className="app-no-drag size-8" />
            <RecordingIsland />
            <div className="app-no-drag ml-auto">
              <RecordMenu
                trigger={
                  <Button size="sm">
                    <Plus data-icon="inline-start" />
                    기록하기
                  </Button>
                }
              />
            </div>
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
                folders={folders}
                selectedFolder={selectedFolder}
                loading={meetingsLoading}
                onSelect={setSelectedMeetingId}
                onCreateMeeting={handleCreateMeeting}
              />
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </RecorderProvider>
  );
}
