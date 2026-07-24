import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic } from 'reicon-react/icons/Mic';
import { PauseCircle } from 'reicon-react/icons/PauseCircle';
import { Stop } from 'reicon-react/icons/Stop';
import { useRecorderContext } from '../model/RecorderProvider';

function formatElapsed(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function RecordingIsland() {
  const { state, elapsedSeconds, pause, resume, stop } = useRecorderContext();
  const [hovered, setHovered] = useState(false);

  if (state === 'idle') return null;

  return (
    <div className="app-no-drag pointer-events-none absolute inset-x-0 top-2 z-50 flex justify-center">
      <AnimatePresence>
        <motion.div
          key="recording-island"
          initial={{ opacity: 0, y: -12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-neutral-900/90 px-3 py-1.5 text-white shadow-lg backdrop-blur-xl"
        >
          {state === 'finishing' ? (
            <>
              <span className="size-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span className="text-xs">전사 중...</span>
            </>
          ) : (
            <>
              <motion.span
                className={`size-2 rounded-full ${state === 'paused' ? 'bg-white/40' : 'bg-destructive'}`}
                animate={state === 'recording' ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
              <span className="text-xs tabular-nums">{formatElapsed(elapsedSeconds)}</span>
              <AnimatePresence>
                {hovered && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="flex items-center gap-1 overflow-hidden"
                  >
                    {state === 'recording' && (
                      <button
                        type="button"
                        onClick={pause}
                        className="flex items-center justify-center rounded-full p-1 hover:bg-white/10"
                      >
                        <PauseCircle className="size-4" />
                      </button>
                    )}
                    {state === 'paused' && (
                      <button
                        type="button"
                        onClick={resume}
                        className="flex items-center justify-center rounded-full p-1 hover:bg-white/10"
                      >
                        <Mic className="size-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={stop}
                      className="flex items-center justify-center rounded-full p-1 hover:bg-white/10"
                    >
                      <Stop className="size-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
