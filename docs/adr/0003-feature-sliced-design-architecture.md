# Feature-Sliced Design for the renderer codebase

The renderer (React) codebase follows Feature-Sliced Design: `apps → pages → features → entities → shared`, strictly unidirectional — a layer may only import from layers below it, never sideways within the same layer or upward. `apps` is composition-root only (entry bootstrapping, providers, routing setup); every other layer is internally split into `ui/`, `model/`, `api/`. Every slice exposes its contents to outer layers only through an `index.ts` barrel — nothing outside a slice reaches into its internals directly. We chose this over a flatter feature-folders or MVC-per-screen structure because the domain (Meeting → Recording Segment → Transcript → Summary → Action Item, plus Jira/Slack integrations) has enough cross-cutting entities and independently reusable actions that an explicit dependency direction keeps the LLM/STT pipeline, storage layer, and UI from tangling as the app grows.

## Layers

- **apps** — entry points and composition root only (electron main process bootstrap, renderer bootstrap, routing/provider setup). No `ui/model/api` split.
- **pages** — screen-level compositions (e.g. meeting list, meeting detail, settings).
- **features** — user-facing actions (e.g. record meeting, generate summary, send action item to Jira, share to Slack, manage tags).
- **entities** — business entities (Meeting, Recording Segment, Transcript, Summary, Action Item, Folder, Tag, Vault).
- **shared** — `ui` (design-system primitives), `utils`, `lib` (third-party wrappers), `configs`, `constants`. No `api`/`model` split — shared has no domain awareness.

## Consequences
- Every cross-layer import must go through a slice's `index.ts` — reaching into `features/record-meeting/model/foo.ts` from outside that feature is a boundary violation to catch in review/lint.
- Upward or same-layer imports (e.g. a `feature` importing another `feature`, or `entities` importing `features`) are disallowed; if two features need to share logic, it belongs in `entities` or `shared` instead.
