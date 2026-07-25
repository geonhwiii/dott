import { useEffect, useState } from 'react';
import { ArrowLeft } from 'reicon-react/icons/ArrowLeft';
import { AlertTriangle } from 'reicon-react/icons/AlertTriangle';
import { PauseCircle } from 'reicon-react/icons/PauseCircle';
import { Mic } from 'reicon-react/icons/Mic';
import { Stop } from 'reicon-react/icons/Stop';
import { Refresh } from 'reicon-react/icons/Refresh';
import { Send } from 'reicon-react/icons/Send';
import { Share } from 'reicon-react/icons/Share';
import { Trash } from 'reicon-react/icons/Trash';
import { Copy } from 'reicon-react/icons/Copy';
import { Folder as FolderIcon } from 'reicon-react/icons/Folder';
import { Users } from 'reicon-react/icons/Users';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Meeting } from '@/renderer/entities/meeting';
import { meetingApi } from '@/renderer/entities/meeting';
import type { Folder } from '@/renderer/entities/folder';
import { actionItemApi, type ActionItem } from '@/renderer/entities/action-item';
import { recordingSegmentApi, type RecordingSegment } from '@/renderer/entities/recording-segment';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/renderer/shared/ui/tabs';
import { Button } from '@/renderer/shared/ui/button';
import { Badge } from '@/renderer/shared/ui/badge';
import { DateTimePicker } from '@/renderer/shared/ui/date-time-picker';
import { ScrollArea } from '@/renderer/shared/ui/scroll-area';
import { toast } from '@/renderer/shared/ui/toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/renderer/shared/ui/select';
import { ConfirmDialog } from '@/renderer/shared/ui/confirm-dialog';
import { formatDuration } from '@/renderer/shared/utils/formatDuration';
import { useRecorderContext } from '@/renderer/features/record-meeting';
import { AudioPlayerRow } from './AudioPlayerRow';
import { NotesEditor } from './NotesEditor';

const summaryMarkdownComponents: Components = {
  h1: ({ children }) => (
    <h3 className="mt-4 text-base font-bold text-foreground first:mt-0">{children}</h3>
  ),
  h2: ({ children }) => (
    <h3 className="mt-4 text-base font-bold text-foreground first:mt-0">{children}</h3>
  ),
  h3: ({ children }) => <h4 className="mt-3 text-sm font-semibold text-foreground">{children}</h4>,
  p: ({ children }) => <p className="text-sm leading-relaxed text-foreground">{children}</p>,
  ul: ({ children }) => (
    <ul className="flex flex-col gap-1.5 pl-4 text-sm marker:text-muted-foreground">{children}</ul>
  ),
  li: ({ children }) => <li className="leading-relaxed text-foreground">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
};

interface MeetingDetailViewProps {
  meeting: Meeting;
  folders: Folder[];
  onBack: () => void;
  onMeetingUpdated: () => void;
  onNotesSaved: (meetingId: string, notes: string) => void;
}

export function MeetingDetailView({
  meeting,
  folders,
  onBack,
  onMeetingUpdated,
  onNotesSaved,
}: MeetingDetailViewProps) {
  const recorder = useRecorderContext();
  const isLiveRecording = recorder.activeMeetingId === meeting.id;
  const isProcessing = meeting.status === 'processing';
  const isFailed = meeting.status === 'failed';
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [segments, setSegments] = useState<RecordingSegment[]>([]);
  const [regenerating, setRegenerating] = useState(false);
  const [sendingItemId, setSendingItemId] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(meeting.title);
  const [participantsDraft, setParticipantsDraft] = useState(meeting.participants ?? '');

  useEffect(() => {
    actionItemApi.listForMeeting(meeting.id).then(setActionItems);
    recordingSegmentApi.listForMeeting(meeting.id).then(setSegments);
  }, [meeting.id]);

  useEffect(() => {
    setTitleDraft(meeting.title);
  }, [meeting.id, meeting.title]);

  useEffect(() => {
    setParticipantsDraft(meeting.participants ?? '');
  }, [meeting.id, meeting.participants]);

  const handleTitleBlur = async () => {
    const trimmed = titleDraft.trim();
    if (!trimmed || trimmed === meeting.title) {
      setTitleDraft(meeting.title);
      return;
    }
    await meetingApi.updateTitle(meeting.id, trimmed);
    onMeetingUpdated();
  };

  const handleParticipantsBlur = async () => {
    if (participantsDraft === (meeting.participants ?? '')) return;
    await meetingApi.updateParticipants(meeting.id, participantsDraft);
    onMeetingUpdated();
  };

  const handleMeetingDateChange = async (isoString: string) => {
    await meetingApi.updateMeetingDate(meeting.id, isoString);
    onMeetingUpdated();
  };

  const handleDelete = async () => {
    await meetingApi.delete(meeting.id);
    onBack();
    onMeetingUpdated();
  };

  const handleRetryProcessing = async () => {
    // main이 상태를 'processing'으로 바꾸고 이벤트로 알려준다.
    await window.api.recording.finish(meeting.id);
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    await meetingApi.regenerateSummary(meeting.id);
    setRegenerating(false);
    onMeetingUpdated();
  };

  const handleCopySummary = async () => {
    if (!meeting.summary) return;
    await navigator.clipboard.writeText(meeting.summary);
    toast.add({ title: '요약을 복사했습니다', type: 'success' });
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
      <div className="mb-4 flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="opacity-60 hover:opacity-100"
          onClick={onBack}
        >
          <ArrowLeft />
        </Button>
        <input
          className="flex-1 rounded px-1 -mx-1 bg-transparent text-2xl font-bold outline-none focus:ring-2 focus:ring-ring"
          value={titleDraft}
          onChange={(event) => setTitleDraft(event.target.value)}
          onBlur={handleTitleBlur}
        />
        <ConfirmDialog
          title="미팅 삭제"
          description={`"${meeting.title}"을(를) 삭제하시겠습니까? 녹음 파일과 전사 내용이 모두 삭제되며 되돌릴 수 없습니다.`}
          onConfirm={handleDelete}
          trigger={
            <Button variant="ghost" size="icon" className="opacity-60 hover:opacity-100">
              <Trash />
            </Button>
          }
        />
      </div>

      <div className="mb-3 flex items-center gap-2 pl-11">
        <span className="mr-1 text-xs text-muted-foreground">프로퍼티</span>
        <DateTimePicker
          variant="ghost"
          value={meeting.meetingDate ?? meeting.createdAt}
          onChange={handleMeetingDateChange}
        />
        <Select
          items={folderItems}
          value={meeting.folderId}
          onValueChange={async (folderId: string | null) => {
            await meetingApi.updateFolder(meeting.id, folderId);
            onMeetingUpdated();
          }}
        >
          <SelectTrigger size="sm" className="gap-1.5 border-transparent bg-transparent font-normal hover:bg-muted">
            <FolderIcon className="size-3.5" />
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
        <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm hover:bg-muted">
          <Users className="size-3.5 text-muted-foreground" />
          <input
            className="w-32 bg-transparent outline-none placeholder:text-muted-foreground"
            placeholder="참석자"
            value={participantsDraft}
            onChange={(event) => setParticipantsDraft(event.target.value)}
            onBlur={handleParticipantsBlur}
          />
        </div>
      </div>

      {isLiveRecording ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">녹음</span>
          <div className="flex items-center gap-3 rounded-lg border px-3 py-2">
            <span
              className={`size-2 rounded-full ${
                recorder.state === 'paused' ? 'bg-muted-foreground' : 'animate-pulse bg-destructive'
              }`}
            />
            <span className="text-sm tabular-nums">
              {formatDuration(recorder.elapsedSeconds)}
            </span>
            {recorder.state === 'recording' ? (
              <Button variant="ghost" size="icon-sm" onClick={recorder.pause}>
                <PauseCircle />
              </Button>
            ) : (
              <Button variant="ghost" size="icon-sm" onClick={recorder.resume}>
                <Mic />
              </Button>
            )}
            <Button variant="ghost" size="icon-sm" onClick={recorder.stop}>
              <Stop />
            </Button>
          </div>
          <span className="text-xs text-muted-foreground">
            녹음하면서 아래 노트에 바로 메모할 수 있습니다
          </span>
        </div>
      ) : isProcessing ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">상태</span>
          <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <span className="size-3 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
            전사하고 요약하는 중입니다. 끝나면 자동으로 채워집니다.
          </div>
        </div>
      ) : isFailed ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">상태</span>
          <div className="flex items-center gap-3 rounded-lg border border-destructive/40 px-3 py-2 text-sm">
            <AlertTriangle className="size-4 shrink-0 text-destructive" />
            <span>{meeting.processingError ?? '전사에 실패했습니다.'}</span>
            <Button variant="outline" size="sm" onClick={handleRetryProcessing}>
              다시 시도
            </Button>
          </div>
        </div>
      ) : null}

      {segments.length > 0 && (
        <div className="mb-4 flex items-start gap-2 pl-11">
          <span className="mr-1 mt-1.5 text-xs text-muted-foreground">오디오</span>
          <div className="flex flex-1 flex-col gap-2">
            {segments.map((segment) => (
              <AudioPlayerRow key={segment.id} segment={segment} />
            ))}
          </div>
        </div>
      )}

      <Tabs
        key={meeting.id}
        defaultValue={!isLiveRecording && meeting.transcript ? 'overview' : 'notes'}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList>
          <TabsTrigger value="overview">개요</TabsTrigger>
          <TabsTrigger value="notes">노트</TabsTrigger>
          <TabsTrigger value="transcript">대화내용</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-4 pb-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-muted-foreground">요약</h2>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleRegenerate}
                      disabled={regenerating || !meeting.transcript}
                    >
                      <Refresh className={regenerating ? 'animate-spin' : ''} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleCopySummary}
                      disabled={!meeting.summary}
                    >
                      <Copy />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleShareToSlack}
                      disabled={sharing || !meeting.summary}
                    >
                      <Share />
                    </Button>
                  </div>
                </div>

                {meeting.summary ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={summaryMarkdownComponents}>
                    {meeting.summary}
                  </ReactMarkdown>
                ) : isProcessing ? (
                  <p className="text-sm text-muted-foreground">요약을 만들고 있습니다…</p>
                ) : (
                  <p className="text-sm text-muted-foreground">아직 요약이 없습니다.</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold text-muted-foreground">액션 아이템</h2>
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
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="notes" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <NotesEditor
              key={meeting.id}
              meetingId={meeting.id}
              initialContent={meeting.notes ?? ''}
              onSaved={(notes) => onNotesSaved(meeting.id, notes)}
              autoFocus={isLiveRecording}
            />
          </ScrollArea>
        </TabsContent>

        <TabsContent value="transcript" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <p className="whitespace-pre-wrap text-sm">
              {meeting.transcript ??
                (isProcessing ? '전사하는 중입니다…' : '전사된 내용이 없습니다.')}
            </p>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
