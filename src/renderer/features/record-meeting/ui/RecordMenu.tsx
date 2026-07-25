import { Mic } from 'reicon-react/icons/Mic';
import { Upload } from 'reicon-react/icons/Upload';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/renderer/shared/ui/dropdown-menu';
import { useRecorderContext } from '../model/RecorderProvider';

interface RecordMenuProps {
  trigger: React.ReactElement;
}

export function RecordMenu({ trigger }: RecordMenuProps) {
  const { state, start, uploadAudioFile } = useRecorderContext();

  if (state !== 'idle') return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuItem onClick={start} className="whitespace-nowrap">
          <Mic data-icon="inline-start" />
          새로운 미팅 시작
        </DropdownMenuItem>
        <DropdownMenuItem onClick={uploadAudioFile} className="whitespace-nowrap">
          <Upload data-icon="inline-start" />
          오디오 파일 업로드
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
