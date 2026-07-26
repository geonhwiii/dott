import { Mic } from 'reicon-react/icons/Mic';
import { Upload } from 'reicon-react/icons/Upload';
import { useT } from '@/renderer/shared/i18n';
import { MOD_LABEL, shortcutLabel } from '@/renderer/shared/lib/useHotkey';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/renderer/shared/ui/dropdown-menu';
import { useRecorderContext } from '../model/RecorderProvider';

interface RecordMenuProps {
  trigger: React.ReactElement;
}

export function RecordMenu({ trigger }: RecordMenuProps) {
  const t = useT();
  const { state, start, uploadAudioFile } = useRecorderContext();

  if (state !== 'idle') return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuItem onClick={start} className="whitespace-nowrap">
          <Mic data-icon="inline-start" />
          {t('record.newMeeting')}
          <DropdownMenuShortcut>{shortcutLabel([MOD_LABEL, '⇧', 'R'])}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={uploadAudioFile} className="whitespace-nowrap">
          <Upload data-icon="inline-start" />
          {t('record.uploadAudio')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
