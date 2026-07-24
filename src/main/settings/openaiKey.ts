import fs from 'node:fs';
import path from 'node:path';
import { app, safeStorage } from 'electron';

const keyFilePath = () => path.join(app.getPath('userData'), 'openai-key.enc');

export function hasOpenAiKey(): boolean {
  return fs.existsSync(keyFilePath());
}

export function getOpenAiKey(): string | null {
  try {
    const encrypted = fs.readFileSync(keyFilePath());
    return safeStorage.decryptString(encrypted);
  } catch {
    return null;
  }
}

export function setOpenAiKey(key: string): void {
  const encrypted = safeStorage.encryptString(key);
  fs.mkdirSync(path.dirname(keyFilePath()), { recursive: true });
  fs.writeFileSync(keyFilePath(), encrypted);
}
