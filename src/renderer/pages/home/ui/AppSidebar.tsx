import { Plus } from 'reicon-react/icons/Plus';
import { Settings } from 'reicon-react/icons/Settings';
import { Folder as FolderIcon } from 'reicon-react/icons/Folder';
import { Home5 } from 'reicon-react/icons/Home5';
import type { Folder } from '@/renderer/entities/folder';
import { RecordButton } from '@/renderer/features/record-meeting';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/renderer/shared/ui/sidebar';
import { Button } from '@/renderer/shared/ui/button';
import { Logo } from '@/renderer/shared/ui/logo';
import { CreateFolderDialog } from './CreateFolderDialog';
import { SettingsDialog } from './SettingsDialog';

interface AppSidebarProps {
  nickname: string;
  folders: Folder[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string) => Promise<void>;
  onRecordingFinished: () => void;
  vaultPath: string;
  onChooseVault: () => void;
  onSaveOpenAiKey: (key: string) => Promise<void>;
  onSaveNickname: (nickname: string) => Promise<void>;
}

export function AppSidebar({
  nickname,
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onRecordingFinished,
  vaultPath,
  onChooseVault,
  onSaveOpenAiKey,
  onSaveNickname,
}: AppSidebarProps) {
  return (
    // Full-height, no outer margin — flush with the window's left/top/bottom
    // edges. The only padding is pt-11 to clear the native inset traffic
    // lights (Sidebar renders as `fixed inset-y-0`, so padding here — not
    // layout position in HomePage — is what actually pushes content down),
    // and that gap stays draggable so the window can still be moved from it.
    <Sidebar className="app-drag pt-11">
      <div className="app-no-drag flex h-full flex-col">
        <SidebarHeader className="gap-3 p-3">
          <Logo size="sm" className="px-1" />
          <RecordButton onFinished={onRecordingFinished} />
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
                  전체 미팅
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>폴더</SidebarGroupLabel>
            <CreateFolderDialog
              onCreate={onCreateFolder}
              trigger={
                <SidebarGroupAction>
                  <Plus />
                </SidebarGroupAction>
              }
            />
            <SidebarMenu>
              {folders.map((folder) => (
                <SidebarMenuItem key={folder.id}>
                  <SidebarMenuButton
                    isActive={selectedFolderId === folder.id}
                    onClick={() => onSelectFolder(folder.id)}
                  >
                    <FolderIcon />
                    {folder.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3">
          <div className="flex items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold">
              {nickname.slice(0, 1).toUpperCase()}
            </div>
            <span className="flex-1 truncate text-sm">{nickname}</span>
            <SettingsDialog
              nickname={nickname}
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
