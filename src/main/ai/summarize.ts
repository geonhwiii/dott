import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';
import { getOpenAiKey } from '../settings/openaiKey';
import { MissingOpenAiKeyError } from './transcribe';

const summarySchema = z.object({
  summary: z.string().describe('Markdown summary of the meeting'),
  actionItems: z.array(z.string()).describe('Actionable follow-ups from the meeting'),
});

export async function generateSummaryAndActionItems(transcript: string): Promise<{
  summary: string;
  actionItems: string[];
}> {
  const apiKey = getOpenAiKey();
  if (!apiKey) {
    throw new MissingOpenAiKeyError();
  }

  const openai = createOpenAI({ apiKey });

  const { object } = await generateObject({
    model: openai('gpt-4o-mini'),
    schema: summarySchema,
    // 요약은 앱 언어가 아니라 회의에서 실제로 쓰인 언어를 따라가야 자연스럽다.
    prompt: `Below is a meeting transcript. Summarize it and extract the actionable follow-ups.

Write both the summary and the action items in the same language as the transcript.

Format the summary as Markdown:
- Split it into "## " subheadings, one per major topic discussed
- Under each topic, list the key points as "- " bullets
- When a speaker is identifiable, start the bullet with their name in **bold**
- Do not collapse everything into a single paragraph — keep the structure above

${transcript}`,
  });

  return {
    summary: object.summary ?? '',
    actionItems: object.actionItems ?? [],
  };
}
