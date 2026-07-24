import { motion, AnimatePresence } from 'motion/react';
import { Mic } from 'reicon-react/icons/Mic';
import { PauseCircle } from 'reicon-react/icons/PauseCircle';
import { Stop } from 'reicon-react/icons/Stop';
import { Button } from '@/renderer/shared/ui/button';
import { useRecorder } from '../model/useRecorder';

interface RecordButtonProps {
  onFinished?: () => void;
}

export function RecordButton({ onFinished }: RecordButtonProps) {
  const { state, start, pause, resume, stop } = useRecorder(onFinished);

  if (state === 'idle') {
    return (
      <Button onClick={start}>
        <Mic data-icon="inline-start" />
        녹음 시작
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <AnimatePresence>
        {state === 'recording' && (
          <motion.span
            className="size-2 rounded-full bg-destructive"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        )}
      </AnimatePresence>

      {state === 'recording' && (
        <Button variant="outline" onClick={pause}>
          <PauseCircle data-icon="inline-start" />
          일시정지
        </Button>
      )}

      {state === 'paused' && (
        <Button variant="outline" onClick={resume}>
          <Mic data-icon="inline-start" />
          재개
        </Button>
      )}

      <Button
        variant="destructive"
        onClick={stop}
        disabled={state === 'finishing'}
      >
        <Stop data-icon="inline-start" />
        {state === 'finishing' ? '전사 중...' : '녹음 종료'}
      </Button>
    </div>
  );
}
