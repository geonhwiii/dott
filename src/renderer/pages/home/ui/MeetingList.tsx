import { useMemo, useState } from 'react';
import { Search } from 'reicon-react/icons/Search';
import { Plus } from 'reicon-react/icons/Plus';
import type { Meeting } from '@/renderer/entities/meeting';
import { Input } from '@/renderer/shared/ui/input';
import { Button } from '@/renderer/shared/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/renderer/shared/ui/empty';
import { CreateMeetingDialog } from './CreateMeetingDialog';

interface MeetingListProps {
  meetings: Meeting[];
  loading: boolean;
  onSelect: (meetingId: string) => void;
  onCreateMeeting: (title: string, meetingDate: string) => Promise<void>;
}

function groupLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (diffDays === 0) return '오늘';
  if (diffDays === 1) return '어제';
  if (diffDays < 7) return '이번 주';
  return '이전';
}

export function MeetingList({ meetings, loading, onSelect, onCreateMeeting }: MeetingListProps) {
  const [query, setQuery] = useState('');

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
      <div className="flex items-center gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="미팅 검색"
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
            <h2 className="text-xs font-medium text-muted-foreground">{label}</h2>
            <ul className="flex flex-col gap-1">
              {items.map((meeting) => (
                <li key={meeting.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(meeting.id)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-muted"
                  >
                    <span>{meeting.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(meeting.meetingDate ?? meeting.createdAt).toLocaleTimeString(
                        'ko-KR',
                        { hour: '2-digit', minute: '2-digit' },
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
