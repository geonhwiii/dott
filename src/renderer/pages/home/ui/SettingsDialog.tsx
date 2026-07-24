import { useState, type FormEvent } from 'react';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/renderer/shared/ui/tabs';
import { JiraSettingsForm, SlackSettingsForm } from '@/renderer/features/manage-settings';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/renderer/shared/ui/dialog';

interface SettingsDialogProps {
  nickname: string;
  vaultPath: string;
  onChooseVault: () => void;
  onSaveOpenAiKey: (key: string) => Promise<void>;
  onSaveNickname: (nickname: string) => Promise<void>;
  trigger: React.ReactElement;
}

export function SettingsDialog({
  nickname,
  vaultPath,
  onChooseVault,
  onSaveOpenAiKey,
  onSaveNickname,
  trigger,
}: SettingsDialogProps) {
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(nickname);
  const [savingNickname, setSavingNickname] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) return;
    setSaving(true);
    await onSaveOpenAiKey(trimmed);
    setKey('');
    setSaving(false);
  };

  const handleNicknameSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nicknameInput.trim();
    if (!trimmed || trimmed === nickname) return;
    setSavingNickname(true);
    await onSaveNickname(trimmed);
    setSavingNickname(false);
  };

  return (
    <Dialog>
      <DialogTrigger render={trigger}>설정</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>설정</DialogTitle>
          <DialogDescription>Vault, OpenAI, Jira, Slack 연동을 관리합니다.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="general">
          <TabsList>
            <TabsTrigger value="general">일반</TabsTrigger>
            <TabsTrigger value="jira">Jira</TabsTrigger>
            <TabsTrigger value="slack">Slack</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="settings-nickname">닉네임</FieldLabel>
                <form onSubmit={handleNicknameSubmit} className="flex items-center gap-2">
                  <Input
                    id="settings-nickname"
                    value={nicknameInput}
                    onChange={(event) => setNicknameInput(event.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={savingNickname || nicknameInput.trim() === nickname}
                  >
                    저장
                  </Button>
                </form>
              </Field>
              <Field>
                <FieldLabel>Vault 경로</FieldLabel>
                <div className="flex items-center gap-2">
                  <span className="flex-1 truncate text-sm text-muted-foreground">
                    {vaultPath}
                  </span>
                  <Button type="button" variant="outline" size="sm" onClick={onChooseVault}>
                    변경
                  </Button>
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="settings-openai-key">OpenAI API 키 변경</FieldLabel>
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <Input
                    id="settings-openai-key"
                    type="password"
                    placeholder="sk-..."
                    value={key}
                    onChange={(event) => setKey(event.target.value)}
                  />
                  <Button type="submit" size="sm" disabled={saving}>
                    저장
                  </Button>
                </form>
                <FieldDescription>새 키를 입력하면 기존 키를 대체합니다.</FieldDescription>
              </Field>
            </FieldGroup>
          </TabsContent>

          <TabsContent value="jira">
            <JiraSettingsForm />
          </TabsContent>

          <TabsContent value="slack">
            <SlackSettingsForm />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
