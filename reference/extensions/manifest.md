---
title: Manifest
description: Every field of codeg-extension.json — the package layout, the top-level fields, the thirteen kinds of contribution, the capabilities and what each one covers, the rules a package has to pass, size limits, and versioned settings with migration.
---

# Manifest

Every extension package has a `codeg-extension.json` at its root: the **manifest**. It says who the extension is, which Codeg it needs, what it contributes and what it may do. Codeg reads it when you preview an install, refuses a package whose manifest it doesn't fully understand, and turns its permissions into the list you agree to.

Codeg publishes the manifest's JSON Schema, `manifest.schema.json` (draft 2020-12), with its extension contract; the SDK ships a copy under `schema/`. The tables below follow that schema. Every object in the manifest rejects fields it doesn't define, so a typo is an error, not a silently ignored key. A theme's [`decor`](/reference/extensions/theme-decor#left-out-or-refused) is the exception: there, what a Codeg doesn't know is left out with a warning.

## Package layout {#package-layout}

```text
codeg-extension.json     the manifest (required)
dist/…                   a Node.js entry and everything it needs, bundled
bin/<platform>/…         native executables, one folder per platform
mcp/…                    MCP server entries
panels/*.json            json-render panel specs
ui/…                     iframe panels: an HTML entry each, and the files it loads
locales/<locale>.json    the extension's own text
media/…                  icons and images
README.md
```

Only the manifest is required, and only iframe panels have a fixed place (under `ui/`); the rest are conventions, since what counts is the paths the manifest names.

- **The package root** is the folder with `codeg-extension.json` directly in it: the `package/` folder of an npm tarball, a GitHub repository's root or the subfolder you named, or the folder you picked.
- **Nothing is installed at install time.** Codeg never runs an install script or fetches dependencies for an extension, so bundle everything the extension runs into the package.
- **Platform keys** follow the ACP registry: `darwin-aarch64`, `darwin-x86_64`, `linux-aarch64`, `linux-x86_64`, `windows-aarch64`, `windows-x86_64`.
- **Paths** in the manifest are relative, use `/`, have no `.` or `..` segments, and must work as file names on every platform: at most 1024 bytes and 255 per segment, none of `\ : * ? " < > |` or control characters, no segment ending in `.` or a space, no Windows device name such as `CON` or `NUL`, and no two paths in the package that differ only in case.
- **Symbolic links** must be relative, resolve inside the package, and not pass through another link. A package holds at most 4096 of them, each counted as a file, with targets of at most 4096 bytes. Any other special file makes the package invalid; empty folders don't count. A zip's top-level `__MACOSX/` folder is skipped.
- **The tree hash** covers every file and link in the package — its path, its bytes and whether it's executable — and is what an installed copy is checked against before it runs.

## Top-level fields {#top-level-fields}

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `format` | integer | yes | The manifest format: `1`. |
| `id` | string | yes | The extension's identity, `<publisher>.<name>`. |
| `version` | string | yes | The package version, SemVer 2.0: `1.2.0`, `2.0.0-beta.1`. |
| `codeg` | string | yes | The Codeg versions it works with: comparators joined by commas, such as `>=0.53.0` or `>=1.2, <2`. |
| `api` | integer | yes | The host API major version it's written against: `1`. |
| `title` | [localized text](#localized-text) | yes | Display name. |
| `description` | localized text | no | One-line description. |
| `icon` | string | no | An image in the package (`media/icon.png`; png, jpg, jpeg, webp, gif or svg) or a [Lucide](https://lucide.dev/icons/) icon name (`layout-dashboard`). |
| `runtime` | object | no | The extension's own process. Without it, no process runs. See [`runtime`](#runtime). |
| `capabilities` | string[] | no | What it may do through Codeg; no duplicates. See [Capabilities](#capabilities). |
| `contributes` | object | no | What it adds to Codeg. See [`contributes`](#contributes). |
| `keepPagesAlive` | boolean | no | Since API 1.6 (Codeg 0.59.0): whether its pages stay open in the background. See [Keeping pages alive](#keep-pages-alive). |
| `recommends` | object[] | no | Other Harness items to suggest after installing, as `{ "ref": "<publisher>/<name>" }`. Never installed automatically. |

**The id** is two segments of lowercase letters, digits and hyphens, joined by one dot, at most 64 characters in all; neither segment starts or ends with a hyphen, and the publisher can't contain a dot. Everything about an installed extension is keyed by it: its data directory, its secrets, its panels (`ext:<id>:<panel>`), its agents and its tools. One backend holds one copy of each id, and a folder [linked for development](/guide/extensions#develop-locally) runs as `dev:<id>`, apart from it. On the official center, the publisher must be a name the listing's owner has claimed, and the id can't change after the first import; a self-installed extension's author picks any id.

### Keeping pages alive {#keep-pages-alive}

Codeg unmounts a page (a panel with the `page` placement) as soon as the user leaves it and loads it again when they come back, so keep what must last in `storage/*` or in the process. With `"keepPagesAlive": true`, the extension's pages stay mounted, hidden, until the extension is reloaded, updated or turned off. Ask for it only when reloading would lose the user's place, such as in a long form or a live view: a hidden page keeps its memory, and its timers and requests keep running.

- It needs at least one panel with the `page` placement; tabs in the workspace's side panel aren't affected.
- It's only the default. The user can change it in the [extension's settings](/guide/extensions#manage-extensions), so a page has to work either way.
- A Codeg before 0.59.0 refuses a manifest with this field: set `codeg` to `>=0.59.0`.

### Localized text {#localized-text}

A field whose type is *localized text* is an object of strings by locale:

```json
{ "en": "Board", "zh-CN": "看板" }
```

The keys are Codeg's interface languages: `en`, `zh-CN`, `zh-TW`, `ja`, `ko`, `es`, `de`, `fr`, `pt`, `ar`. Codeg shows the current language, else `en`, else the first entry. Any other well-formed language tag is accepted with a warning; a malformed or repeated one is an error. Fields typed plain `string`, such as a quick message's `content` or an agent's `name`, aren't localized.

### `runtime` {#runtime}

The extension's own process — exactly one of:

- **Node.js**: `{ "node": ">=20", "main": "dist/index.js" }`. Codeg starts `main` with the Node.js it finds on the backend, and checks that version against `node` first. Without a match the extension shows *Needs Node.js …*; Codeg doesn't download one.
- **Native**: `{ "binary": { "darwin-aarch64": "bin/darwin-aarch64/ext", … } }`, one executable per [platform key](#package-layout). Only the current platform's is used, and a package without one for the backend's platform can't be installed there.

A process is **resident** when the extension declares hooks, events, status bar items or a navigation badge: it starts with the extension and is never stopped for being idle. Otherwise it's **on demand**: started by the first command, panel request, tool call or iframe panel call, and stopped after five idle minutes with nothing in flight.

## `contributes` {#contributes}

Every key is optional, and a key Codeg doesn't know makes it refuse the package and ask for a newer Codeg. Every kind except `settings`, `hooks` and `events` is a list of contributions with an `id`, unique within its kind. Except for [agents](#contributes-agents), which have their own rule, an id is a letter or digit, then up to 63 letters, digits, `.`, `_` or `-`.

### `settings` {#contributes-settings}

Settings, with a form Codeg generates from them.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `version` | integer | yes | Version of the settings' shape, a positive integer. Raise it when stored settings would no longer fit. |
| `migrate` | boolean | no | Whether the process migrates settings from an older `version` (`settings/migrate`). Needs `runtime`. |
| `fields` | object[] | no | The fields, in the order the form shows them. |

Each field:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | string | yes | 1 to 128 of `A-Z a-z 0-9 _ . -`. |
| `type` | string | yes | `string`, `number`, `integer` or `boolean`. |
| `title` | localized text | yes | Label in the form. |
| `description` | localized text | no | Help text under the field. |
| `placeholder` | localized text | no | Placeholder of an empty input. |
| `default` | any | no | The value when none is stored. Not allowed on secret fields. |
| `enum` | array | no | The only values allowed, shown as a choice. |
| `enumTitles` | localized text[] | no | Labels for the `enum` values, one per value, in the same order. |
| `secret` | boolean | no | A secret string: kept in the OS keyring (an owner-only file on a server), never shown again, never migrated, never given to the process in migration mode. |
| `multiline` | boolean | no | A string edited in a multi-line box. |
| `required` | boolean | no | The extension can't run until this setting has a value. |
| `min` | number | no | Smallest allowed value of a `number` or `integer` field. |
| `max` | number | no | Largest allowed value of a `number` or `integer` field. |

A secret field is a `string` with no `default` and no `enum`; `min` and `max` belong to number fields only, with `min` not above `max`; a `default` must itself be a valid value. The process reads settings with [`settings/get`](/reference/extensions/host-api#settings-get), gets every value — secrets included — in `initialize`, and hears about changes through `settings/changed`. Every extension that can answer permissions also gets Codeg's own **Answer permissions automatically** switch on its settings screen; it isn't a manifest field.

### `tools` {#contributes-tools}

Methods of the extension's process offered to agents as tools. Needs `runtime`.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Tool id, unique in this extension. |
| `description` | localized text | yes | What the tool does, written for the model. |
| `input` | JSON Schema | yes | The input's schema: an object schema (`"type": "object"`). |
| `output` | JSON Schema | no | The structured output's schema: an object schema. A tool that declares it must answer with an object matching it. |

Codeg offers the tools through `codeg-mcp`, the companion it already gives every session, and passes each call to the process as [`tool/call`](/reference/extensions/protocol#requests-from-codeg). The agent sees a tool as `ext_<name>__<id>`, where `<name>` is the part of the extension id after the publisher and any character outside `A-Z a-z 0-9 _ -` becomes `_`. A name longer than 48 characters is shortened with a hash suffix, and two tools of one session that would get the same name both get a `_<6 hex digits>` suffix. A tool's id, description and schemas are part of what the user agrees to. The list is fixed when a session starts: a new tool reaches new sessions only.

### `commands` {#contributes-commands}

Commands for the command palette, optionally with a shortcut. Needs `runtime`.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Command id, unique in this extension. |
| `title` | localized text | yes | Name in the command palette. |
| `keybinding` | string | no | A keyboard shortcut such as `Mod+Shift+L`: modifiers (`Mod`, `Alt`, `Shift`) and one key joined by `+`, with `Mod` or `Alt` required. `Mod` is ⌘ on macOS and Ctrl elsewhere. Codeg's own shortcuts win a clash. |

The process gets [`command/invoke`](/reference/extensions/protocol#requests-from-codeg) when the command runs — from the palette, its shortcut, a status bar item or a page's [header action](#contributes-panels).

### `panels` {#contributes-panels}

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Panel id, unique in this extension. |
| `title` | localized text | yes | Tab and page title. |
| `icon` | string | no | Tab and navigation icon: a package image or a Lucide icon name. |
| `placements` | string[] | yes | Where it can appear: `workspace` (a tab of the workspace's side panel), `page` (a full page), or both. |
| `nav` | object | no | A row in the sidebar's navigation block that opens the page: `{}`, or `{ "badge": true }` to let the process show a count on it. Needs the `page` placement. |
| `ui` | string | yes | `declarative` (a json-render spec) or `frame` (a sandboxed iframe). |
| `entry` | string | for `frame` | The panel's file: a `.json` spec for `declarative` (optional); an `.html` file under `ui/` for `frame` (required). |
| `actions` | object[] | no | Since API 1.3: up to three icon buttons in Codeg's top-right corner while the panel is shown as a page, each `{ id, title, icon, command? }`. Needs the `page` placement. |

- **Declarative panels** are drawn from a json-render spec — `{ "root": …, "elements": { … }, "state": { … } }`, at most 256 KiB — from `entry`, or pushed by the process with [`ui/panelPost`](/reference/extensions/host-api#ui-panelpost), which can also write into its state (at most 1 MiB). A state write changes only the places it names: what the panel wrote itself elsewhere — a `codeg.request`'s `resultPath`, a bound input — stays. A panel without an `entry` needs `runtime`. Codeg draws declarative panels with its own components wherever it has one, so they look like the rest of Codeg. Its actions are `codeg.request` — answered by the process through [`panel/request`](/reference/extensions/protocol#requests-from-codeg) — and the actions Codeg performs itself: `codeg.openConversation`, `codeg.openFolder`, `codeg.openTask`, `codeg.draftMessage` (fills the composer without sending), `codeg.openUrl` (in the system browser), `codeg.copy` and, since API 1.2, `codeg.launchPanel` (opens one of the extension's own panels, handing an iframe panel a [launch value](/reference/extensions/sdk#launch-data); only when pressed). Since API 1.3 its state also holds the window's folder and conversation at `/codeg/context`, read-only, so a `watch` on it can load what the panel shows for where the window is — see [Following the window](/reference/extensions/sdk#following-the-window).
- **iframe panels** (`frame`) are an HTML entry under `ui/`, shown in a sandboxed iframe. The entry may inline everything, or load other files under `ui/` — scripts (modules too), styles, images, fonts, data with `fetch` — by relative URL: the document's base is the entry's own directory, served under a short-lived capability, so an absolute path such as `/app.js` doesn't resolve (build with Vite's `base: "./"`, say). A panel is one document: it can't navigate, not even to another file of its own. Two cases where only a single self-contained file works: behind a sign-in proxy that doesn't let `GET /api/extensions/frame/*` through ([Deployment](/getting-started/deployment#access-it-securely)), and a browser that opened the server at an IPv6 address such as `http://[::1]:3080` — use a host name or an IPv4 address there. iframe panels talk to Codeg through `@spacering-net/codeg-extension/frame`: `request(name, input)` reaches the process — so it needs `runtime`, though a panel without one still shows — and the [host API](/reference/extensions/host-api#all-methods) methods marked for iframes go through the same checks as the process's calls. Since API 1.2 a panel can also ask the window to open a link — after the user agrees — or to show a conversation, task, folder or another of the extension's panels (the [window methods](/reference/extensions/sdk#window-methods)), and can copy to the clipboard during a click. To look like Codeg, build it with the SDK's [UI kit](/reference/extensions/sdk#codeg-extension-ui). See [Security notes](/reference/extensions/#security-notes).
- **The navigation row** sits after Codeg's own rows, with the panel's icon and title followed by the extension's name in grey. One panel per extension may declare `nav`. With `"badge": true` — which needs `runtime` — the process sets the count with [`ui/navBadge`](/reference/extensions/host-api#ui-navbadge).
- **Header actions** (`actions`, since API 1.3) are icon buttons Codeg draws in its top-right corner, left of the settings button, in the order listed, while the panel is shown as a page — on the desktop and in the mobile title bar, never in the workspace's side panel. `id` is unique in the panel, `title` ([localized text](#localized-text), e.g. `{ "en": "Refresh" }`) is the tooltip and accessible name, and `icon` a package image or a Lucide icon name, as for the panel. An action with `command` — one of the extension's [commands](#contributes-commands) — runs it without arguments. One without needs a `frame` panel: the click goes to the page's iframe as `frame/action`, and the button stays disabled until that iframe has connected. The page's iframe can show a count on any of its actions, disable it or make it busy with [`ui/setPageAction`](/reference/extensions/sdk#page-actions).

### `statusBar` {#contributes-statusbar}

Status bar items, at most three. Needs `runtime`: the process sets each item's text, icon, colour, tooltip and command with [`ui/statusBar`](/reference/extensions/host-api#ui-statusbar).

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Item id, unique in this extension. |
| `alignment` | string | no | `left` or `right` (the default). In this version every item is shown on the right. |
| `popover` | string | no | Since API 1.5 (Codeg 0.57.0): the `id` of one of the extension's panels. A click opens that panel in a popover above the item instead of running the item's `command`. The panel may use any `ui` and needs no placement of its own. An older Codeg refuses a manifest with this field, so set `codeg` to `>=0.57.0`. |

### `hooks` {#contributes-hooks}

The hooks the extension handles. Each needs `runtime` and its [`hooks:*` capability](#capabilities). How hooks run is in the [protocol reference](/reference/extensions/protocol#hooks).

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `event` | string | yes | `session.open.before`, `prompt.before`, `permission.request` or `hostTool.before`. |
| `onError` | string | no | What a failure, timeout or invalid answer means: `pass` (the default — carry on as if the extension hadn't answered) or `deny`. |
| `timeoutMs` | integer | no | Time limit in milliseconds, 1 to 10000. Default 3000. |

### `events` {#contributes-events}

The names of the events the extension wants, such as `["turn.completed", "task.changed"]`. Each needs `runtime` and its [`events:*` capability](#capabilities). The events and their payloads are listed in the [protocol reference](/reference/extensions/protocol#events).

### `mcp` {#contributes-mcp}

MCP servers in the package, offered to agents' sessions.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Server id, unique in this extension. |
| `command` | string | yes | `node`, to run a script with the Node.js Codeg found (put the script in `args`), or the path of an executable in the package. |
| `args` | string[] | no | Arguments, passed as written. The working directory is the installed package's root, so `mcp/server.js` names a package file. |
| `env` | object | no | Environment variables. A value may contain `${setting:<key>}`, replaced by that setting's value, secrets included. Names starting with `CODEG_` apply like any other, except that `CODEG_EXTENSION_ID` and `CODEG_EXTENSION_DATA_DIR` always keep Codeg's values. |
| `agents` | `"all"` or string[] | no | Which agents get the server: `"all"` (the default), or a list of agent ids such as `["claude_code", "codex"]`. |

Codeg starts each server itself, for each session that gets it, and the agent reaches it through `codeg-cli`, which relays the server's standard input and output; turning the extension off stops the servers. A [`session.open.before`](/reference/extensions/protocol#hooks) hook can turn the extension's own servers on or off for a session and add environment variables, but can't add a server the manifest doesn't declare. The command, arguments, environment variable names and agents are part of what the user agrees to.

### `agents` {#contributes-agents}

Agents, in the [ACP registry's entry format](/guide/custom-agents#the-distribution-json), each with exactly one distribution.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Agent id, unique in this extension: letters, digits, `.`, `_` and `-`, not starting with `.`. |
| `name` | string | yes | Display name. |
| `version` | string | no | Version label for display; what runs is pinned by `distribution`. |
| `description` | string | no | One-line description. |
| `icon` | string | no | A package image or a Lucide icon name. |
| `repository` | string | no | Source repository URL, for display. |
| `website` | string | no | Website URL, for display. |
| `authors` | string[] | no | Authors, for display. |
| `license` | string | no | License, for display. |
| `distribution` | object | yes | How the agent is obtained and started: exactly one of the keys below. |

| Distribution | Fields | What runs |
| --- | --- | --- |
| `npx` | `package` (required), `args`, `env`, `cmd` | An npm package at an exact version, `@scope/adapter@1.2.3` — ranges, dist-tags and git addresses are refused — run by its `bin` entry (`cmd` picks one of several) |
| `uvx` | `package` (required), `args`, `env`, `cmd` | A Python package at an exact version, `fast-agent-acp==0.9.24`, run with uv |
| `binary` | per platform key: `archive`, `sha256`, `cmd` (all required), `args`, `env` | An archive downloaded from `archive`, checked against `sha256` (64 hex digits) before it's unpacked or reused, then `cmd` inside it |
| `bundled` | exactly one of `node` (a script in the package) and `binary` (an executable per platform key), plus `args`, `env` | Files in this package |

Codeg names the agent `ext~<extension id>~<agent id>` — at most 64 characters in all — and it appears as `custom:ext~<extension id>~<agent id>` wherever Codeg names agents. Each agent installs into its own folder and never falls back to a command of the same name already on the machine. `npx` packages are installed without their install scripts, and a JavaScript `bin` is run with Codeg's Node.js; see the [known limitations](/guide/extensions#known-limitations). The distribution is part of what the user agrees to, so a new version needs consent again. An agent that can't run on the backend's platform is a warning, not an error.

For example, one agent from npm and one shipped in the package — the package then needs the file `agents/local.js`:

```json
"agents": [
  {
    "id": "reviewer",
    "name": "Reviewer",
    "description": "An ACP adapter from npm, pinned to one version.",
    "distribution": { "npx": { "package": "@acme/reviewer-acp@1.4.2", "args": ["--acp"] } }
  },
  {
    "id": "local",
    "name": "Local agent",
    "distribution": { "bundled": { "node": "agents/local.js" } }
  }
]
```

With the id `acme.agents`, they're named `ext~acme.agents~reviewer` and `ext~acme.agents~local`.

### `themes` {#contributes-themes}

Interface themes.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Theme id, unique in this extension. |
| `title` | localized text | yes | Name in the theme picker. |
| `light` | object | no | Token values in light mode. |
| `dark` | object | no | Token values in dark mode. |
| `decor` | object | no | Since API 1.7 (Codeg 0.61.0): what the theme sets beyond colours, such as a scene behind the workspace and a look for each kind of component. See [Theme decor](/reference/extensions/theme-decor). An older Codeg refuses a manifest with this field, so set `codeg` to `>=0.61.0`. |

A theme sets at least one value, or has a `decor`. The tokens are `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `border`, `input`, `ring`, `chart-1` to `chart-5`, `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring` and `radius`. `radius` is a length such as `0.625rem`; every other token is a colour — `#rgb`, `#rrggbb`, `#rrggbbaa`, or `rgb()`, `hsl()` or `oklch()` holding only numbers, `%`, `deg`, spaces and `/` — at most 64 characters.

### `terminalThemes` {#contributes-terminalthemes}

Terminal colour schemes.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Scheme id, unique in this extension. |
| `title` | localized text | yes | Name in the terminal colour setting. |
| `light` | object | no | Colours in light mode. |
| `dark` | object | no | Colours in dark mode. |

The keys are xterm's: `foreground`, `background`, `cursor`, `cursorAccent`, `selectionBackground`, `selectionForeground`, `selectionInactiveBackground`, `scrollbarSliderBackground`, `scrollbarSliderHoverBackground`, `scrollbarSliderActiveBackground`, `overviewRulerBorder`, the eight colours `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, and their `bright…` forms (`brightBlack` to `brightWhite`). Values are `#rgb`, `#rrggbb` or `#rrggbbaa`.

### `quickMessages` {#contributes-quickmessages}

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Id, unique in this extension. |
| `title` | localized text | yes | Name in the list. |
| `content` | string | yes | The text put into the composer. |

### `automationTemplates` {#contributes-automationtemplates}

Templates in the automation gallery. Choosing one opens the automation editor filled in; it never saves anything by itself.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Id, unique in this extension. |
| `title` | localized text | yes | Name in the gallery. |
| `description` | localized text | no | What the automation does. |
| `icon` | string | no | A package image or a Lucide icon name. |
| `prompt` | string | yes | The prompt the automation sends. |
| `trigger` | string | yes | `schedule` (on a cron schedule) or `manual` (only when run by hand). |
| `cron` | string | no | A five-field cron expression; required for `schedule`. |
| `isolation` | string | no | `worktree` (a fresh worktree for each run, the default) or `shared` (the folder itself). |

## Capabilities {#capabilities}

A capability lets the extension use one part of Codeg. The host API refuses a call whose capability wasn't granted (`capability_denied`), and every hook and event needs its own.

| Capability | What it allows |
| --- | --- |
| `conversations:read` | List conversations, read one and its messages |
| `conversations:write` | Create conversations, send prompts, cancel |
| `permissions:respond` | Answer permission requests with `permissions/respond` |
| `folders:read` | List folders, read one, their git status and current branch |
| `tasks:read` | List and read board tasks |
| `tasks:write` | Create, start and cancel board tasks, and add notes |
| `automations:read` | List automations |
| `automations:write` | Create automations and run them now |
| `notify` | System notifications, toasts and chat-channel messages |
| `agents:read` | List the installed agents and their models |
| `usage:read` | Token usage summaries |
| `hooks:session` | Handle `session.open.before` |
| `hooks:prompt` | Handle `prompt.before` |
| `hooks:permission` | Handle `permission.request` |
| `hooks:hostTool` | Handle `hostTool.before` |
| `events:session` | `session.started`, `session.closed`, `session.error` |
| `events:turn` | `turn.completed` |
| `events:tool` | `tool.called`, `tool.updated` |
| `events:permission` | `permission.requested`, `permission.resolved` |
| `events:task` | `task.changed` |
| `events:automation` | `automation.run.started`, `automation.run.finished` |
| `events:git` | `git.committed`, `git.pushed` |
| `events:conversation` | `conversation.changed` |
| `events:workspace` | `workspace.opened`, `workspace.closed`, `workspace.archived`, `worktree.created`, `worktree.archived`, `conversation.created` |

Some host methods need no capability: `ui/*`, `storage/*`, `settings/get`, `secrets/*` and `log`. Which capability each method needs is listed in the [host API reference](/reference/extensions/host-api#all-methods).

## Rules {#rules}

Codeg checks a package against these rules when you preview it, and `codeg-cli extension validate` runs the same checks offline:

- **What Codeg doesn't know, it refuses.** A newer `format` or `api`, or a contribution kind, capability, hook, event or platform key it doesn't know, refuses the install with *needs a newer Codeg*. Any unknown field is an error, except inside a theme's [`decor`](/reference/extensions/theme-decor#left-out-or-refused), where it's a warning.
- **`format` and `api` are `1`, and `codeg`** must include the Codeg that installs it.
- **Only an extension with `runtime`** can declare hooks, events, commands, tools, status bar items, a navigation badge, a declarative panel without an `entry`, or `settings.migrate`.
- **Hooks and events need their capabilities**: `prompt.before` needs `hooks:prompt`, `turn.completed` needs `events:turn`, and so on. A `hooks:*` or `events:*` capability nothing uses is only a warning.
- **Ids are unique** within their kind, and so are setting keys, hooks and events.
- **Panels** have at least one placement (a panel only a status bar item's `popover` opens may have none) and no duplicates; `nav` needs the `page` placement, and at most one panel per extension declares it; `actions` needs the `page` placement too, with at most three per panel, ids unique in the panel, a `command` that names one of the extension's commands, and an action without `command` only on a `frame` panel; a `frame` panel's `entry` is an `.html` file under `ui/`, a `declarative` panel's is a `.json` file.
- **Hook time limits** are 1 to 10000 ms; there are at most three **status bar items**.
- **Settings**: `version` is a positive integer, keys use the allowed characters, and each field is consistent (see [`settings`](#contributes-settings)).
- **Tools** have object schemas for `input` and `output`.
- **MCP servers**: environment variable names are valid, each `${setting:<key>}` names a declared setting, and an `agents` list isn't empty.
- **Agents**: valid ids within the 64-character limit, exact versions for `npx` and `uvx`, an archive URL, `sha256` and `cmd` for every `binary` platform, exactly one entry for `bundled`, and valid environment variable names.
- **Themes** set at least one value, in the [allowed syntax](#contributes-themes), or have a `decor` that [follows its rules](/reference/extensions/theme-decor#left-out-or-refused); a `schedule` **automation template** has a valid five-field cron expression; **recommendations** are `<publisher>/<name>`.
- **Files** the manifest names exist and are files (following links inside the package), and a `runtime.binary` has an executable for the backend's platform.
- **The package** is valid as a tree — see [Package layout](#package-layout) — and, from the official center, within the [size limits](#size-limits).
- **Text** in a locale Codeg doesn't know is only a warning.

## Size limits {#size-limits}

- **From the official extension center**, a package is limited by the numbers SRN publishes, which Codeg reads at install time and checks again. They're provisional for now: **24 MiB** in all and for one platform's runtime, **2000** files, and **256 KiB** for one panel spec. `codeg-cli extension validate --official` checks offline against the same numbers, built in.
- **Self-installed** packages have no size limit. They're checked only for being safe to unpack — no path that escapes the package, no absolute path, no link that points outside it, no device file — and counted as they're written, so a full disk is an ordinary error.
- **At run time**, for every extension: a panel spec at most 256 KiB and its state at most 1 MiB, a status bar text at most 64 characters and its tooltip 512, a stored value at most 256 KiB and 5 MiB per extension, a secret at most 2 KiB, and one protocol message at most 4 MiB.

## Settings versions and migration {#settings-versions-and-migration}

`settings.version` is the version of the settings' shape. On every update and every source replacement — whatever happened to the version number — Codeg checks the settings it kept against the **new** version's fields:

1. Settings that fit are kept as they are.
2. Settings that don't fit, with a higher `version` and `"migrate": true`, are migrated: Codeg starts the new version's process in [migration mode](/reference/extensions/protocol#migration-mode), sends `settings/migrate` with the old version and values, checks what comes back against the new fields, and switches to the new version and the migrated settings in one step. The process sees no secret values and may not return any.
3. In every other case — no migration, the same or a lower `version`, a failed migration — the new version stays off as **Settings need fixing** until the user corrects the settings in its form or restores the defaults.

The old values stay until the new ones are written, so a failed update can be tried again. Secret settings are never migrated: they keep their values by key, including keys the new version no longer declares, and are deleted only on uninstall. A secret the new version requires and nobody has set yet also means **Settings need fixing**.

## Examples {#examples}

A declarative extension — nothing runs:

```json
{
  "format": 1,
  "id": "acme.dusk",
  "version": "1.0.0",
  "codeg": ">=0.52.0",
  "api": 1,
  "title": { "en": "Dusk", "ja": "夕暮れ" },
  "description": { "en": "A calm dusk palette." },
  "icon": "palette",
  "contributes": {
    "themes": [
      {
        "id": "dusk",
        "title": { "en": "Dusk" },
        "light": { "background": "#fafafa", "primary": "hsl(250deg 60% 50%)", "radius": "0.625rem" },
        "dark": { "background": "#1b1d2b", "primary": "oklch(0.7 0.15 260 / 90%)", "radius": "10px" }
      }
    ],
    "terminalThemes": [
      {
        "id": "dusk",
        "title": { "en": "Dusk" },
        "dark": { "background": "#1b1d2b", "foreground": "#e5e7eb", "brightBlue": "#93c5fd" }
      }
    ],
    "quickMessages": [
      { "id": "explain", "title": { "en": "Explain" }, "content": "Explain this code step by step." }
    ],
    "automationTemplates": [
      {
        "id": "daily-summary",
        "title": { "en": "Daily summary" },
        "icon": "calendar",
        "prompt": "Summarize yesterday's commits.",
        "trigger": "schedule",
        "cron": "0 9 * * *"
      }
    ]
  }
}
```

An extension with a process, settings, a panel with a navigation row, a status bar item, a tool and a command — the package also needs the files it names, `dist/index.js` and `panels/board.json`:

```json
{
  "format": 1,
  "id": "acme.issues",
  "version": "1.0.0",
  "codeg": ">=0.52.0",
  "api": 1,
  "title": { "en": "Issues", "zh-CN": "问题" },
  "icon": "ticket",
  "runtime": { "node": ">=20", "main": "dist/index.js" },
  "capabilities": ["conversations:write", "hooks:prompt", "events:turn"],
  "contributes": {
    "settings": {
      "version": 1,
      "fields": [
        { "key": "baseUrl", "type": "string", "title": { "en": "Server URL" }, "required": true },
        { "key": "token", "type": "string", "title": { "en": "API token" }, "secret": true, "required": true }
      ]
    },
    "panels": [
      {
        "id": "board",
        "title": { "en": "Issues" },
        "icon": "layout-dashboard",
        "placements": ["workspace", "page"],
        "nav": { "badge": true },
        "ui": "declarative",
        "entry": "panels/board.json"
      }
    ],
    "statusBar": [{ "id": "assigned" }],
    "tools": [
      {
        "id": "search",
        "description": { "en": "Search issues by text." },
        "input": {
          "type": "object",
          "properties": { "query": { "type": "string" } },
          "required": ["query"]
        }
      }
    ],
    "commands": [{ "id": "sync", "title": { "en": "Sync issues" }, "keybinding": "Mod+Shift+I" }],
    "hooks": [{ "event": "prompt.before", "onError": "pass" }],
    "events": ["turn.completed"]
  }
}
```

The second one runs code, so its install dialog says **Runs code**, **Can rewrite prompts** and **Adds agent tools**.
