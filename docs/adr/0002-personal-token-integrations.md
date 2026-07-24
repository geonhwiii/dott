# Personal API token / webhook auth for Jira and Slack, not OAuth

Jira and Slack sharing need credentials, but the app has no backend to host an OAuth redirect/callback. We chose to have each user paste their own Jira API token (email + token, Basic Auth against the Jira REST API) and a Slack Incoming Webhook URL, encrypted at rest via Electron's `safeStorage` (OS keychain-backed). We rejected OAuth (Jira 3LO, Slack app install with `chat.postMessage`) for v1 because it requires registering an app with each provider and running a local loopback HTTP server in the Electron main process to receive the redirect — real work with no payoff for a small internal-team deployment.

## Consequences
- Slack messages always post as the fixed webhook's channel/bot identity — no per-user identity, no reply/thread control.
- Revoking access means the user has to manually invalidate their token/webhook in Jira/Slack; the app has no admin-side control.
- Moving to OAuth later (e.g. if usage grows past a small internal team) is a real migration, not a config flip — this ADR should be revisited if that happens.
