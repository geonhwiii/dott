## Overview

Dott is a dark, translucent macOS-native desktop app in the style of Caret — a quiet, focused surface for recording and reviewing meetings. The window itself is transparent with native macOS vibrancy (`NSVisualEffectView`) behind it, so the app never sits on flat opaque color; every surface is a dark, semi-transparent panel layered over that blur. There is no light theme — Dott is always dark, the way Caret, Linear, and most professional recording tools are.

The brand identity is the **Dott mark**: a rounded "D" letterform paired with a small dot, rendered in a violet → blue → cyan gradient (`{colors.brand-gradient}`). The gradient is used sparingly — the logo itself, and the primary CTA on the onboarding screen — everywhere else the app relies on a single flat violet-blue accent (`{colors.primary}`) sampled from the gradient's midpoint.

**Key Characteristics:**
- Always-dark. No light mode, no toggle.
- Transparent `BrowserWindow` + macOS vibrancy — panels are translucent, not flat.
- Sidebar reads slightly more opaque/tinted than the main content area, the same layering convention as Xcode, Mail.app, and Caret.
- Single brand accent: a violet-blue (`{colors.primary}`) sampled from the logo gradient. The full three-color gradient is reserved for the logo and the onboarding CTA only.
- Generous corner radius (`{radius.lg}` = 12px on cards/dialogs) — soft, not sharp.
- Onboarding is a single centered "login-style" card, not a multi-step wizard.

## Colors

All color tokens are CSS custom properties in `src/renderer/shared/styles/globals.css`, consumed through Tailwind's semantic utility classes (`bg-background`, `text-muted-foreground`, etc.) — never raw hex in component code.

### Brand
- **Brand Violet** (`--brand-violet` — #9b6bff): Gradient start. Logo + onboarding CTA only.
- **Brand Blue** (`--brand-blue` — #5b8df7): Gradient midpoint. Same restricted use as violet.
- **Brand Cyan** (`--brand-cyan` — #6fd4ee): Gradient end. Same restricted use.
- **Primary** (`{colors.primary}` — oklch(0.64 0.19 280), a flat violet-blue): Buttons, focus rings, active sidebar item, links. This is the color used everywhere the brand needs to show up as a solid, not a gradient.

### Surface (all translucent — see Elevation)
- **Background** (`{colors.background}` — oklch(0.15 0.014 280 / 72%)): App-wide base, sits over the window's native vibrancy blur.
- **Sidebar** (`{colors.sidebar}` — oklch(0.12 0.016 280 / 82%)): Slightly darker and more opaque than background — the sidebar reads as a distinct panel.
- **Card / Popover** (`{colors.card}` / `{colors.popover}`): Dialogs, dropdowns, and the onboarding card. Popover is the most opaque surface (92%) since dialog content must stay legible over any desktop wallpaper.

### Text
- **Foreground** (`{colors.foreground}` — near-white): Primary text.
- **Muted Foreground** (`{colors.muted-foreground}`): Secondary text, timestamps, field descriptions.

### Semantic
- **Destructive** (`{colors.destructive}`): Delete actions, the recording pulse dot. Red is kept for "recording/live," not replaced by the brand color — that's a universal convention worth keeping.

## Typography

### Font Family
**Geist Variable** carries Latin text; **Pretendard** covers Korean glyphs. Both are loaded as the same `--font-sans` stack (`'Geist Variable', 'Pretendard', sans-serif`), so a string mixing Korean and English renders each script in its matching family automatically — no manual font-switching.

### Principles
- Wordmark ("Dott") is always **bold** — see `{components.logo}`.
- Body copy stays at regular/medium weight; bold is reserved for the wordmark and emphasis, not headings generally.

## Layout

### Spacing
Tailwind's default scale (4px base unit) throughout — no custom spacing tokens. Cards and dialogs use `p-8`; form fields use `FieldGroup`'s built-in gap.

### Window Chrome
- `titleBarStyle: 'hiddenInset'` on macOS — traffic lights only, no title text, inset 16px from the top-left corner (`trafficLightPosition`).
- Default window size 1200×800, minimum 860×560.

## Elevation & Transparency

Dott has no drop-shadow-based elevation system — depth comes from **layered translucency over native vibrancy**, not box-shadow.

| Layer | Treatment | Use |
|---|---|---|
| Window (native) | macOS `vibrancy: 'sidebar'`, `transparent: true` | The blur every panel sits on top of |
| Background | `{colors.background}`, 72% opaque | App content area |
| Sidebar | `{colors.sidebar}`, 82% opaque | Left navigation panel |
| Popover / Dialog | `{colors.popover}`, 92% opaque + `backdrop-blur-xl` | Settings dialog, onboarding card — needs to stay legible regardless of desktop wallpaper |

On Windows, `backgroundMaterial: 'acrylic'` approximates the same effect (Windows 11+; falls back to opaque on older Windows).

## Shapes

### Border Radius
| Token | Value | Use |
|---|---|---|
| `{rounded.md}` | ~10px | Buttons, inputs |
| `{rounded.lg}` | 12px (`--radius` base) | Cards, dialogs, the onboarding card |
| `{rounded.pill}` | 9999px | Badges (Jira issue key) |

## Components

### Logo (`{components.logo}`)
Icon + bold "Dott" wordmark lockup, in `src/renderer/shared/ui/logo.tsx`. Three sizes:
- **sm**: sidebar header (icon only, no wordmark shown there today).
- **md**: default, general use.
- **lg**: onboarding screen header.

The icon is the gradient "D" mark (`logo.png`); the wordmark is always `font-bold`.

### Sidebar
Standard shadcn `Sidebar` primitive (base-ui). Header holds the logo + `RecordButton`. Content has two groups: "전체 미팅" (all meetings) and user-created Folders (1-level, with a `+` action to create one). Footer shows the user's nickname and a Settings trigger.

### Onboarding Screen (`{components.onboarding}`)
A single centered card (max-width `sm`, `bg-popover`, `rounded-2xl`, `backdrop-blur-xl`) — deliberately styled like a login screen: logo at top, then three fields (nickname, Vault folder picker, OpenAI API key) in one `FieldGroup`, and one CTA button using the full brand gradient as its background (the one place outside the logo where the gradient appears). No multi-step wizard — vault path, API key, and nickname are all captured before the first "시작하기" click.

### Settings Dialog
Tabbed (`일반` / `Jira` / `Slack`) dialog reachable from the sidebar footer. General tab covers nickname, Vault path, and OpenAI key changes; the other two tabs hold the Jira and Slack connection forms.

## Do's and Don'ts

### Do
- Keep the app always-dark — don't introduce a light theme or a toggle.
- Use `{colors.primary}` (flat violet-blue) for all standard interactive accents (buttons, focus rings, active states).
- Reserve the full `{colors.brand-gradient}` for the logo and the onboarding CTA only.
- Keep destructive/recording-red as red — don't reskin it with the brand color.
- Keep popovers and dialogs at their higher opacity (92%) — they need to stay legible over any desktop background.

### Don't
- Don't add drop shadows as a primary depth cue — depth here comes from translucency layering, not shadow.
- Don't apply the brand gradient to buttons, badges, or icons outside the two approved spots (logo, onboarding CTA) — it stops reading as a mark and starts reading as decoration.
- Don't hardcode hex colors in component `className`s — always go through the semantic Tailwind tokens (`bg-background`, `text-muted-foreground`, etc.) so the translucency stays consistent.

## Known Gaps

- Windows' `backgroundMaterial: 'acrylic'` hasn't been visually verified (no Windows machine in this environment) — verify contrast/legibility once a Windows build is tested.
- No explicit design pass yet on hover/focus states beyond what shadcn's `nova` preset provides by default.
- Sidebar collapsed (icon-only) state uses the default shadcn treatment, not a custom one.
