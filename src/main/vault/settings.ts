import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

interface AppSettings {
  vaultPath: string | null;
}

const settingsFilePath = () => path.join(app.getPath('userData'), 'app-settings.json');

function readSettings(): AppSettings {
  try {
    const raw = fs.readFileSync(settingsFilePath(), 'utf-8');
    return { vaultPath: null, ...JSON.parse(raw) };
  } catch {
    return { vaultPath: null };
  }
}

function writeSettings(settings: AppSettings): void {
  fs.mkdirSync(path.dirname(settingsFilePath()), { recursive: true });
  fs.writeFileSync(settingsFilePath(), JSON.stringify(settings, null, 2));
}

export function getVaultPath(): string | null {
  return readSettings().vaultPath;
}

export function setVaultPath(vaultPath: string): void {
  writeSettings({ vaultPath });
}
