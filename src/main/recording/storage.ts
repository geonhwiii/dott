import fs from 'node:fs';
import path from 'node:path';
import { getVaultPath } from '../vault/settings';
import { t } from '../i18n';

function requireVaultPath(): string {
  const vaultPath = getVaultPath();
  if (!vaultPath) {
    throw new Error(t('error.vaultNotSet'));
  }
  return vaultPath;
}

export function saveSegmentFile(meetingId: string, orderIndex: number, bytes: Uint8Array): string {
  const relativePath = path.join('recordings', meetingId, `segment-${orderIndex}.webm`);
  const absolutePath = path.join(requireVaultPath(), relativePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, bytes);
  return relativePath;
}

export function copyUploadedAudioFile(
  meetingId: string,
  orderIndex: number,
  sourcePath: string,
): string {
  const extension = path.extname(sourcePath) || '.mp3';
  const relativePath = path.join('recordings', meetingId, `segment-${orderIndex}${extension}`);
  const absolutePath = path.join(requireVaultPath(), relativePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.copyFileSync(sourcePath, absolutePath);
  return relativePath;
}

export function resolveSegmentPath(relativePath: string): string {
  return path.join(requireVaultPath(), relativePath);
}

export function deleteRecordingDirectory(meetingId: string): void {
  const absolutePath = path.join(requireVaultPath(), 'recordings', meetingId);
  fs.rmSync(absolutePath, { recursive: true, force: true });
}
