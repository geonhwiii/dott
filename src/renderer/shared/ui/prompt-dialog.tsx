import { useEffect, useId, useState, type FormEvent, type ReactElement } from 'react';
import { useT } from '@/renderer/shared/i18n';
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

interface PromptDialogProps {
  title: string;
  label: string;
  initialValue?: string;
  submitLabel?: string;
  onSubmit: (value: string) => Promise<void> | void;
  /** 트리거로 여는 경우. 드롭다운 메뉴 항목에서 열 때는 open/onOpenChange를 쓴다. */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function PromptDialog({
  title,
  label,
  initialValue = '',
  submitLabel,
  onSubmit,
  trigger,
  open,
  onOpenChange,
}: PromptDialogProps) {
  const t = useT();
  const inputId = useId();
  const [internalOpen, setInternalOpen] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [pending, setPending] = useState(false);

  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  // 열릴 때마다 현재 이름으로 되돌린다(이전에 취소한 입력이 남지 않도록).
  useEffect(() => {
    if (isOpen) setValue(initialValue);
  }, [isOpen, initialValue]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    setPending(true);
    try {
      await onSubmit(trimmed);
      setOpen(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger render={trigger}>{title}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
              <Input
                id={inputId}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                autoFocus
              />
            </Field>
            <Button type="submit" disabled={pending}>
              {submitLabel ?? t('common.save')}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
