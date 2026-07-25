import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/renderer/shared/ui/toast';

export type RecorderState = 'idle' | 'recording' | 'paused' | 'saving';

interface UseRecorderOptions {
  /** 녹음/업로드로 미팅이 만들어졌을 때 — 해당 미팅 화면으로 이동시키는 데 쓴다. */
  onMeetingStarted?: (meetingId: string) => void;
  /** 목록을 다시 읽어야 할 때. */
  onFinished?: () => void | Promise<void>;
}

export function useRecorder({ onMeetingStarted, onFinished }: UseRecorderOptions = {}) {
  const [state, setState] = useState<RecorderState>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null);
  const meetingIdRef = useRef<string | null>(null);
  const orderIndexRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const segmentStartedAtRef = useRef<string | null>(null);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopElapsedTimer = useCallback(() => {
    if (elapsedIntervalRef.current) {
      clearInterval(elapsedIntervalRef.current);
      elapsedIntervalRef.current = null;
    }
  }, []);

  const startElapsedTimer = useCallback(() => {
    stopElapsedTimer();
    elapsedIntervalRef.current = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
  }, [stopElapsedTimer]);

  useEffect(() => stopElapsedTimer, [stopElapsedTimer]);

  const startSegment = useCallback(() => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    segmentStartedAtRef.current = new Date().toISOString();
    const recorder = new MediaRecorder(streamRef.current);
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.start();
    mediaRecorderRef.current = recorder;
  }, []);

  const stopSegmentAndSave = useCallback(async () => {
    const recorder = mediaRecorderRef.current;
    const meetingId = meetingIdRef.current;
    if (!recorder || recorder.state === 'inactive' || !meetingId) return;

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });

    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
    const buffer = await blob.arrayBuffer();
    const orderIndex = orderIndexRef.current;
    orderIndexRef.current += 1;

    await window.api.recording.saveSegment({
      meetingId,
      orderIndex,
      buffer,
      startedAt: segmentStartedAtRef.current ?? new Date().toISOString(),
      endedAt: new Date().toISOString(),
    });
  }, []);

  const start = useCallback(async () => {
    try {
      let status = await window.api.permissions.getMicrophoneStatus();
      if (status === 'not-determined') {
        const granted = await window.api.permissions.requestMicrophoneAccess();
        status = granted ? 'granted' : 'denied';
      }
      if (status === 'denied' || status === 'restricted') {
        toast.add({
          title: '마이크 접근 권한이 필요합니다',
          description: '시스템 설정에서 Dott의 마이크 접근을 허용해주세요.',
          type: 'error',
          actionProps: {
            children: '설정 열기',
            onClick: () => window.api.permissions.openMicrophoneSettings(),
          },
        });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const meeting = await window.api.recording.start();
      meetingIdRef.current = meeting.id;
      setActiveMeetingId(meeting.id);
      orderIndexRef.current = 0;
      startSegment();
      setElapsedSeconds(0);
      startElapsedTimer();
      setState('recording');
      // 목록을 먼저 갱신해야 이동한 화면에서 새 미팅을 찾을 수 있다.
      await onFinished?.();
      onMeetingStarted?.(meeting.id);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      toast.add({
        title: '녹음을 시작할 수 없습니다',
        description:
          error instanceof Error && error.name === 'NotFoundError'
            ? '연결된 마이크를 찾을 수 없습니다.'
            : '마이크 접근이 거부되었거나 오류가 발생했습니다.',
        type: 'error',
        actionProps:
          error instanceof Error && error.name === 'NotAllowedError'
            ? {
                children: '설정 열기',
                onClick: () => window.api.permissions.openMicrophoneSettings(),
              }
            : undefined,
      });
    }
  }, [startSegment, startElapsedTimer, onFinished, onMeetingStarted]);

  const pause = useCallback(async () => {
    stopElapsedTimer();
    await stopSegmentAndSave();
    setState('paused');
  }, [stopSegmentAndSave, stopElapsedTimer]);

  const resume = useCallback(() => {
    startSegment();
    startElapsedTimer();
    setState('recording');
  }, [startSegment, startElapsedTimer]);

  const stop = useCallback(async () => {
    stopElapsedTimer();
    setState('saving');
    await stopSegmentAndSave();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const meetingId = meetingIdRef.current;
    meetingIdRef.current = null;
    if (meetingId) {
      // 전사·요약은 main에서 백그라운드로 돈다. 여기서는 시작만 시키고 기다리지 않는다.
      await window.api.recording.finish(meetingId);
    }

    setElapsedSeconds(0);
    setActiveMeetingId(null);
    setState('idle');
    await onFinished?.();
  }, [stopSegmentAndSave, stopElapsedTimer, onFinished]);

  const uploadAudioFile = useCallback(async () => {
    try {
      // main이 파일을 vault로 복사하고 전사·요약까지 바로 시작한다.
      const meeting = await window.api.recording.pickAudioFile();
      if (!meeting) return;
      await onFinished?.();
      onMeetingStarted?.(meeting.id);
    } catch (error) {
      toast.add({
        title: '오디오 파일을 처리할 수 없습니다',
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    }
  }, [onFinished, onMeetingStarted]);

  return { state, elapsedSeconds, activeMeetingId, start, pause, resume, stop, uploadAudioFile };
}
