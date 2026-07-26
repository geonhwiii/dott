import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { DateTimePicker } from '@/renderer/shared/ui/date-time-picker';
import { Field, FieldGroup, FieldLabel } from '@/renderer/shared/ui/field';
import { useT } from '@/renderer/shared/i18n';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/renderer/shared/ui/dialog';

interface CreateMeetingDialogProps {
  onCreate: (title: string, meetingDate: string) => Promise<void>;
  trigger: React.ReactElement;
}

export function CreateMeetingDialog({ onCreate, trigger }: CreateMeetingDialogProps) {
  const t = useT();
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState(() => new Date().toISOString());
  const [open, setOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await onCreate(trimmed, meetingDate);
    setTitle('');
    setMeetingDate(new Date().toISOString());
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{t('meeting.createTitle')}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('meeting.createTitle')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="meeting-title">{t('meeting.title')}</FieldLabel>
              <Input
                id="meeting-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="meeting-date">{t('meeting.date')}</FieldLabel>
              <DateTimePicker value={meetingDate} onChange={setMeetingDate} />
            </Field>
            <Button type="submit">{t('common.create')}</Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
