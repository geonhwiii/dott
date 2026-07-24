import { useState } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/renderer/shared/ui/dialog';

interface DeleteMeetingDialogProps {
  meetingTitle: string;
  onConfirm: () => Promise<void>;
  trigger: React.ReactElement;
}

export function DeleteMeetingDialog({ meetingTitle, onConfirm, trigger }: DeleteMeetingDialogProps) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>미팅 삭제</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>미팅 삭제</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          &ldquo;{meetingTitle}&rdquo;을(를) 삭제하시겠습니까? 녹음 파일과 전사 내용이 모두
          삭제되며 되돌릴 수 없습니다.
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>취소</DialogClose>
          <Button variant="destructive" onClick={handleConfirm} disabled={deleting}>
            {deleting ? '삭제 중...' : '삭제'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
