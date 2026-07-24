import { useState, type FormEvent } from 'react';
import { Folder } from 'reicon-react/icons/Folder';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { Logo } from '@/renderer/shared/ui/logo';

interface OnboardingScreenProps {
  vaultPath: string | null;
  onChooseVault: () => void;
  onComplete: (input: { nickname: string; openAiKey: string }) => Promise<void>;
}

export function OnboardingScreen({ vaultPath, onChooseVault, onComplete }: OnboardingScreenProps) {
  const [nickname, setNickname] = useState('');
  const [openAiKey, setOpenAiKey] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = Boolean(vaultPath && nickname.trim() && openAiKey.trim());

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    await onComplete({ nickname: nickname.trim(), openAiKey: openAiKey.trim() });
    setSubmitting(false);
  };

  return (
    <div className="app-drag flex min-h-screen items-center justify-center p-8">
      <div className="app-no-drag w-full max-w-sm rounded-2xl border border-border bg-popover p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo size="lg" showWordmark={false} />
          <div>
            <h1 className="text-xl font-bold tracking-tight">Dott에 오신 것을 환영합니다</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              시작하기 전에 몇 가지만 설정해주세요.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="onboarding-nickname">닉네임</FieldLabel>
              <Input
                id="onboarding-nickname"
                placeholder="어떻게 불러드릴까요?"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                autoFocus
              />
              <FieldDescription>로컬에만 저장되며, 사이드바에 표시됩니다.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel>Vault 폴더</FieldLabel>
              <Button type="button" variant="outline" onClick={onChooseVault} className="w-full">
                <Folder data-icon="inline-start" />
                {vaultPath ?? '폴더 선택'}
              </Button>
              <FieldDescription>회의록과 녹음 파일이 저장될 폴더입니다.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="onboarding-openai-key">OpenAI API 키</FieldLabel>
              <Input
                id="onboarding-openai-key"
                type="password"
                placeholder="sk-..."
                value={openAiKey}
                onChange={(event) => setOpenAiKey(event.target.value)}
              />
              <FieldDescription>녹음 전사와 요약에 사용됩니다.</FieldDescription>
            </Field>

            <Button
              type="submit"
              disabled={!canSubmit || submitting}
              className="mt-2 border-0 text-white disabled:opacity-40"
              style={{ backgroundImage: 'var(--brand-gradient)' }}
            >
              {submitting ? '준비하는 중...' : '시작하기'}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
