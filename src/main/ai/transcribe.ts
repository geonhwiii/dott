import fs from 'node:fs';
import path from 'node:path';
import { createOpenAI } from '@ai-sdk/openai';
import { experimental_transcribe as transcribe } from 'ai';
import { getOpenAiKey } from '../settings/openaiKey';
import { t } from '../i18n';

/** Whisper API가 받는 파일 최대 크기. */
export const MAX_AUDIO_FILE_BYTES = 25 * 1024 * 1024;

export function formatMegabytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

export function audioTooLargeError(filePath: string, size: number): Error {
  return new Error(
    t('error.audioTooLarge', {
      fileName: path.basename(filePath),
      size: formatMegabytes(size),
      limit: formatMegabytes(MAX_AUDIO_FILE_BYTES),
    }),
  );
}

export class MissingOpenAiKeyError extends Error {
  constructor() {
    super(t('error.missingOpenAiKey'));
    this.name = 'MissingOpenAiKeyError';
  }
}

export async function transcribeAudioFile(filePath: string): Promise<string> {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new MissingOpenAiKeyError();
  }

  const { size } = fs.statSync(filePath);
  if (size > MAX_AUDIO_FILE_BYTES) {
    throw audioTooLargeError(filePath, size);
  }

  const openai = createOpenAI({ apiKey });
  const audio = fs.readFileSync(filePath);

  const result = await transcribe({
    model: openai.transcription('whisper-1'),
    audio,
  });

  return result.text;
}
