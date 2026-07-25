import { useCallback, useEffect, useState } from 'react';
import { meetingApi } from '../api/meetingApi';
import type { Meeting } from './types';

export function useMeetings(vaultPath: string | null) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    const result = await meetingApi.list();
    setMeetings(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!vaultPath) {
      setMeetings([]);
      setLoading(false);
      return;
    }
    refetch();
  }, [vaultPath, refetch]);

  // 편집 결과를 목록 상태에 즉시 반영한다. 전체 refetch는 로딩 상태를 흔들고
  // 편집 중인 에디터를 건드릴 수 있어 부분 갱신이 필요한 곳에서는 이쪽을 쓴다.
  const patchMeeting = useCallback((meetingId: string, partial: Partial<Meeting>) => {
    setMeetings((previous) =>
      previous.map((meeting) => (meeting.id === meetingId ? { ...meeting, ...partial } : meeting)),
    );
  }, []);

  return { meetings, loading, refetch, patchMeeting };
}
