import { Plus } from 'reicon-react/icons/Plus';
import { useT } from '@/renderer/shared/i18n';
import { Button } from '@/renderer/shared/ui/button';
import { RecordMenu } from './RecordMenu';

export function RecordButton() {
  const t = useT();

  return (
    <RecordMenu
      trigger={
        <Button>
          <Plus data-icon="inline-start" />
          {t('record.button')}
        </Button>
      }
    />
  );
}
