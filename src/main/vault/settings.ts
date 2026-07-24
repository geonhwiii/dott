import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

interface AppSettings {
  vaultPath: string | null;
  nickname: string | null;
}

const settingsFilePath = () => path.join(app.getPath('userData'), 'app-settings.json');

function readSettings(): AppSettings {
  try {
    const raw = fs.readFileSync(settingsFilePath(), 'utf-8');
    return { vaultPath: null, nickname: null, ...JSON.parse(raw) };
  } catch {
    return { vaultPath: null, nickname: null };
  }
}

function writeSettings(patch: Partial<AppSettings>): void {
  const settings = { ...readSettings(), ...patch };
  fs.mkdirSync(path.dirname(settingsFilePath()), { recursive: true });
  fs.writeFileSync(settingsFilePath(), JSON.stringify(settings, null, 2));
}

export function getVaultPath(): string | null {
  return readSettings().vaultPath;
}

export function setVaultPath(vaultPath: string): void {
  writeSettings({ vaultPath });
}

export function getNickname(): string | null {
  return readSettings().nickname;
}

export function setNickname(nickname: string): void {
  writeSettings({ nickname });
}
