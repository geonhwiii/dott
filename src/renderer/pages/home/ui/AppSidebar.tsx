import { useState } from "react";
import { Plus } from "reicon-react/icons/Plus";
import { Settings } from "reicon-react/icons/Settings";
import { Edit } from "reicon-react/icons/Edit";
import { Trash } from "reicon-react/icons/Trash";
import { Folder as FolderIcon } from "reicon-react/icons/Folder";
import { Home5 } from "reicon-react/icons/Home5";
import { AlertTriangle } from "reicon-react/icons/AlertTriangle";
import { MoreHorizontal } from "lucide-react";
import type { Folder } from "@/renderer/entities/folder";
import { RecordButton } from "@/renderer/features/record-meeting";
import { useT, type TranslateFn } from "@/renderer/shared/i18n";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/renderer/shared/ui/sidebar";
import { Button } from "@/renderer/shared/ui/button";
import { Logo } from "@/renderer/shared/ui/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/renderer/shared/ui/dropdown-menu";
import { ConfirmDialog } from "@/renderer/shared/ui/confirm-dialog";
import { PromptDialog } from "@/renderer/shared/ui/prompt-dialog";
import { SettingsDialog } from "./SettingsDialog";

interface AppSidebarProps {
  nickname: string;
  folders: Folder[];
  meetingCountByFolderId: Map<string, number>;
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string) => Promise<void>;
  onRenameFolder: (folderId: string, name: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
  hasOpenAiKey: boolean;
  vaultPath: string;
  onChooseVault: () => void;
  onSaveOpenAiKey: (key: string) => Promise<void>;
  onSaveNickname: (nickname: string) => Promise<void>;
}

interface FolderMenuItemProps {
  t: TranslateFn;
  folder: Folder;
  meetingCount: number;
  isActive: boolean;
  onSelect: () => void;
  onRename: (name: string) => Promise<void>;
  onDelete: () => Promise<void>;
}

function FolderMenuItem({
  t,
  folder,
  meetingCount,
  isActive,
  onSelect,
  onRename,
  onDelete,
}: FolderMenuItemProps) {
  // 드롭다운 항목을 누르면 메뉴가 닫히므로 다이얼로그는 바깥에서 제어한다.
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} onClick={onSelect}>
        <FolderIcon />
        <span className="flex-1 truncate">{folder.name}</span>
        <span className="text-xs tabular-nums text-muted-foreground group-hover/menu-item:opacity-0">
          {meetingCount}
        </span>
      </SidebarMenuButton>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction showOnHover>
              <MoreHorizontal />
            </SidebarMenuAction>
          }
        />
        <DropdownMenuContent align="start" className="w-auto min-w-40">
          <DropdownMenuItem
            onClick={() => setRenaming(true)}
            className="whitespace-nowrap"
          >
            <Edit data-icon="inline-start" />
            {t('common.rename')}
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleting(true)}
            className="whitespace-nowrap"
          >
            <Trash data-icon="inline-start" />
            {t('common.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <PromptDialog
        title={t('folder.rename')}
        label={t('folder.name')}
        initialValue={folder.name}
        onSubmit={onRename}
        open={renaming}
        onOpenChange={setRenaming}
      />
      <ConfirmDialog
        title={t('folder.delete')}
        description={t('folder.deleteConfirm', { name: folder.name })}
        onConfirm={onDelete}
        open={deleting}
        onOpenChange={setDeleting}
      />
    </SidebarMenuItem>
  );
}

export function AppSidebar({
  nickname,
  folders,
  meetingCountByFolderId,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  hasOpenAiKey,
  vaultPath,
  onChooseVault,
  onSaveOpenAiKey,
  onSaveNickname,
}: AppSidebarProps) {
  const t = useT();

  return (
    <Sidebar className="app-drag" variant="floating">
      <div className="app-no-drag flex h-full flex-col">
        <SidebarHeader className="gap-3 px-3">
          <Logo size="lg" />
          <RecordButton />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={selectedFolderId === null}
                  onClick={() => onSelectFolder(null)}
                >
                  <Home5 />
                  {t('sidebar.allMeetings')}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>{t('sidebar.folders')}</SidebarGroupLabel>
            <PromptDialog
              title={t('folder.new')}
              label={t('folder.name')}
              submitLabel={t('common.create')}
              onSubmit={onCreateFolder}
              trigger={
                <SidebarGroupAction>
                  <Plus />
                </SidebarGroupAction>
              }
            />
            <SidebarMenu>
              {folders.map((folder) => (
                <FolderMenuItem
                  key={folder.id}
                  t={t}
                  folder={folder}
                  meetingCount={meetingCountByFolderId.get(folder.id) ?? 0}
                  isActive={selectedFolderId === folder.id}
                  onSelect={() => onSelectFolder(folder.id)}
                  onRename={(name) => onRenameFolder(folder.id, name)}
                  onDelete={() => onDeleteFolder(folder.id)}
                />
              ))}
              {folders.length === 0 && (
                <p className="px-2 py-1 text-xs text-muted-foreground">
                  {t('sidebar.noFolders')}
                </p>
              )}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3">
          {!hasOpenAiKey && (
            <SettingsDialog
              nickname={nickname}
              hasOpenAiKey={hasOpenAiKey}
              vaultPath={vaultPath}
              onChooseVault={onChooseVault}
              onSaveOpenAiKey={onSaveOpenAiKey}
              onSaveNickname={onSaveNickname}
              trigger={
                <button
                  type="button"
                  className="flex items-start gap-2 rounded-lg border p-2 text-left text-xs text-muted-foreground hover:bg-sidebar-accent"
                >
                  <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                  <span>{t('sidebar.missingKeyNotice')}</span>
                </button>
              }
            />
          )}
          <div className="flex items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold">
              {nickname.slice(0, 1).toUpperCase()}
            </div>
            <span className="flex-1 truncate text-sm">{nickname}</span>
            <SettingsDialog
              nickname={nickname}
              hasOpenAiKey={hasOpenAiKey}
              vaultPath={vaultPath}
              onChooseVault={onChooseVault}
              onSaveOpenAiKey={onSaveOpenAiKey}
              onSaveNickname={onSaveNickname}
              trigger={
                <Button variant="ghost" size="icon" className="size-7 shrink-0">
                  <Settings />
                </Button>
              }
            />
          </div>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}
