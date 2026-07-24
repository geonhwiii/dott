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
import { CreateFolderDialog } from './CreateFolderDialog';
import { SettingsDialog } from './SettingsDialog';

interface AppSidebarProps {
  folders: Folder[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string) => Promise<void>;
  onRecordingFinished: () => void;
  vaultPath: string;
  onChooseVault: () => void;
  onSaveOpenAiKey: (key: string) => Promise<void>;
}

export function AppSidebar({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onRecordingFinished,
  vaultPath,
  onChooseVault,
  onSaveOpenAiKey,
}: AppSidebarProps) {
  return (
    <Sidebar>
      <SidebarHeader className="gap-3 p-3">
        <span className="px-1 text-sm font-semibold">Dott</span>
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
      <SidebarFooter>
        <SettingsDialog
          vaultPath={vaultPath}
          onChooseVault={onChooseVault}
          onSaveOpenAiKey={onSaveOpenAiKey}
          trigger={
            <Button variant="ghost" className="justify-start">
              <Settings data-icon="inline-start" />
              설정
            </Button>
          }
        />
      </SidebarFooter>
    </Sidebar>
  );
}
