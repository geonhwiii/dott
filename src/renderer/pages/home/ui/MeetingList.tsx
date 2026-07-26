import { useMemo, useRef, useState } from 'react';
import { Search } from 'reicon-react/icons/Search';
import { Plus } from 'reicon-react/icons/Plus';
import { Call } from 'reicon-react/icons/Call';
import { Edit } from 'reicon-react/icons/Edit';
import { Trash } from 'reicon-react/icons/Trash';
import { Download } from 'reicon-react/icons/Download';
import { AlertTriangle } from 'reicon-react/icons/AlertTriangle';
import { Folder as FolderIcon } from 'reicon-react/icons/Folder';
import { Home5 } from 'reicon-react/icons/Home5';
import { MoreHorizontal } from 'lucide-react';
import type { Meeting } from '@/renderer/entities/meeting';
import type { Folder } from '@/renderer/entities/folder';
import { useLocale, useT, type TranslateFn } from '@/renderer/shared/i18n';
import { useHotkey } from '@/renderer/shared/lib/useHotkey';
import { Input } from '@/renderer/shared/ui/input';
import { Button } from '@/renderer/shared/ui/button';
import { Badge } from '@/renderer/shared/ui/badge';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/renderer/shared/ui/empty';
import { ConfirmDialog } from '@/renderer/shared/ui/confirm-dialog';
import { PromptDialog } from '@/renderer/shared/ui/prompt-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/renderer/shared/ui/dropdown-menu';
import { CreateMeetingDialog } from './CreateMeetingDialog';

interface MeetingListProps {
  meetings: Meeting[];
  folders: Folder[];
  selectedFolder: Folder | null;
  loading: boolean;
  onSelect: (meetingId: string) => void;
  onCreateMeeting: (title: string, meetingDate: string) => Promise<void>;
  onMoveMeeting: (meetingId: string, folderId: string | null) => Promise<void>;
  onRenameMeeting: (meetingId: string, title: string) => Promise<void>;
  onDeleteMeeting: (meetingId: string) => Promise<void>;
  onExportMeeting: (meetingId: string) => Promise<void>;
}

function groupLabel(dateStr: string, locale: string): string {
  return new Date(dateStr).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
}

function formatTime(dateStr: string, locale: string): string {
  return new Date(dateStr).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
}

/**
 * 제목이 아니라 본문(노트·요약·전사·참석자)에서 걸린 결과는 왜 걸렸는지 보여줘야 하므로
 * 매치 지점 앞뒤를 잘라 한 줄 스니펫을 만든다.
 */
function findSnippet(meeting: Meeting, query: string): string | null {
  const fields = [meeting.notes, meeting.summary, meeting.transcript, meeting.participants];
  for (const field of fields) {
    if (!field) continue;
    const index = field.toLowerCase().indexOf(query);
    if (index === -1) continue;
    const start = Math.max(0, index - 30);
    const end = Math.min(field.length, index + query.length + 70);
    const body = field.slice(start, end).replace(/\s+/g, ' ').trim();
    return `${start > 0 ? '…' : ''}${body}${end < field.length ? '…' : ''}`;
  }
  return null;
}

interface SearchResult {
  meeting: Meeting;
  snippet: string | null;
}

function StatusIcon({ status }: { status: Meeting['status'] }) {
  if (status === 'recording') {
    return <span className="size-2.5 animate-pulse rounded-full bg-destructive" />;
  }
  if (status === 'processing') {
    return (
      <span className="size-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
    );
  }
  if (status === 'failed') {
    return <AlertTriangle className="size-4 text-destructive" />;
  }
  return <Call className="size-4" />;
}

interface MeetingRowProps {
  meeting: Meeting;
  folder: Folder | undefined;
  folders: Folder[];
  snippet: string | null;
  locale: string;
  t: TranslateFn;
  onSelect: () => void;
  onMove: (folderId: string | null) => Promise<void>;
  onRename: (title: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onExport: () => Promise<void>;
}

function MeetingRow({
  meeting,
  folder,
  folders,
  snippet,
  locale,
  t,
  onSelect,
  onMove,
  onRename,
  onDelete,
  onExport,
}: MeetingRowProps) {
  // 드롭다운 항목을 누르면 메뉴가 닫히므로 다이얼로그는 바깥에서 제어한다.
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <li className="group/item flex items-center rounded-lg hover:bg-muted">
      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2 text-left"
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground group-hover/item:bg-background">
          <StatusIcon status={meeting.status} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{meeting.title}</span>
          <span className="truncate text-xs text-muted-foreground">
            {snippet ?? t('common.me')}
          </span>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-2 pr-2">
        {folder && (
          <Badge variant="secondary">
            <FolderIcon data-icon="inline-start" />
            {folder.name}
          </Badge>
        )}
        <span className="text-xs text-muted-foreground">
          {formatTime(meeting.meetingDate ?? meeting.createdAt, locale)}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 group-hover/item:opacity-100 aria-expanded:opacity-100"
              >
                <MoreHorizontal />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-auto min-w-40">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="whitespace-nowrap">
                <FolderIcon data-icon="inline-start" />
                {t('folder.moveTo')}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-auto min-w-40">
                <DropdownMenuItem
                  onClick={() => onMove(null)}
                  className="whitespace-nowrap"
                  disabled={meeting.folderId === null}
                >
                  {t('folder.none')}
                </DropdownMenuItem>
                {folders.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    onClick={() => onMove(item.id)}
                    className="whitespace-nowrap"
                    disabled={meeting.folderId === item.id}
                  >
                    {item.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onClick={() => setRenaming(true)} className="whitespace-nowrap">
              <Edit data-icon="inline-start" />
              {t('common.rename')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExport} className="whitespace-nowrap">
              <Download data-icon="inline-start" />
              {t('meeting.exportMarkdown')}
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
      </div>

      <PromptDialog
        title={t('meeting.rename')}
        label={t('meeting.title')}
        initialValue={meeting.title}
        onSubmit={onRename}
        open={renaming}
        onOpenChange={setRenaming}
      />
      <ConfirmDialog
        title={t('meeting.delete')}
        description={t('meeting.deleteConfirm', { title: meeting.title })}
        onConfirm={onDelete}
        open={deleting}
        onOpenChange={setDeleting}
      />
    </li>
  );
}

export function MeetingList({
  meetings,
  folders,
  selectedFolder,
  loading,
  onSelect,
  onCreateMeeting,
  onMoveMeeting,
  onRenameMeeting,
  onDeleteMeeting,
  onExportMeeting,
}: MeetingListProps) {
  const t = useT();
  const { intl } = useLocale();
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement | null>(null);

  useHotkey('f', () => searchRef.current?.select(), { mod: true, allowInInput: true });

  const trimmedQuery = query.trim().toLowerCase();
  const searching = trimmedQuery.length > 0;

  const folderById = useMemo(() => new Map(folders.map((folder) => [folder.id, folder])), [folders]);

  const results = useMemo<SearchResult[]>(() => {
    if (!searching) return meetings.map((meeting) => ({ meeting, snippet: null }));

    const matched: SearchResult[] = [];
    for (const meeting of meetings) {
      const titleMatch = meeting.title.toLowerCase().includes(trimmedQuery);
      const snippet = findSnippet(meeting, trimmedQuery);
      if (titleMatch || snippet) matched.push({ meeting, snippet: titleMatch ? null : snippet });
    }
    return matched;
  }, [meetings, trimmedQuery, searching]);

  const grouped = useMemo(() => {
    const groups = new Map<string, SearchResult[]>();
    for (const result of results) {
      const label = groupLabel(result.meeting.meetingDate ?? result.meeting.createdAt, intl);
      const list = groups.get(label) ?? [];
      list.push(result);
      groups.set(label, list);
    }
    return groups;
  }, [results, intl]);

  const renderRow = ({ meeting, snippet }: SearchResult) => {
    const folder = meeting.folderId ? folderById.get(meeting.folderId) : undefined;
    return (
      <MeetingRow
        key={meeting.id}
        meeting={meeting}
        folder={folder}
        folders={folders}
        snippet={snippet}
        locale={intl}
        t={t}
        onSelect={() => onSelect(meeting.id)}
        onMove={(folderId) => onMoveMeeting(meeting.id, folderId)}
        onRename={(title) => onRenameMeeting(meeting.id, title)}
        onDelete={() => onDeleteMeeting(meeting.id)}
        onExport={() => onExportMeeting(meeting.id)}
      />
    );
  };

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          {selectedFolder ? <FolderIcon className="size-6" /> : <Home5 className="size-6" />}
        </div>
        <h1 className="text-3xl font-bold">
          {selectedFolder ? selectedFolder.name : t('sidebar.allMeetings')}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchRef}
            placeholder={t('meetingList.searchPlaceholder')}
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
              {t('meetingList.newMeeting')}
            </Button>
          }
        />
      </div>

      {!loading && results.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              {searching ? t('meetingList.noResults') : t('meetingList.empty')}
            </EmptyTitle>
            <EmptyDescription>
              {searching ? t('meetingList.noResultsHint') : t('meetingList.emptyHint')}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : searching ? (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm text-muted-foreground">
            {t('meetingList.resultCount', { count: results.length })}
          </h2>
          <ul className="flex flex-col gap-1">{results.map(renderRow)}</ul>
        </div>
      ) : (
        Array.from(grouped.entries()).map(([label, items]) => (
          <div key={label} className="flex flex-col gap-2">
            <h2 className="text-sm text-muted-foreground">{label}</h2>
            <ul className="flex flex-col gap-1">{items.map(renderRow)}</ul>
          </div>
        ))
      )}
    </div>
  );
}
