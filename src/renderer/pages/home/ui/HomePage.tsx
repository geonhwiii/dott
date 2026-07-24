import { useVault } from '@/renderer/entities/vault';
import { useMeetings } from '@/renderer/entities/meeting';
import { SelectVaultPrompt } from '@/renderer/features/select-vault';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from '@/renderer/shared/ui/empty';

export function HomePage() {
  const { vault, loading: vaultLoading, chooseVault } = useVault();
  const { meetings, loading: meetingsLoading } = useMeetings(vault.path);

  if (vaultLoading) {
    return null;
  }

  if (!vault.path) {
    return <SelectVaultPrompt onChoose={chooseVault} />;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      {!meetingsLoading && meetings.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>아직 미팅이 없습니다</EmptyTitle>
            <EmptyDescription>녹음을 시작하면 여기에 표시됩니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {meetings.map((meeting) => (
            <li key={meeting.id}>{meeting.title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
