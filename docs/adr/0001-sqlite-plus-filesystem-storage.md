# SQLite + filesystem hybrid for local storage

The app is local-only with no backend, and stores everything inside a single user-chosen Vault folder. We considered pure flat files (JSON/Markdown per Meeting, Obsidian-style) versus a SQLite database for metadata alongside raw files for audio. We chose the hybrid: `better-sqlite3` holds Meeting metadata, Transcripts, Summaries, and Action Items; audio Recording Segments are written directly to the filesystem under the Vault. Meetings accumulate into the hundreds/thousands over time, and the sidebar's search/filter/tag UX (Linear-style) needs fast indexed queries that a full flat-file scan can't give us at that scale. Large binary audio deliberately stays out of the database.

## Considered Options
- Pure flat files (JSON/Markdown + audio per Meeting folder) — simpler, human-readable, easy to back up/sync, but search/filter degrades as Meeting count grows since every query means scanning all files.
- SQLite + filesystem (chosen) — indexed queries for metadata/search, audio kept as plain files.

## Consequences
- Requires `electron-rebuild` for the native `better-sqlite3` module on every Electron/Node version bump.
- The Vault folder is not fully human-readable/portable the way a flat-file vault would be — the SQLite file is opaque outside the app.
