import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/renderer/shared/ui/card';

interface OpenAiKeyFormProps {
  onSaved: (key: string) => void;
}

export function OpenAiKeyForm({ onSaved }: OpenAiKeyFormProps) {
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) return;
    setSaving(true);
    onSaved(trimmed);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>OpenAI API 키</CardTitle>
          <CardDescription>녹음 전사와 요약에 사용됩니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="openai-key">API 키</FieldLabel>
                <Input
                  id="openai-key"
                  type="password"
                  placeholder="sk-..."
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                />
                <FieldDescription>OpenAI 계정 설정에서 발급받은 API 키입니다.</FieldDescription>
              </Field>
              <Button type="submit" disabled={saving}>
                저장
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
