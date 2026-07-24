import fs from 'node:fs';
import path from 'node:path';
import { app, safeStorage } from 'electron';

export interface SlackSettings {
  webhookUrl: string;
}

const filePath = () => path.join(app.getPath('userData'), 'slack-settings.enc');

export function hasSlackSettings(): boolean {
  return fs.existsSync(filePath());
}

export function getSlackSettings(): SlackSettings | null {
  try {
    const encrypted = fs.readFileSync(filePath());
    return JSON.parse(safeStorage.decryptString(encrypted)) as SlackSettings;
  } catch {
    return null;
  }
}

export function setSlackSettings(settings: SlackSettings): void {
  const encrypted = safeStorage.encryptString(JSON.stringify(settings));
  fs.mkdirSync(path.dirname(filePath()), { recursive: true });
  fs.writeFileSync(filePath(), encrypted);
}
