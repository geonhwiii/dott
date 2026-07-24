import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';
import { getOpenAiKey } from '../settings/openaiKey';

const summarySchema = z.object({
  summary: z.string().describe('회의 내용을 요약한 문단'),
  actionItems: z.array(z.string()).describe('회의에서 도출된 액션 아이템 목록'),
});

export async function generateSummaryAndActionItems(transcript: string): Promise<{
  summary: string;
  actionItems: string[];
}> {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다');
  }

  const openai = createOpenAI({ apiKey });

  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: summarySchema,
    prompt: `다음은 회의 전사(transcript)입니다. 회의 내용을 한국어로 간결하게 요약하고, 회의에서 도출된 실행 가능한 액션 아이템들을 뽑아주세요.\n\n${transcript}`,
  });

  return {
    summary: object.summary ?? '',
    actionItems: object.actionItems ?? [],
  };
}
