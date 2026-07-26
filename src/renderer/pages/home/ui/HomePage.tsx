import { useCallback, useEffect, useMemo, useState } from "react";
import { useVault } from "@/renderer/entities/vault";
import { useMeetings, meetingApi } from "@/renderer/entities/meeting";
import { useFolders } from "@/renderer/entities/folder";
import { useProfile } from "@/renderer/entities/profile";
import { useOpenAiKeyStatus } from "@/renderer/features/manage-settings";
import {
  RecorderProvider,
  RecordingIsland,
  RecordMenu,
  useRecorderContext,
} from "@/renderer/features/record-meeting";
import { Plus } from "reicon-react/icons/Plus";
import { Button } from "@/renderer/shared/ui/button";
import { useT } from "@/renderer/shared/i18n";
import { useHotkey } from "@/renderer/shared/lib/useHotkey";
import { toast } from "@/renderer/shared/ui/toast";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/renderer/shared/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { MeetingList } from "./MeetingList";
import { MeetingDetailView } from "./MeetingDetailView";
import { OnboardingScreen } from "./OnboardingScreen";

/** ⌘⇧R로 녹음을 시작하고 정지한다. RecorderProvider 안에서만 쓸 수 있다. */
function RecordingHotkey(): null {
  const { state, start, stop } = useRecorderContext();

  useHotkey(
    "r",
    () => {
      if (state === "idle") void start();
      else if (state === "recording" || state === "paused") void stop();
    },
    { mod: true, shift: true, allowInInput: true },
  );

  return null;
}

export function HomePage() {
  const t = useT();
  const { vault, loading: vaultLoading, chooseVault } = useVault();
  const {
    meetings,
    loading: meetingsLoading,
    refetch,
    patchMeeting,
  } = useMeetings(vault.path);
  const { folders, createFolder, renameFolder, deleteFolder } = useFolders(
    vault.path,
  );
  const { hasKey, saveKey } = useOpenAiKeyStatus();
  const { nickname, loading: profileLoading, saveNickname } = useProfile();

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(
    null,
  );

  // 전사·요약은 main에서 백그라운드로 진행되므로 상태 변화를 구독해 화면에 반영한다.
  useEffect(() => {
    return window.api.recording.onStatusChanged((event) => {
      if (event.status === "ready") {
        // 전사/요약 본문까지 새로 받아와야 하므로 전체를 다시 읽는다.
        refetch();
        return;
      }
      patchMeeting(event.meetingId, {
        status: event.status,
        processingError: event.error,
      });
    });
  }, [refetch, patchMeeting]);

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

  const meetingCountByFolderId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const meeting of meetings) {
      if (!meeting.folderId) continue;
      counts.set(meeting.folderId, (counts.get(meeting.folderId) ?? 0) + 1);
    }
    return counts;
  }, [meetings]);

  const handleCreateMeeting = async (title: string, meetingDate: string) => {
    await meetingApi.createManual(title, meetingDate);
    await refetch();
  };

  const handleDeleteFolder = async (folderId: string) => {
    await deleteFolder(folderId);
    if (selectedFolderId === folderId) setSelectedFolderId(null);
    // 폴더가 사라지면 그 폴더에 있던 미팅의 folderId도 NULL이 되므로 다시 읽는다.
    await refetch();
  };

  const handleMoveMeeting = async (
    meetingId: string,
    folderId: string | null,
  ) => {
    await meetingApi.updateFolder(meetingId, folderId);
    patchMeeting(meetingId, { folderId });
  };

  const handleRenameMeeting = async (meetingId: string, title: string) => {
    await meetingApi.updateTitle(meetingId, title);
    patchMeeting(meetingId, { title });
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    await meetingApi.delete(meetingId);
    if (selectedMeetingId === meetingId) setSelectedMeetingId(null);
    await refetch();
  };

  const handleNotesSaved = useCallback(
    (meetingId: string, notes: string) => {
      patchMeeting(meetingId, { notes });
    },
    [patchMeeting],
  );

  const handleExportMeeting = useCallback(
    async (meetingId: string) => {
      try {
        const fileName = await meetingApi.exportMarkdown(meetingId);
        if (!fileName) return;
        toast.add({ title: t("meeting.exported", { fileName }), type: "success" });
      } catch (error) {
        toast.add({
          title: t("meeting.exportFailed"),
          description: error instanceof Error ? error.message : String(error),
          type: "error",
        });
      }
    },
    [t],
  );

  // 상세화면에서 Escape로 목록으로 돌아온다.
  useHotkey("Escape", () => setSelectedMeetingId(null), {
    enabled: selectedMeetingId !== null,
  });

  if (vaultLoading || hasKey === null || profileLoading) {
    return null;
  }

  // OpenAI 키는 전사·요약에만 필요하다. 없어도 녹음과 노트는 쓸 수 있어야 하므로
  // 온보딩을 막지 않는다.
  if (!vault.path || !nickname) {
    return (
      <OnboardingScreen
        vaultPath={vault.path}
        onChooseVault={chooseVault}
        onComplete={async ({ nickname: newNickname, openAiKey }) => {
          await saveNickname(newNickname);
          if (openAiKey) await saveKey(openAiKey);
        }}
      />
    );
  }

  return (
    <RecorderProvider
      onFinished={refetch}
      onMeetingStarted={setSelectedMeetingId}
    >
      <SidebarProvider>
        <AppSidebar
          nickname={nickname}
          folders={folders}
          meetingCountByFolderId={meetingCountByFolderId}
          selectedFolderId={selectedFolderId}
          onSelectFolder={(folderId) => {
            setSelectedFolderId(folderId);
            setSelectedMeetingId(null);
          }}
          onCreateFolder={createFolder}
          onRenameFolder={renameFolder}
          onDeleteFolder={handleDeleteFolder}
          hasOpenAiKey={hasKey}
          vaultPath={vault.path}
          onChooseVault={chooseVault}
          onSaveOpenAiKey={saveKey}
          onSaveNickname={saveNickname}
        />
        <RecordingHotkey />
        <SidebarInset className="min-h-0">
          <div className="app-drag relative flex h-11 shrink-0 items-center gap-2 px-2">
            <SidebarTrigger className="app-no-drag size-8" />
            <RecordingIsland />
            <div className="app-no-drag ml-auto">
              <RecordMenu
                trigger={
                  <Button size="sm">
                    <Plus data-icon="inline-start" />
                    {t('record.button')}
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
                onNotesSaved={handleNotesSaved}
                onExport={handleExportMeeting}
              />
            ) : (
              <MeetingList
                meetings={visibleMeetings}
                folders={folders}
                selectedFolder={selectedFolder}
                loading={meetingsLoading}
                onSelect={setSelectedMeetingId}
                onCreateMeeting={handleCreateMeeting}
                onMoveMeeting={handleMoveMeeting}
                onRenameMeeting={handleRenameMeeting}
                onDeleteMeeting={handleDeleteMeeting}
                onExportMeeting={handleExportMeeting}
              />
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </RecorderProvider>
  );
}
