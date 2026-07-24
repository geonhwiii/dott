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
    prompt: `다음은 회의 전사(transcript)입니다. 회의에서 도출된 실행 가능한 액션 아이템들을 뽑아주세요.

summary는 마크다운 형식으로 작성하세요:
- 논의된 주요 주제별로 "## 소제목"을 나눠서 작성
- 각 주제 아래에는 핵심 내용을 "- " 불릿 목록으로 정리
- 발언자가 특정되면 불릿 맨 앞에 발언자 이름을 **굵게** 표시 (예: "- **팀원 A**는 ~라고 언급함.")
- 전체를 하나의 문단으로 뭉뚱그리지 말고, 위 구조를 반드시 지켜서 작성

${transcript}`,
  });

  return {
    summary: object.summary ?? '',
    actionItems: object.actionItems ?? [],
  };
}
