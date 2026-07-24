import { Button } from '@/renderer/shared/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/renderer/shared/ui/card';

export function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Dott</CardTitle>
          <CardDescription>스캐폴드 파이프라인 확인용 화면입니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button>녹음 시작</Button>
        </CardContent>
      </Card>
    </div>
  );
}
