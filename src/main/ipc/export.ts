import fs from 'node:fs';
import path from 'node:path';
import { ipcMain, dialog, BrowserWindow } from 'electron';
import { listMeetings } from '../db/meetings';
import { buildMeetingMarkdown } from '../export/markdown';

export function registerExportIpc(): void {
  ipcMain.handle('export:meetingMarkdown', async (event, meetingId: string) => {
    const { fileName, content } = buildMeetingMarkdown(meetingId);
    const window = BrowserWindow.fromWebContents(event.sender);

    const result = await dialog.showSaveDialog(window ?? undefined, {
      defaultPath: fileName,
      filters: [{ name: 'Markdown', extensions: ['md'] }],
    });

    if (result.canceled || !result.filePath) return null;

    fs.writeFileSync(result.filePath, content, 'utf-8');
    return path.basename(result.filePath);
  });

  ipcMain.handle('export:allMeetings', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(window ?? undefined, {
      properties: ['openDirectory', 'createDirectory'],
    });

    if (result.canceled || result.filePaths.length === 0) return null;

    const directory = result.filePaths[0];
    const used = new Set<string>();
    let count = 0;

    for (const meeting of listMeetings()) {
      const { fileName, content } = buildMeetingMarkdown(meeting.id);
      // 같은 날 같은 제목이면 파일 이름이 겹쳐 서로 덮어쓴다.
      let unique = fileName;
      for (let suffix = 2; used.has(unique); suffix += 1) {
        unique = fileName.replace(/\.md$/, ` (${suffix}).md`);
      }
      used.add(unique);

      fs.writeFileSync(path.join(directory, unique), content, 'utf-8');
      count += 1;
    }
    return count;
  });
}
