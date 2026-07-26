import { useState, type FormEvent } from 'react';
import { Download } from 'reicon-react/icons/Download';
import { Button } from '@/renderer/shared/ui/button';
import { Input } from '@/renderer/shared/ui/input';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/renderer/shared/ui/field';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/renderer/shared/ui/tabs';
import { JiraSettingsForm, SlackSettingsForm } from '@/renderer/features/manage-settings';
import { meetingApi } from '@/renderer/entities/meeting';
import { useLocale, useT, LOCALES, LOCALE_NAMES, type Locale } from '@/renderer/shared/i18n';
import { MOD_LABEL, shortcutLabel } from '@/renderer/shared/lib/useHotkey';
import { toast } from '@/renderer/shared/ui/toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/renderer/shared/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/renderer/shared/ui/dialog';

const SHORTCUTS = [
  { key: 'shortcut.toggleRecording', keys: [MOD_LABEL, '⇧', 'R'] },
  { key: 'shortcut.focusSearch', keys: [MOD_LABEL, 'F'] },
  { key: 'shortcut.saveNotes', keys: [MOD_LABEL, 'S'] },
  { key: 'shortcut.back', keys: ['Esc'] },
] as const;

interface SettingsDialogProps {
  nickname: string;
  hasOpenAiKey: boolean;
  vaultPath: string;
  onChooseVault: () => void;
  onSaveOpenAiKey: (key: string) => Promise<void>;
  onSaveNickname: (nickname: string) => Promise<void>;
  trigger: React.ReactElement;
}

export function SettingsDialog({
  nickname,
  hasOpenAiKey,
  vaultPath,
  onChooseVault,
  onSaveOpenAiKey,
  onSaveNickname,
  trigger,
}: SettingsDialogProps) {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const [key, setKey] = useState('');
  const [exporting, setExporting] = useState(false);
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

  const handleExportAll = async () => {
    setExporting(true);
    try {
      const count = await meetingApi.exportAll();
      if (count !== null) {
        toast.add({ title: t('settings.exportAllDone', { count }), type: 'success' });
      }
    } catch (error) {
      toast.add({
        title: t('meeting.exportFailed'),
        description: error instanceof Error ? error.message : String(error),
        type: 'error',
      });
    } finally {
      setExporting(false);
    }
  };

  const localeItems = LOCALES.map((value) => ({ label: LOCALE_NAMES[value], value }));

  return (
    <Dialog>
      <DialogTrigger render={trigger}>{t('settings.title')}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('settings.title')}</DialogTitle>
          <DialogDescription>{t('settings.description')}</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="general">
          <TabsList>
            <TabsTrigger value="general">{t('settings.general')}</TabsTrigger>
            <TabsTrigger value="jira">Jira</TabsTrigger>
            <TabsTrigger value="slack">Slack</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="settings-nickname">{t('onboarding.nickname')}</FieldLabel>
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
                    {t('common.save')}
                  </Button>
                </form>
              </Field>
              <Field>
                <FieldLabel>{t('settings.vaultPath')}</FieldLabel>
                <div className="flex items-center gap-2">
                  <span className="flex-1 truncate text-sm text-muted-foreground">
                    {vaultPath}
                  </span>
                  <Button type="button" variant="outline" size="sm" onClick={onChooseVault}>
                    {t('common.change')}
                  </Button>
                </div>
              </Field>
              <Field>
                <FieldLabel>{t('settings.language')}</FieldLabel>
                <Select
                  items={localeItems}
                  value={locale}
                  onValueChange={(next: Locale) => setLocale(next)}
                >
                  <SelectTrigger size="sm" className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {localeItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>{t('settings.languageHint')}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="settings-openai-key">
                  {t('settings.openAiKey')}
                  <span
                    className={
                      hasOpenAiKey ? 'text-muted-foreground' : 'text-destructive'
                    }
                  >
                    {hasOpenAiKey ? t('settings.keyConfigured') : t('settings.keyMissing')}
                  </span>
                </FieldLabel>
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <Input
                    id="settings-openai-key"
                    type="password"
                    placeholder="sk-..."
                    value={key}
                    onChange={(event) => setKey(event.target.value)}
                  />
                  <Button type="submit" size="sm" disabled={saving}>
                    {t('common.save')}
                  </Button>
                </form>
                <FieldDescription>
                  {hasOpenAiKey ? t('settings.keyReplaceHint') : t('settings.keyMissingHint')}
                </FieldDescription>
              </Field>
              <Field>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  disabled={exporting}
                  onClick={handleExportAll}
                >
                  <Download data-icon="inline-start" />
                  {t('settings.exportAll')}
                </Button>
                <FieldDescription>{t('settings.exportAllHint')}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>{t('shortcut.title')}</FieldLabel>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {SHORTCUTS.map(({ key, keys }) => (
                    <li key={key} className="flex items-center justify-between">
                      <span>{t(key)}</span>
                      <kbd className="rounded border px-1.5 py-0.5 font-mono text-xs">
                        {shortcutLabel(keys)}
                      </kbd>
                    </li>
                  ))}
                </ul>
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
