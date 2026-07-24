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

interface CreateFolderDialogProps {
  onCreate: (name: string) => Promise<void>;
  trigger: React.ReactElement;
}

export function CreateFolderDialog({ onCreate, trigger }: CreateFolderDialogProps) {
  const [name, setName] = useState('');
  const [open, setOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await onCreate(trimmed);
    setName('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>새 폴더</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 폴더</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="folder-name">폴더 이름</FieldLabel>
              <Input
                id="folder-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoFocus
              />
            </Field>
            <Button type="submit">만들기</Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
