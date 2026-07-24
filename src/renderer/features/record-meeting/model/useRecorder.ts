import { useCallback, useRef, useState } from 'react';

export type RecorderState = 'idle' | 'recording' | 'paused' | 'finishing';

export function useRecorder(onFinished?: () => void) {
  const [state, setState] = useState<RecorderState>('idle');
  const meetingIdRef = useRef<string | null>(null);
  const orderIndexRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const segmentStartedAtRef = useRef<string | null>(null);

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
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const meeting = await window.api.recording.start();
    meetingIdRef.current = meeting.id;
    orderIndexRef.current = 0;
    startSegment();
    setState('recording');
  }, [startSegment]);

  const pause = useCallback(async () => {
    await stopSegmentAndSave();
    setState('paused');
  }, [stopSegmentAndSave]);

  const resume = useCallback(() => {
    startSegment();
    setState('recording');
  }, [startSegment]);

  const stop = useCallback(async () => {
    setState('finishing');
    await stopSegmentAndSave();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const meetingId = meetingIdRef.current;
    meetingIdRef.current = null;
    if (meetingId) {
      await window.api.recording.finish(meetingId);
    }

    setState('idle');
    onFinished?.();
  }, [stopSegmentAndSave, onFinished]);

  return { state, start, pause, resume, stop };
}
