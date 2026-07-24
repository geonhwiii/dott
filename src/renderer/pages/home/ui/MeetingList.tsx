import { useMemo, useState } from 'react';
import { Search } from 'reicon-react/icons/Search';
import { Plus } from 'reicon-react/icons/Plus';
import { Call } from 'reicon-react/icons/Call';
import { Folder as FolderIcon } from 'reicon-react/icons/Folder';
import { Home5 } from 'reicon-react/icons/Home5';
import type { Meeting } from '@/renderer/entities/meeting';
import type { Folder } from '@/renderer/entities/folder';
import { Input } from '@/renderer/shared/ui/input';
import { Button } from '@/renderer/shared/ui/button';
import { Badge } from '@/renderer/shared/ui/badge';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/renderer/shared/ui/empty';
import { CreateMeetingDialog } from './CreateMeetingDialog';

interface MeetingListProps {
  meetings: Meeting[];
  folders: Folder[];
  selectedFolder: Folder | null;
  loading: boolean;
  onSelect: (meetingId: string) => void;
  onCreateMeeting: (title: string, meetingDate: string) => Promise<void>;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function groupLabel(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일, ${WEEKDAYS[date.getDay()]}요일`;
}

export function MeetingList({
  meetings,
  folders,
  selectedFolder,
  loading,
  onSelect,
  onCreateMeeting,
}: MeetingListProps) {
  const [query, setQuery] = useState('');

  const folderById = useMemo(() => new Map(folders.map((folder) => [folder.id, folder])), [folders]);

  const filtered = useMemo(
    () => meetings.filter((meeting) => meeting.title.toLowerCase().includes(query.toLowerCase())),
    [meetings, query],
  );

  const grouped = useMemo(() => {
    const groups = new Map<string, Meeting[]>();
    for (const meeting of filtered) {
      const label = groupLabel(meeting.meetingDate ?? meeting.createdAt);
      const list = groups.get(label) ?? [];
      list.push(meeting);
      groups.set(label, list);
    }
    return groups;
  }, [filtered]);

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          {selectedFolder ? <FolderIcon className="size-6" /> : <Home5 className="size-6" />}
        </div>
        <h1 className="text-3xl font-bold">{selectedFolder ? selectedFolder.name : '전체 미팅'}</h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="검색"
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <CreateMeetingDialog
          onCreate={onCreateMeeting}
          trigger={
            <Button variant="outline" size="sm">
              <Plus data-icon="inline-start" />
              새 미팅
            </Button>
          }
        />
      </div>

      {!loading && filtered.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>아직 미팅이 없습니다</EmptyTitle>
            <EmptyDescription>녹음을 시작하면 여기에 표시됩니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        Array.from(grouped.entries()).map(([label, items]) => (
          <div key={label} className="flex flex-col gap-2">
            <h2 className="text-sm text-muted-foreground">{label}</h2>
            <ul className="flex flex-col gap-1">
              {items.map((meeting) => {
                const folder = meeting.folderId ? folderById.get(meeting.folderId) : undefined;
                return (
                  <li key={meeting.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(meeting.id)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-muted"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                        <Call className="size-4" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium">{meeting.title}</span>
                        <span className="text-xs text-muted-foreground">나</span>
                      </div>
                      {folder && (
                        <Badge variant="secondary">
                          <FolderIcon data-icon="inline-start" />
                          {folder.name}
                        </Badge>
                      )}
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {new Date(meeting.meetingDate ?? meeting.createdAt).toLocaleTimeString(
                          'ko-KR',
                          { hour: '2-digit', minute: '2-digit' },
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
