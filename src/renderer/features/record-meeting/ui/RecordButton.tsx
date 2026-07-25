import { Plus } from 'reicon-react/icons/Plus';
import { Button } from '@/renderer/shared/ui/button';
import { RecordMenu } from './RecordMenu';

export function RecordButton() {
  return (
    <RecordMenu
      trigger={
        <Button>
          <Plus data-icon="inline-start" />
          기록하기
        </Button>
      }
    />
  );
}
