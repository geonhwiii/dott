# Contributing

Thanks for taking a look. Issues and pull requests are both welcome.

## Getting set up

```bash
bun install
bun run start
```

Before opening a pull request:

```bash
bun run typecheck
bun run lint
```

Both must be clean. There is no test suite yet, so please say in the PR what you actually exercised in the running app.

`better-sqlite3` is a native module. If it fails to load after a Node or Electron upgrade, run `bunx electron-rebuild`.

## Adding a language

This is the easiest useful contribution.

1. Copy `src/shared/i18n/locales/en.ts` to `src/shared/i18n/locales/<code>.ts` and translate the values. The keys are typed against `ko.ts`, so TypeScript will tell you if you miss one.
2. Register it in `src/shared/i18n/index.ts` — add the code to `LOCALES`, the display name to `LOCALE_NAMES`, the module to `catalogs`, and a case to `intlLocale()` returning the right BCP 47 tag for date formatting.

That is all. The catalog is shared by the main and renderer processes, so error messages coming out of the main process get translated too.

## Code conventions

- The renderer follows Feature-Sliced Design — `apps → pages → features → entities → shared`, imports only ever point downward. See [`docs/adr/0003-feature-sliced-design-architecture.md`](docs/adr/0003-feature-sliced-design-architecture.md).
- No user-facing string goes in a component. Add a key to the catalog and use `useT()` in the renderer or `t()` in main.
- Colors come from the CSS custom properties in `src/renderer/shared/styles/globals.css` via Tailwind's semantic classes. No raw hex in components.
- There is no migration framework. Schema changes go in `src/main/db/schema.ts` as a `PRAGMA table_info`-guarded `ALTER TABLE`, so existing vaults keep working.
- Domain terms are defined in [`CONTEXT.md`](CONTEXT.md) — please use them (Vault, Meeting, Recording Segment, Transcript).

## Architectural changes

If you are changing something structural, add an ADR to `docs/adr/` describing what you chose and what you rejected. Follow the format of the existing ones — the point is the reasoning, not the paperwork.
