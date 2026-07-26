import { registerVaultIpc } from './vault';
import { registerMeetingsIpc } from './meetings';
import { registerFoldersIpc } from './folders';
import { registerRecordingIpc } from './recording';
import { registerSettingsIpc } from './settings';
import { registerSummaryIpc } from './summary';
import { registerActionItemsIpc } from './actionItems';
import { registerRecordingSegmentsIpc } from './recordingSegments';
import { registerIntegrationsIpc } from './integrations';
import { registerPermissionsIpc } from './permissions';
import { registerExportIpc } from './export';

export function registerIpcHandlers(): void {
  registerVaultIpc();
  registerMeetingsIpc();
  registerFoldersIpc();
  registerRecordingIpc();
  registerSettingsIpc();
  registerSummaryIpc();
  registerActionItemsIpc();
  registerRecordingSegmentsIpc();
  registerIntegrationsIpc();
  registerPermissionsIpc();
  registerExportIpc();
}
