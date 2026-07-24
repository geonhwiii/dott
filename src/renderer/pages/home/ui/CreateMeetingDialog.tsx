import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel } from '@/renderer/shared/ui/field';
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

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function CreateMeetingDialog({ onCreate, trigger }: CreateMeetingDialogProps) {
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState(() => toDatetimeLocalValue(new Date()));
  const [open, setOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !meetingDate) return;
    await onCreate(trimmed, new Date(meetingDate).toISOString());
    setTitle('');
    setMeetingDate(toDatetimeLocalValue(new Date()));
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>새 미팅</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 미팅</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="meeting-title">제목</FieldLabel>
              <Input
                id="meeting-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="meeting-date">날짜</FieldLabel>
              <Input
                id="meeting-date"
                type="datetime-local"
                value={meetingDate}
                onChange={(event) => setMeetingDate(event.target.value)}
              />
            </Field>
            <Button type="submit">만들기</Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
