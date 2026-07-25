import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/renderer/shared/ui/toast';

export type RecorderState = 'idle' | 'recording' | 'paused' | 'finishing';

export function useRecorder(onFinished?: () => void) {
  const [state, setState] = useState<RecorderState>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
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
      orderIndexRef.current = 0;
      startSegment();
      setElapsedSeconds(0);
      startElapsedTimer();
      setState('recording');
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
  }, [startSegment, startElapsedTimer]);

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
    setState('finishing');
    await stopSegmentAndSave();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const meetingId = meetingIdRef.current;
    meetingIdRef.current = null;
    if (meetingId) {
      await window.api.recording.finish(meetingId);
    }

    setElapsedSeconds(0);
    setState('idle');
    onFinished?.();
  }, [stopSegmentAndSave, stopElapsedTimer, onFinished]);

  const uploadAudioFile = useCallback(async () => {
    try {
      const meeting = await window.api.recording.pickAudioFile();
      if (!meeting) return;

      setState('finishing');
      await window.api.recording.finish(meeting.id);
      setState('idle');
      onFinished?.();
    } catch (error) {
      setState('idle');
      toast.add({
        title: '오디오 파일을 처리할 수 없습니다',
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    }
  }, [onFinished]);

  return { state, elapsedSeconds, start, pause, resume, stop, uploadAudioFile };
}
