import { useEffect, useState } from 'react';
import { recordingSegmentApi, type RecordingSegment } from '@/renderer/entities/recording-segment';

interface SegmentAudioPlayerProps {
  segment: RecordingSegment;
}

export function SegmentAudioPlayer({ segment }: SegmentAudioPlayerProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    recordingSegmentApi.readAudio(segment.id).then((dataUrl) => {
      if (!cancelled) setSrc(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [segment.id]);

  if (!src) return null;

  return (
    <audio controls src={src} className="h-9 w-full">
      <track kind="captions" />
    </audio>
  );
}
