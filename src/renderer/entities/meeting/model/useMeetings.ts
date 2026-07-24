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

  return { meetings, loading, refetch };
}
