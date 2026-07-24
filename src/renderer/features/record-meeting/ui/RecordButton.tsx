import { Mic } from 'reicon-react/icons/Mic';
import { Button } from '@/renderer/shared/ui/button';
import { useRecorderContext } from '../model/RecorderProvider';

export function RecordButton() {
  const { state, start } = useRecorderContext();

  if (state !== 'idle') return null;

  return (
    <Button onClick={start}>
      <Mic data-icon="inline-start" />
      녹음 시작
    </Button>
  );
}
