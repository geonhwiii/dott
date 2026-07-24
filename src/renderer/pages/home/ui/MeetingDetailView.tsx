import { useEffect, useState } from 'react';
import { ArrowLeft } from 'reicon-react/icons/ArrowLeft';
import { Refresh } from 'reicon-react/icons/Refresh';
import { Send } from 'reicon-react/icons/Send';
import { Share } from 'reicon-react/icons/Share';
import type { Meeting } from '@/renderer/entities/meeting';
import { meetingApi } from '@/renderer/entities/meeting';
import type { Folder } from '@/renderer/entities/folder';
import { actionItemApi, type ActionItem } from '@/renderer/entities/action-item';
import { recordingSegmentApi, type RecordingSegment } from '@/renderer/entities/recording-segment';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/renderer/shared/ui/tabs';
import { Button } from '@/renderer/shared/ui/button';
import { Badge } from '@/renderer/shared/ui/badge';
import { ScrollArea } from '@/renderer/shared/ui/scroll-area';
import { toast } from '@/renderer/shared/ui/toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/renderer/shared/ui/select';
import { SegmentAudioPlayer } from './SegmentAudioPlayer';
import { NotesEditor } from './NotesEditor';

interface MeetingDetailViewProps {
  meeting: Meeting;
  folders: Folder[];
  onBack: () => void;
  onMeetingUpdated: () => void;
}

export function MeetingDetailView({
  meeting,
  folders,
  onBack,
  onMeetingUpdated,
}: MeetingDetailViewProps) {
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [segments, setSegments] = useState<RecordingSegment[]>([]);
  const [regenerating, setRegenerating] = useState(false);
  const [sendingItemId, setSendingItemId] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    actionItemApi.listForMeeting(meeting.id).then(setActionItems);
    recordingSegmentApi.listForMeeting(meeting.id).then(setSegments);
  }, [meeting.id]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    await meetingApi.regenerateSummary(meeting.id);
    setRegenerating(false);
    onMeetingUpdated();
  };

  const handleSendToJira = async (item: ActionItem) => {
    setSendingItemId(item.id);
    try {
      const { jiraIssueKey } = await actionItemApi.sendToJira(item.id);
      setActionItems((prev) =>
        prev.map((existing) =>
          existing.id === item.id ? { ...existing, jiraIssueKey } : existing,
        ),
      );
      toast.add({ title: `${jiraIssueKey} 이슈가 생성되었습니다`, type: 'success' });
    } catch (error) {
      toast.add({
        title: 'Jira 이슈 생성 실패',
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    } finally {
      setSendingItemId(null);
    }
  };

  const handleShareToSlack = async () => {
    setSharing(true);
    try {
      await meetingApi.shareToSlack(meeting.id);
      toast.add({ title: 'Slack에 공유했습니다', type: 'success' });
    } catch (error) {
      toast.add({
        title: 'Slack 공유 실패',
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    } finally {
      setSharing(false);
    }
  };

  const folderItems = [
    { label: '폴더 없음', value: null as string | null },
    ...folders.map((folder) => ({ label: folder.name, value: folder.id })),
  ];

  return (
    <div className="flex h-full flex-col p-8">
      <div className="mb-4 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
        </Button>
        <h1 className="flex-1 text-lg font-semibold">{meeting.title}</h1>
        <Select
          items={folderItems}
          value={meeting.folderId}
          onValueChange={async (folderId: string | null) => {
            await meetingApi.updateFolder(meeting.id, folderId);
            onMeetingUpdated();
          }}
        >
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {folderItems.map((item) => (
              <SelectItem key={item.value ?? 'none'} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="transcript" className="flex min-h-0 flex-1 flex-col">
        <TabsList>
          <TabsTrigger value="transcript">전사</TabsTrigger>
          <TabsTrigger value="summary">요약</TabsTrigger>
          <TabsTrigger value="action-items">액션 아이템</TabsTrigger>
          <TabsTrigger value="notes">노트</TabsTrigger>
        </TabsList>

        <TabsContent value="transcript" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            {segments.length > 0 && (
              <div className="mb-4 flex flex-col gap-2">
                {segments.map((segment) => (
                  <SegmentAudioPlayer key={segment.id} segment={segment} />
                ))}
              </div>
            )}
            <p className="whitespace-pre-wrap text-sm">
              {meeting.transcript ?? '전사된 내용이 없습니다.'}
            </p>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="summary">
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={handleRegenerate}
                disabled={regenerating || !meeting.transcript}
              >
                <Refresh data-icon="inline-start" />
                {regenerating ? '생성 중...' : '다시 생성'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={handleShareToSlack}
                disabled={sharing || !meeting.summary}
              >
                <Share data-icon="inline-start" />
                {sharing ? '공유 중...' : 'Slack으로 공유'}
              </Button>
            </div>
            <p className="whitespace-pre-wrap text-sm">
              {meeting.summary ?? '아직 요약이 없습니다.'}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="action-items">
          <ul className="flex flex-col gap-2">
            {actionItems.length === 0 && (
              <p className="text-sm text-muted-foreground">아직 액션 아이템이 없습니다.</p>
            )}
            {actionItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-lg border p-3 text-sm"
              >
                <span>{item.content}</span>
                {item.jiraIssueKey ? (
                  <Badge variant="secondary">{item.jiraIssueKey}</Badge>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSendToJira(item)}
                    disabled={sendingItemId === item.id}
                  >
                    <Send data-icon="inline-start" />
                    {sendingItemId === item.id ? '전송 중...' : 'Jira로 보내기'}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="notes">
          <NotesEditor meetingId={meeting.id} initialContent={meeting.notes ?? ''} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
