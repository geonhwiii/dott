import type Database from 'better-sqlite3';
import { t } from '../i18n';

export function applySchema(db: Database.Database): void {
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      folder_id TEXT REFERENCES folders(id) ON DELETE SET NULL,
      transcript TEXT,
      summary TEXT,
      notes TEXT,
      meeting_date TEXT,
      participants TEXT,
      status TEXT NOT NULL DEFAULT 'ready',
      processing_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meeting_tags (
      meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (meeting_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS recording_segments (
      id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      file_path TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      transcript_text TEXT,
      started_at TEXT NOT NULL,
      ended_at TEXT
    );

    CREATE TABLE IF NOT EXISTS action_items (
      id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      jira_issue_key TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_meetings_folder_id ON meetings(folder_id);
    CREATE INDEX IF NOT EXISTS idx_meetings_created_at ON meetings(created_at);
    CREATE INDEX IF NOT EXISTS idx_recording_segments_meeting_id ON recording_segments(meeting_id);
    CREATE INDEX IF NOT EXISTS idx_action_items_meeting_id ON action_items(meeting_id);
  `);

  migrateMeetingsTable(db);

  db.exec('CREATE INDEX IF NOT EXISTS idx_meetings_meeting_date ON meetings(meeting_date);');

  recoverInterruptedMeetings(db);
}

function migrateMeetingsTable(db: Database.Database): void {
  const columns = db.prepare('PRAGMA table_info(meetings)').all() as { name: string }[];
  const columnNames = new Set(columns.map((column) => column.name));

  if (!columnNames.has('meeting_date')) {
    db.exec('ALTER TABLE meetings ADD COLUMN meeting_date TEXT');
    db.exec('UPDATE meetings SET meeting_date = created_at WHERE meeting_date IS NULL');
  }

  if (!columnNames.has('participants')) {
    db.exec('ALTER TABLE meetings ADD COLUMN participants TEXT');
  }

  if (!columnNames.has('status')) {
    db.exec("ALTER TABLE meetings ADD COLUMN status TEXT NOT NULL DEFAULT 'ready'");
  }

  if (!columnNames.has('processing_error')) {
    db.exec('ALTER TABLE meetings ADD COLUMN processing_error TEXT');
  }
}

/**
 * 녹음/전사 도중 앱이 종료되면 status가 'recording'/'processing'에 멈춰 있게 된다.
 * 세그먼트 파일은 이미 디스크에 있으므로 실패로 표시해 사용자가 재시도할 수 있게 한다.
 */
function recoverInterruptedMeetings(db: Database.Database): void {
  db.prepare(
    `UPDATE meetings
     SET status = 'failed', processing_error = ?
     WHERE status IN ('recording', 'processing')`,
  ).run(t('error.interrupted'));
}
