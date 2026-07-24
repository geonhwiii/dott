import fs from 'node:fs';
import { createOpenAI } from '@ai-sdk/openai';
import { experimental_transcribe as transcribe } from 'ai';
import { getOpenAiKey } from '../settings/openaiKey';

export async function transcribeAudioFile(filePath: string): Promise<string> {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다');
  }

  const openai = createOpenAI({ apiKey });
  const audio = fs.readFileSync(filePath);

  const result = await transcribe({
    model: openai.transcription('whisper-1'),
    audio,
  });

  return result.text;
}
