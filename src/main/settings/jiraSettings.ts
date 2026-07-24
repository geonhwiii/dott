import fs from 'node:fs';
import path from 'node:path';
import { app, safeStorage } from 'electron';

export interface JiraSettings {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
}

const filePath = () => path.join(app.getPath('userData'), 'jira-settings.enc');

export function hasJiraSettings(): boolean {
  return fs.existsSync(filePath());
}

export function getJiraSettings(): JiraSettings | null {
  try {
    const encrypted = fs.readFileSync(filePath());
    return JSON.parse(safeStorage.decryptString(encrypted)) as JiraSettings;
  } catch {
    return null;
  }
}

export function setJiraSettings(settings: JiraSettings): void {
  const encrypted = safeStorage.encryptString(JSON.stringify(settings));
  fs.mkdirSync(path.dirname(filePath()), { recursive: true });
  fs.writeFileSync(filePath(), encrypted);
}
