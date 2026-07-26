# Dott

A local-first desktop app that records your meetings, transcribes them, and writes up the summary and action items — so you can stay in the conversation instead of typing through it.

Everything lives in a folder you choose. There is no account, no server, and no telemetry.

> [!NOTE]
> Dott is early. It runs well day to day, but expect rough edges — see [Known limitations](#known-limitations).

## What it does

- **Record a meeting** and take notes in the same screen while it runs. Recording keeps going while you type.
- **Automatic transcription and summary** when you stop. The summary comes back as structured Markdown — one section per topic, bullets underneath, speakers in bold — plus a list of action items.
- **Markdown notes** in an iA Writer-style editor: the syntax stays visible but small and dim, the content is styled. Notes save themselves.
- **Bring your own audio.** Upload an existing recording instead of recording live.
- **Search everything** — titles, notes, summaries and full transcripts, with a snippet showing why each result matched.
- **Organize into folders**, or don't. Search works either way.
- **Export to Markdown** — one meeting or all of them, with YAML front matter, so your notes stay portable.
- **Send action items to Jira** and share summaries to Slack, if you set those up.
- **English and Korean**, following your system language.

## Install

Grab the latest build for your platform from the [Releases page](https://github.com/geonhwiii/dott/releases).

macOS builds are not notarized yet, so the first launch needs a right-click → **Open** instead of a double-click.

Or build it yourself — see [Development](#development).

## Setup

On first launch Dott asks for two things:

1. **A name** — shown in the sidebar, stored locally.
2. **A vault folder** — where the SQLite database and your audio files live. Pick something you back up.

It also asks for an **OpenAI API key**, which is optional. Recording, notes, folders, search and export all work without one. The key is only used for transcription (`whisper-1`) and summaries (`gpt-4o-mini`), and you can add it later in Settings.

### Privacy

- Your recordings, transcripts and notes stay in your vault folder. Nothing is uploaded anywhere except as described below.
- Audio is sent to OpenAI for transcription, and the resulting transcript is sent back for summarization — only when you have a key configured.
- The API key, Jira token and Slack webhook are encrypted at rest with Electron's `safeStorage`, which is backed by the OS keychain.
- No analytics, no crash reporting, no network calls that you did not configure.

## Shortcuts

| Action | macOS | Windows / Linux |
| --- | --- | --- |
| Start / stop recording | `⌘⇧R` | `Ctrl+Shift+R` |
| Search | `⌘F` | `Ctrl+F` |
| Save notes now | `⌘S` | `Ctrl+S` |
| Back to the meeting list | `Esc` | `Esc` |

## Known limitations

- **Only your microphone is captured.** On a video call, the other participants are not recorded. Capturing system audio needs deeper OS integration and is not implemented yet.
- **Uploaded files over 25MB are rejected**, because that is the Whisper API's per-file limit. Live recordings are not affected — Dott splits them into ten-minute segments automatically, so length is not a problem there.
- **Transcription quality is whatever Whisper gives you**, and there is no speaker diarization, so the summary infers speakers from context.
- **macOS is the only platform that gets regular testing.** Windows and Linux builds are produced but not exercised much.

## Development

Requires [Bun](https://bun.sh) and Node 20+.

```bash
bun install
bun run start
```

Other scripts:

```bash
bun run typecheck   # tsc --noEmit
bun run lint        # eslint
bun run make        # build distributables into out/
```

`better-sqlite3` is a native module — if `bun run start` fails to load it after a Node or Electron upgrade, run `bunx electron-rebuild`.

### Layout

```
src/
  main/       Electron main process — SQLite, IPC, AI calls, integrations
  preload/    contextBridge surface (window.api)
  renderer/   React app, Feature-Sliced Design (apps → pages → features → entities → shared)
  shared/     code used by both main and renderer (the i18n catalog)
```

The design decisions worth knowing about are written down in [`docs/adr/`](docs/adr) — storage model, integration auth, and the renderer architecture. [`CONTEXT.md`](CONTEXT.md) defines the domain vocabulary and [`DESIGN.md`](DESIGN.md) covers the visual language.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) — adding a new language is a particularly easy first contribution.

## License

MIT — see [LICENSE](LICENSE).
