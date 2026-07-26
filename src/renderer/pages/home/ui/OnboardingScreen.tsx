import { useState, type FormEvent } from 'react';
import { Folder } from 'reicon-react/icons/Folder';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { Logo } from '@/renderer/shared/ui/logo';
import { useT } from '@/renderer/shared/i18n';

interface OnboardingScreenProps {
  vaultPath: string | null;
  onChooseVault: () => void;
  onComplete: (input: { nickname: string; openAiKey: string }) => Promise<void>;
}

export function OnboardingScreen({ vaultPath, onChooseVault, onComplete }: OnboardingScreenProps) {
  const t = useT();
  const [nickname, setNickname] = useState('');
  const [openAiKey, setOpenAiKey] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // API 키는 선택 사항이다. 녹음과 노트는 키 없이도 동작하고, 전사·요약에만 필요하다.
  const canSubmit = Boolean(vaultPath && nickname.trim());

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
            <h1 className="text-xl font-bold tracking-tight">{t('onboarding.welcome')}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('onboarding.subtitle')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="onboarding-nickname">{t('onboarding.nickname')}</FieldLabel>
              <Input
                id="onboarding-nickname"
                placeholder={t('onboarding.nicknamePlaceholder')}
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                autoFocus
              />
              <FieldDescription>{t('onboarding.nicknameHint')}</FieldDescription>
            </Field>

            <Field>
              <FieldLabel>{t('onboarding.vault')}</FieldLabel>
              <Button type="button" variant="outline" onClick={onChooseVault} className="w-full">
                <Folder data-icon="inline-start" />
                {vaultPath ?? t('onboarding.chooseFolder')}
              </Button>
              <FieldDescription>{t('onboarding.vaultHint')}</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="onboarding-openai-key">
                {t('onboarding.openAiKey')}{' '}
                <span className="text-muted-foreground">{t('common.optional')}</span>
              </FieldLabel>
              <Input
                id="onboarding-openai-key"
                type="password"
                placeholder="sk-..."
                value={openAiKey}
                onChange={(event) => setOpenAiKey(event.target.value)}
              />
              <FieldDescription>
                {t('onboarding.openAiKeyHint')}
              </FieldDescription>
            </Field>

            <Button
              type="submit"
              disabled={!canSubmit || submitting}
              className="mt-2 border-0 text-white disabled:opacity-40"
              style={{ backgroundImage: 'var(--brand-gradient)' }}
            >
              {submitting ? t('onboarding.preparing') : t('onboarding.start')}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
