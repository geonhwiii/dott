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
import { Download } from 'reicon-react/icons/Download';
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
import { useT } from '@/renderer/shared/i18n';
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

const COLLAPSED_SEGMENT_COUNT = 3;

interface MeetingDetailViewProps {
  meeting: Meeting;
  folders: Folder[];
  onBack: () => void;
  onMeetingUpdated: () => void;
  onNotesSaved: (meetingId: string, notes: string) => void;
  onExport: (meetingId: string) => Promise<void>;
}

export function MeetingDetailView({
  meeting,
  folders,
  onBack,
  onMeetingUpdated,
  onNotesSaved,
  onExport,
}: MeetingDetailViewProps) {
  const t = useT();
  const recorder = useRecorderContext();
  const isLiveRecording = recorder.activeMeetingId === meeting.id;
  const isProcessing = meeting.status === 'processing';
  const isFailed = meeting.status === 'failed';
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [segments, setSegments] = useState<RecordingSegment[]>([]);
  const [regenerating, setRegenerating] = useState(false);
  const [sendingItemId, setSendingItemId] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [showAllSegments, setShowAllSegments] = useState(false);
  const [titleDraft, setTitleDraft] = useState(meeting.title);
  const [participantsDraft, setParticipantsDraft] = useState(meeting.participants ?? '');

  useEffect(() => {
    actionItemApi.listForMeeting(meeting.id).then(setActionItems);
    recordingSegmentApi.listForMeeting(meeting.id).then(setSegments);
    setShowAllSegments(false);
  }, [meeting.id]);

  // 긴 녹음은 10분 단위로 끊겨 세그먼트가 여러 개 생기므로 기본은 접어둔다.
  const visibleSegments = showAllSegments
    ? segments
    : segments.slice(0, COLLAPSED_SEGMENT_COUNT);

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
    toast.add({ title: t('overview.summaryCopied'), type: 'success' });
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
      toast.add({ title: t('overview.jiraCreated', { key: jiraIssueKey }), type: 'success' });
    } catch (error) {
      toast.add({
        title: t('overview.jiraFailed'),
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
      toast.add({ title: t('overview.sharedToSlack'), type: 'success' });
    } catch (error) {
      toast.add({
        title: t('overview.slackFailed'),
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    } finally {
      setSharing(false);
    }
  };

  const folderItems = [
    { label: t('folder.none'), value: null as string | null },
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
        <Button
          variant="ghost"
          size="icon"
          className="opacity-60 hover:opacity-100"
          title={t('meeting.exportMarkdown')}
          onClick={() => onExport(meeting.id)}
        >
          <Download />
        </Button>
        <ConfirmDialog
          title={t('meeting.delete')}
          description={t('meeting.deleteConfirm', { title: meeting.title })}
          onConfirm={handleDelete}
          trigger={
            <Button variant="ghost" size="icon" className="opacity-60 hover:opacity-100">
              <Trash />
            </Button>
          }
        />
      </div>

      <div className="mb-3 flex items-center gap-2 pl-11">
        <span className="mr-1 text-xs text-muted-foreground">{t('meeting.properties')}</span>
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
            placeholder={t('meeting.participants')}
            value={participantsDraft}
            onChange={(event) => setParticipantsDraft(event.target.value)}
            onBlur={handleParticipantsBlur}
          />
        </div>
      </div>

      {isLiveRecording ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">{t('record.button')}</span>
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
            {t('meeting.recordingHint')}
          </span>
        </div>
      ) : isProcessing ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">{t('meeting.status')}</span>
          <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
            <span className="size-3 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
            {t('meeting.processing')}
          </div>
        </div>
      ) : isFailed ? (
        <div className="mb-4 flex items-center gap-2 pl-11">
          <span className="mr-1 text-xs text-muted-foreground">{t('meeting.status')}</span>
          <div className="flex items-center gap-3 rounded-lg border border-destructive/40 px-3 py-2 text-sm">
            <AlertTriangle className="size-4 shrink-0 text-destructive" />
            <span>{meeting.processingError ?? t('record.startFailed')}</span>
            <Button variant="outline" size="sm" onClick={handleRetryProcessing}>
              {t('common.retry')}
            </Button>
          </div>
        </div>
      ) : null}

      {segments.length > 0 && (
        <div className="mb-4 flex items-start gap-2 pl-11">
          <span className="mr-1 mt-1.5 text-xs text-muted-foreground">{t('meeting.audio')}</span>
          <div className="flex flex-1 flex-col gap-2">
            {visibleSegments.map((segment, index) => (
              <AudioPlayerRow
                key={segment.id}
                segment={segment}
                label={segments.length > 1 ? `${index + 1}` : undefined}
              />
            ))}
            {segments.length > COLLAPSED_SEGMENT_COUNT && (
              <Button
                variant="ghost"
                size="sm"
                className="w-fit text-muted-foreground"
                onClick={() => setShowAllSegments((previous) => !previous)}
              >
                {showAllSegments
                  ? t('meeting.collapseSegments')
                  : t('meeting.showMoreSegments', {
                      count: segments.length - COLLAPSED_SEGMENT_COUNT,
                    })}
              </Button>
            )}
          </div>
        </div>
      )}

      <Tabs
        key={meeting.id}
        defaultValue={!isLiveRecording && meeting.transcript ? 'overview' : 'notes'}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList>
          <TabsTrigger value="overview">{t('tab.overview')}</TabsTrigger>
          <TabsTrigger value="notes">{t('tab.notes')}</TabsTrigger>
          <TabsTrigger value="transcript">{t('tab.transcript')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <div className="flex flex-col gap-4 pb-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-muted-foreground">{t('overview.summary')}</h2>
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
                  <p className="text-sm text-muted-foreground">{t('meeting.summarizing')}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('overview.noSummary')}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold text-muted-foreground">{t('overview.actionItems')}</h2>
                <ul className="flex flex-col gap-2">
                  {actionItems.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t('overview.noActionItems')}</p>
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
                          {sendingItemId === item.id
                            ? t('overview.sendingToJira')
                            : t('overview.sendToJira')}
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
                (isProcessing ? t('meeting.transcribing') : t('transcript.empty'))}
            </p>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
