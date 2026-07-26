import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/renderer/shared/ui/toast';
import { useT } from '@/renderer/shared/i18n';

export type RecorderState = 'idle' | 'recording' | 'paused' | 'saving';

/**
 * Whisper API는 파일당 25MB까지만 받는다. 세그먼트를 주기적으로 끊어 저장하면
 * 몇 시간짜리 녹음도 각 파일이 한도 아래로 유지된다.
 * 64kbps opus 기준 10분이면 약 5MB.
 */
const SEGMENT_ROTATE_MS = 10 * 60 * 1000;
const AUDIO_BITS_PER_SECOND = 64_000;

interface UseRecorderOptions {
  /** 녹음/업로드로 미팅이 만들어졌을 때 — 해당 미팅 화면으로 이동시키는 데 쓴다. */
  onMeetingStarted?: (meetingId: string) => void;
  /** 목록을 다시 읽어야 할 때. */
  onFinished?: () => void | Promise<void>;
}

export function useRecorder({ onMeetingStarted, onFinished }: UseRecorderOptions = {}) {
  const t = useT();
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
  const rotateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingSegmentRef = useRef<Promise<void> | null>(null);
  const stoppingRef = useRef(false);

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

  const stopRotationTimer = useCallback(() => {
    if (rotateIntervalRef.current) {
      clearInterval(rotateIntervalRef.current);
      rotateIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopElapsedTimer();
      stopRotationTimer();
    };
  }, [stopElapsedTimer, stopRotationTimer]);

  const startSegment = useCallback(() => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    segmentStartedAtRef.current = new Date().toISOString();
    const recorder = new MediaRecorder(streamRef.current, {
      audioBitsPerSecond: AUDIO_BITS_PER_SECOND,
    });
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.start();
    mediaRecorderRef.current = recorder;
  }, []);

  // 세그먼트 회전과 사용자의 일시정지/정지가 겹칠 수 있으므로, 진행 중인 저장이
  // 있으면 그 약속을 그대로 돌려줘 recorder.stop()이 두 번 불리지 않게 한다.
  const stopSegmentAndSave = useCallback((): Promise<void> => {
    if (pendingSegmentRef.current) return pendingSegmentRef.current;

    const recorder = mediaRecorderRef.current;
    const meetingId = meetingIdRef.current;
    if (!recorder || recorder.state === 'inactive' || !meetingId) return Promise.resolve();

    const task = (async () => {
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
    })().finally(() => {
      pendingSegmentRef.current = null;
    });

    pendingSegmentRef.current = task;
    return task;
  }, []);

  const startRotationTimer = useCallback(() => {
    stopRotationTimer();
    rotateIntervalRef.current = setInterval(() => {
      if (stoppingRef.current) return;
      void (async () => {
        await stopSegmentAndSave();
        // 저장을 기다리는 사이 사용자가 정지했을 수 있다.
        if (stoppingRef.current || !streamRef.current) return;
        startSegment();
      })();
    }, SEGMENT_ROTATE_MS);
  }, [stopRotationTimer, stopSegmentAndSave, startSegment]);

  const start = useCallback(async () => {
    try {
      let status = await window.api.permissions.getMicrophoneStatus();
      if (status === 'not-determined') {
        const granted = await window.api.permissions.requestMicrophoneAccess();
        status = granted ? 'granted' : 'denied';
      }
      if (status === 'denied' || status === 'restricted') {
        toast.add({
          title: t('record.micPermissionTitle'),
          description: t('record.micPermissionBody'),
          type: 'error',
          actionProps: {
            children: t('record.openSettings'),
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
      stoppingRef.current = false;
      startSegment();
      setElapsedSeconds(0);
      startElapsedTimer();
      startRotationTimer();
      setState('recording');
      // 목록을 먼저 갱신해야 이동한 화면에서 새 미팅을 찾을 수 있다.
      await onFinished?.();
      onMeetingStarted?.(meeting.id);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      toast.add({
        title: t('record.startFailed'),
        description:
          error instanceof Error && error.name === 'NotFoundError'
            ? t('record.noMicrophone')
            : t('record.micDenied'),
        type: 'error',
        actionProps:
          error instanceof Error && error.name === 'NotAllowedError'
            ? {
                children: t('record.openSettings'),
                onClick: () => window.api.permissions.openMicrophoneSettings(),
              }
            : undefined,
      });
    }
  }, [t, startSegment, startElapsedTimer, startRotationTimer, onFinished, onMeetingStarted]);

  const pause = useCallback(async () => {
    stoppingRef.current = true;
    stopElapsedTimer();
    stopRotationTimer();
    await stopSegmentAndSave();
    setState('paused');
  }, [stopSegmentAndSave, stopElapsedTimer, stopRotationTimer]);

  const resume = useCallback(() => {
    stoppingRef.current = false;
    startSegment();
    startElapsedTimer();
    startRotationTimer();
    setState('recording');
  }, [startSegment, startElapsedTimer, startRotationTimer]);

  const stop = useCallback(async () => {
    stoppingRef.current = true;
    stopElapsedTimer();
    stopRotationTimer();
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
  }, [stopSegmentAndSave, stopElapsedTimer, stopRotationTimer, onFinished]);

  const uploadAudioFile = useCallback(async () => {
    try {
      // main이 파일을 vault로 복사하고 전사·요약까지 바로 시작한다.
      const meeting = await window.api.recording.pickAudioFile();
      if (!meeting) return;
      await onFinished?.();
      onMeetingStarted?.(meeting.id);
    } catch (error) {
      toast.add({
        title: t('record.uploadFailed'),
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    }
  }, [t, onFinished, onMeetingStarted]);

  return { state, elapsedSeconds, activeMeetingId, start, pause, resume, stop, uploadAudioFile };
}
