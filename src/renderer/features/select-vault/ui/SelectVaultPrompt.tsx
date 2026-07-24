import { Button } from '@/renderer/shared/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/renderer/shared/ui/card';

interface SelectVaultPromptProps {
  onChoose: () => void;
}

export function SelectVaultPrompt({ onChoose }: SelectVaultPromptProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Vault 선택</CardTitle>
          <CardDescription>
            회의록과 녹음 파일이 저장될 폴더를 선택해주세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onChoose}>폴더 선택</Button>
        </CardContent>
      </Card>
    </div>
  );
}
