import { useEffect, useRef, useState } from 'react';
import { Play } from 'reicon-react/icons/Play';
import { PauseCircle } from 'reicon-react/icons/PauseCircle';
import { FolderOpen } from 'reicon-react/icons/FolderOpen';
import { recordingSegmentApi, type RecordingSegment } from '@/renderer/entities/recording-segment';
import { Button } from '@/renderer/shared/ui/button';
import { formatDuration } from '@/renderer/shared/utils/formatDuration';

const SPEEDS = [1, 1.25, 1.5, 2];

interface AudioPlayerRowProps {
  segment: RecordingSegment;
  label?: string;
}

export function AudioPlayerRow({ segment, label }: AudioPlayerRowProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);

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

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Number(event.target.value);
  };

  const cycleSpeed = () => {
    const nextIndex = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(nextIndex);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEEDS[nextIndex];
    }
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <audio
        ref={audioRef}
        src={src}
        hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      >
        <track kind="captions" />
      </audio>

      {label && (
        <span className="w-6 shrink-0 text-xs tabular-nums text-muted-foreground">{label}</span>
      )}

      <Button variant="ghost" size="icon-sm" onClick={togglePlay}>
        {playing ? <PauseCircle /> : <Play />}
      </Button>

      <span className="w-10 shrink-0 tabular-nums text-muted-foreground">
        {formatDuration(currentTime)}
      </span>

      <input
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={currentTime}
        onChange={handleSeek}
        className="h-1 flex-1 accent-primary"
      />

      <span className="w-10 shrink-0 tabular-nums text-muted-foreground">
        {formatDuration(duration)}
      </span>

      <Button variant="ghost" size="sm" className="w-fit px-1.5 tabular-nums" onClick={cycleSpeed}>
        {SPEEDS[speedIndex]}x
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => recordingSegmentApi.revealInFolder(segment.id)}
      >
        <FolderOpen />
      </Button>
    </div>
  );
}
