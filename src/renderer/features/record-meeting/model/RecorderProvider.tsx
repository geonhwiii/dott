import { createContext, useContext, type ReactNode } from 'react';
import { useRecorder, type RecorderState } from './useRecorder';

interface RecorderContextValue {
  state: RecorderState;
  elapsedSeconds: number;
  start: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => void;
  stop: () => Promise<void>;
  uploadAudioFile: () => Promise<void>;
}

const RecorderContext = createContext<RecorderContextValue | null>(null);

interface RecorderProviderProps {
  onFinished?: () => void;
  children: ReactNode;
}

export function RecorderProvider({ onFinished, children }: RecorderProviderProps) {
  const recorder = useRecorder(onFinished);
  return <RecorderContext.Provider value={recorder}>{children}</RecorderContext.Provider>;
}

export function useRecorderContext(): RecorderContextValue {
  const context = useContext(RecorderContext);
  if (!context) {
    throw new Error('useRecorderContext must be used within a RecorderProvider');
  }
  return context;
}
