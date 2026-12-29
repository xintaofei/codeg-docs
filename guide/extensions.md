---
title: Extensions
description: Add to Codeg itself — panels, a page and a sidebar row, status bar items, commands, themes, hooks into sessions, prompts and permission requests, and tools and agents for your agents — installed from the official extension center, npm, GitHub, a folder, an archive or an index of your own.
---

# Extensions

An **extension** adds to Codeg itself. A declarative one brings a theme, terminal colours, quick messages, automation templates or a panel drawn from a JSON spec. One that runs code can do much more: answer its panels and commands from a process of its own, step in before a session opens, a prompt is sent, a permission is answered or a file is written, hear what happened afterwards, give your agents tools and MCP servers, and bring agents of its own. You install and manage extensions in the **Extensions** section of [Harness Engineering](/guide/harness).

::: warning Experimental
Extensions are an experimental feature, new in **0.54.0**: on by default, with a switch in **Settings → General → Experimental** that turns them all off. What this page describes may change in later versions.
:::

## What an extension is {#what-an-extension-is}

Codeg already equips your agents in several ways. An extension is the one that changes **Codeg**, not an agent:

| | What it adds to | Where it runs | Where you manage it |
| --- | --- | --- | --- |
| **Extension** | Codeg: its interface, what happens around sessions and prompts, the tools and agents your sessions get | On the machine Codeg's backend runs on, as part of Codeg | Harness Engineering → **Extensions** |
| **Plugin** | One agent CLI, in that CLI's own plugin format | Inside that agent | [Harness Engineering → Plugins](/guide/harness#plugins) |
| **Skill** | What an agent knows how to do: instructions and files it pulls in | Inside the agent | [Skills](/guide/skills) |
| **MCP server** | Tools and data an agent calls | Started by the agent | [MCP Servers](/guide/mcp) |

An extension can carry the other kinds with it — it can declare MCP servers its sessions get, or agents of its own — but those come and go with the extension, under its consent.

Extensions come in two kinds:

- **Declarative** — a manifest and files, nothing that runs: themes, terminal colours, quick messages, automation templates, a settings form, and panels drawn from a [json-render](/reference/extensions/manifest#contributes-panels) spec.
- **Code** — anything with an *execution surface*: a process of its own, iframe panels, MCP servers, agents, or tools for agents. The install dialog says it **runs code**.

What an extension can contribute:

- **Panels** — a tab in the workspace's side panel, a full page with up to three buttons of its own in the window's top-right corner, and one row in the sidebar's navigation block that opens the page, optionally with a count badge. A page closes when you go to another one, unless its extension [keeps its pages open](#manage-extensions).
- **Status bar items** — up to three, with text, an icon, a colour, a tooltip and a command, or a panel that opens in a popover above the item.
- **Commands** — listed in the command palette (**Mod+Shift+P**), optionally with a keyboard shortcut. Codeg's own shortcuts win a clash.
- **Settings** — a form generated from the fields the extension declares, secrets included.
- **Themes, terminal colours, quick messages and automation templates.** Since **0.61.0** a theme can dress the whole interface, from the background to the buttons. → [Themes from extensions](/reference/settings/appearance#themes-from-extensions)
- **Hooks** — a say before Codeg acts:

  | Hook | What the extension can do |
  | --- | --- |
  | `session.open.before` | Before an agent session starts: turn its own MCP servers on or off, add instructions and environment variables, or stop the session |
  | `prompt.before` | Before a prompt is sent: rewrite it, add to it or stop it — including the ones you type |
  | `permission.request` | When an agent asks for permission: allow or reject it for you, or leave it to you |
  | `hostTool.before` | Before Codeg writes a file or runs a terminal command for an agent: stop it |

- **Events** — told after the fact: sessions, turns, tool calls, permission requests, to-dos, automation runs, commits and pushes, conversation changes.
- **Tools for agents** — methods of its process offered to every session's agent, and **MCP servers** in its package.
- **Agents** — declared in the [ACP registry's format](/guide/custom-agents#the-distribution-json), started like a custom agent.

An extension's process, MCP servers and agents run on the backend — the desktop app, or `codeg-server` — so a browser, a remote-workspace window and the desktop all see the same extensions. Its panels and its other on-screen contributions — status bar items, sidebar rows, commands, themes — are drawn by the window that shows them, and an iframe panel's script runs there too. Authors write extensions with the SDK, `@spacering-net/codeg-extension`; the [extensions reference](/reference/extensions/) has the manifest, the protocol and the host API.

## Turn extensions on {#turn-extensions-on}

Open **Settings → General**; the **Experimental** group is at the bottom of the screen. Its **Extensions** switch is on by default.

- **On**, Harness Engineering gets an **Extensions** section after **Skill Packs**, and the command palette, extension panels, status bar items and sidebar rows appear as extensions provide them.
- **Off** stops every extension: their processes end, their hooks stop running, and their panels, tools and MCP servers go. What you installed stays on disk, so turning the switch back on brings it all back.

The switch belongs to the backend: a remote-workspace window or a browser shows the switch of the Codeg it's connected to. It's stored in that backend's database — so it travels with a [backup](/reference/settings/system#backup-restore) — and it isn't part of configuration sync.

## Install an extension {#install-an-extension}

In the **Extensions** section, **Install extension → Install from a source…** takes one line, and recognises what kind of source it is:

| Source | What you write | How it's checked | Updates |
| --- | --- | --- | --- |
| **Official extension center** | Pick it in **Discover** | The bytes, the SRN listing and what you agreed to must all match | Offered when SRN has a newer revision |
| **npm** | `npm:@scope/pkg`, `npm:@scope/pkg@1.2.3`, `npm:pkg@next`, or a bare package name | The registry's `integrity`, then the whole package's tree hash | Offered when the tag you wrote (or `latest`) moves; never for an exact version |
| **GitHub** | `github:owner/repo[/subfolder][#ref]`, or a `https://github.com/owner/repo/tree/<ref>/<subfolder>` address | The resolved commit, or the release asset's SHA-256, then the tree hash | A branch: new commits. A release: newer releases. A tag or a commit: never |
| **A folder** | An absolute path on the machine Codeg's backend runs on | The tree hash of the copy | Never checked; reinstall from the folder to compare |
| **An archive URL** | `https://…/x.zip` or `.tgz` — `http` works too — optionally ending in `#sha256=…` | The given SHA-256, or else the hash of this download, pinned from now on | Never checked |
| **An index** | Choose its entry in **Discover**, after adding the index under [Extension sources](#extension-sources) | Whatever the entry points to; an archive entry can carry a `sha256` | Offered when the index lists a newer version |

A GitHub address with neither a ref nor a subfolder uses a `codeg-extension.zip` attached to the latest release if there is one — the way to ship an extension that has to be built — and the default branch's latest commit otherwise; with a subfolder and no ref, it uses that folder on the default branch. A folder is **copied**: later edits to it don't touch what you installed. To run a folder as you edit it, [load it for development](#develop-locally) instead.

Choose **Preview** to download and unpack the package on the backend through Codeg's [network proxy](/reference/settings/system#network-proxy). Codeg checks the manifest and shows the source, contributions, requested permissions and whether the extension runs code. For an official extension, Codeg checks the revision's content and approval against SRN at this step. **Install** rechecks the staged package and installs those same bytes. If a movable source such as a branch or index entry now points to another revision, Codeg asks you to preview it again.

Codeg passes proxy settings to extension processes and preserves an explicit `NODE_USE_ENV_PROXY` value. Otherwise it sets `NODE_USE_ENV_PROXY=1` when each `HTTP_PROXY` and `HTTPS_PROXY` variable, including lowercase forms, is empty, unset or points to an HTTP or HTTPS proxy. Node versions that support the flag use it for built-in `fetch`. SOCKS support depends on the extension's HTTP client.

On a machine without a window, `codeg-cli extension install <source>` does the same, asking for consent in the terminal (or `--yes`); `update`, `list` and `uninstall` go with it. They run on the machine Codeg runs on, with [Command-line access](/reference/settings/system#command-line-access) on — see [the extensions reference](/reference/extensions/#the-command-line).

One backend holds **one copy of each extension id**. Installing an id you already have from another source is a **source replacement**: the dialog shows the current source and the new one, and the extension keeps its data and settings.

## What you agree to {#what-you-agree-to}

The preview lists everything the extension declares it will do, and that list is what you agree to:

- its **capabilities** — which parts of Codeg it may call, such as reading conversations or starting to-dos;
- its **hooks** and **events**;
- how it runs code: a process, iframe panels, MCP servers, agents, tools for agents;
- each **MCP server's** command, arguments, environment variable names and which agents get it;
- each **agent's** distribution — the npm or PyPI package and exact version, or the downloads and their SHA-256;
- each **tool's** id, description and input and output schemas, since that description is written for the model.

Four of them are called out under **Needs attention**: **Runs code**, **Can answer permissions**, **Can rewrite prompts** and **Adds agent tools**.

What you agreed to is pinned as a **consent fingerprint**, shown at the bottom of the preview. For an extension that runs code it covers the permissions *and* every byte of the package, so any change to its files — even its README — needs your consent again. A declarative extension's fingerprint covers only its permissions. An update whose fingerprint changed shows what was **added**, **changed** and **removed**, or says the permissions are the same and the code changed; until you agree, the version you have stays.

Codeg checks the package hash and consent fingerprint when it confirms the staged install, update or reinstall. Later starts use the local installation record and manifest, with no repeat hash of the installed files.

One thing the fingerprint can't pin: an agent distributed as `npx` or `uvx` names an exact version of its top-level package, but that package's own dependencies are resolved by npm or uv when the agent is installed. An author who needs every byte fixed ships the agent as `bundled` or `binary`.

::: warning Capabilities are a declaration, not a sandbox
Codeg only answers an extension's calls within the capabilities you granted, and only runs the hooks it declared — so you know what it does through Codeg. But an extension's processes run **as you**, on the backend's machine, with no isolation: they can read and write whatever you can, Codeg's data directory and its tokens included. What protects you from a malicious extension is choosing where it comes from — the official center's review and approval, or a source you trust — and turning it off. Install only sources you trust.
:::

## Official and self-installed {#official-and-self-installed}

The **Extensions** section groups what you have into **Official extension center**, **Self-installed** and **Local development**.

**The official extension center** is maintained by SRN. Installing an extension that runs code requires approval for that exact revision. Later update checks display listing removals, withdrawn revisions or approval, and advisories on the **Source** card, with a mark in the list. These notices are informational. The installed extension can still start offline, and you can **Disable** it from its detail page.

**Self-installed** covers npm, GitHub, folders, archive URLs and indexes. The detail shows the source and marks the extension **Not officially reviewed**. The install preview shows the requested grants for you to review.

## Updates {#updates}

Codeg offers updates for sources that support them, using the rules in the [source table](#install-an-extension). Select the extension and use **Check for updates** on its **Version** card. When a new release is available, **Update to …** prepares a preview and shows progress while the package stages. You confirm the update in that preview.

**Update** goes through the same preview: the new version's permissions, what changed, and your consent again when the fingerprint changed. Then Codeg stops the old version — its hooks, panels, tools and MCP servers go first, then its processes — switches to the new one and starts it. The extension's data, settings and secrets are kept. If something fails before the switch, the old version starts again.

Kept settings are checked against the new version's settings schema. If they don't fit and the new version can migrate them, its migration runs first; if they don't fit and can't be migrated, the extension waits as **Settings need fixing** until you correct them in its settings form. Secret settings are never migrated: they stay as you set them.

**Replace source…** installs the same extension from somewhere else — say from your fork on GitHub instead of npm — with a preview and consent like an update. The new source has to hold the same extension id, or nothing changes.

## Manage extensions {#manage-extensions}

Each row in **Extensions** shows the extension's name, ID, version and status. Select a row to open its details. The status strip shows what the process is doing and contains the **Enable** or **Disable** button and its action menu. A **Resident process** starts with the extension to handle hooks, events or persistent UI. A process that **Starts on demand** starts for work such as a command, panel request or tool call and stops after five idle minutes. A process that crashes is restarted up to three times before showing an error.

| Where | What you can do |
| --- | --- |
| Status strip | Enable or disable the extension. Use the available actions to restart it or fill in required settings. The menu offers reinstall, source replacement and uninstall. For a dev link, use **Manage → Unlink** |
| **About** | Read the package README |
| **Settings** | Configure fields the extension declares and **Answer permissions automatically**, when available |
| **Permissions & contributions** | Review the extension's granted capabilities and what it adds to Codeg |
| **Logs** | Filter the process's recent log lines or use **Follow** |
| **Version** card | See the installed version and [check for updates](#updates) |
| **Source** card | See the source, review status, data size and allowed sites. Data size includes files and values saved in Codeg's database |

**Settings.** Text, numbers, whole numbers, switches and choices, multi-line text, and **secrets**: a secret shows only *Set* or *Not set*, and its value is stored securely and never shown again. **Restore defaults** puts every field except the secrets back; a secret is cleared with its own **Clear**. **Answer permissions automatically**, on by default and provided by Codeg rather than the extension, decides whether the extension's answers to agents' permission requests take effect at all: off, its hook and its calls are ignored and requests come to you as usual.

**Keep pages open in the background.** New in **0.59.0**, for extensions with a full page. On, the extension's pages stay as you left them while you're on another page; they keep running and using memory. Off, a page closes as soon as you leave it and loads again when you come back. It's off unless the extension asks for it, and your choice wins. (0.55.0 to 0.58.x kept the last five pages instead.)

**Logs.** The latest 500 lines (256 KiB) are kept in memory. Every line also goes to Codeg's own [runtime log](/reference/settings/logs), under the target `codeg_lib::extensions::ext` with the extension's id in an `ext_id` field.

**Allowed sites.** An iframe panel can't open a link by itself: it asks Codeg, and Codeg asks you first, naming the extension and showing the whole address. For a web address the question has **Always allow opening** that site, for this extension only; after that, its links to the site open without asking. Email and phone links are asked about every time. The extension's detail page lists the sites you always allow under **Allowed sites**, each with a button to stop allowing it; the extension can't read or change the list through Codeg's extension API — though its process, like any extension's, runs as you, with your access to the files on the backend's machine (see [Security notes](/reference/extensions/#security-notes)).

**Turning off or uninstalling** takes effect before Codeg waits for anything: the extension's hooks stop, its panels, status bar items and sidebar row go, new sessions no longer get its tools or MCP servers, the MCP servers it started are stopped, and its agents' sessions disconnect. A session already running that calls one of its tools is told the extension is off. **Disable** keeps the extension installed with its data and settings. **Uninstall** deletes the installed files, saved settings, data directory, database storage and secrets. Codeg also attempts to remove the extension's saved timeline items from conversation history and logs a warning if that cleanup fails.

## Extension sources {#extension-sources}

**Install extension → Extension sources…** keeps what the self-installed sources need. It's stored on the backend and shared by every window connected to it.

- **Indexes.** Add an index URL and its extensions appear in **Discover**, in the source switch beside **Official**. It's listed under the name the index gives itself, or its short address until Codeg has read one, and the addresses Codeg shows leave out any account name, password or token in the URL. An `http` index works and is marked **Not encrypted**. Each index can be fetched again or removed.
- **npm.** The registry Codeg downloads extension packages from — `https://registry.npmjs.org` by default, or a mirror or private registry — and a token for a private one. The token is kept in Codeg's own key store, never in an extension's. A mirror may miss versions; switch back to the default if one can't be found.
- **GitHub.** Codeg uses the GitHub account you already added for that host under [Settings → Version Control](/reference/settings/version-control#github-accounts), GitHub Enterprise included. Without one it downloads anonymously, which GitHub rate-limits, and private repositories need an account. An account whose token can't be read is an error to fix, not a quiet fallback to anonymous access.

An index is a JSON file you can host anywhere:

```json
{
  "format": 1,
  "name": "ACME internal extensions",
  "extensions": [
    {
      "id": "acme.linear-board",
      "title": { "en": "Linear board" },
      "description": { "en": "Linear issues next to your agents." },
      "icon": "https://example.com/linear-board.png",
      "versions": [
        { "version": "1.2.0", "source": { "npm": "@acme/linear-board@1.2.0" } },
        { "version": "1.1.0", "source": { "github": "acme/linear-board#v1.1.0" } },
        { "version": "1.0.0", "source": { "archive": "https://example.com/linear-board-1.0.0.zip" } }
      ]
    }
  ]
}
```

Each version's `source` is exactly one of `npm`, `github` and `archive`; an `archive` source may add `sha256`, the SHA-256 of the downloaded file (64 hex digits). An invalid source makes the whole index unreadable. The package a source points to must have the entry's `id` and `version`, or the install is refused as a mistake in the index.

## Develop locally {#develop-locally}

**Install extension → Load a local folder (development)…**, or `codeg-cli extension dev <folder>` from a terminal, runs a folder as you work on it. The folder is a path on the machine Codeg's backend runs on, and it must hold `codeg-extension.json`.

- You agree once to **run the code in this folder**. Codeg then watches it: a change restarts the process and refreshes its panels without asking again. Only a change to what it asks for — its grants: capabilities, hooks, events, how it runs code, MCP servers, agents or tools — asks again, and until you confirm, it stays stopped. Tools it adds reach new sessions only.
- It runs as **`dev:<id>`**, with its own data and secrets, separate from an installed copy of the same id. While the folder is linked, the installed copy is paused (*Paused · a development link runs instead*); unlinking resumes it.
- A link isn't checked for updates, isn't kept across a restart of Codeg, and isn't backed up. Its row is under **Local development**, marked **dev**.

`codeg-cli extension dev` follows the log and unlinks the folder on Ctrl-C. Add `--no-follow` to keep the link after the command exits. Remove it with `codeg-cli extension unlink <id>` or **Manage → Unlink**. Run the CLI on the backend's machine with [Command-line access](/reference/settings/system#command-line-access) enabled. For a permanent installation, install the built package with its own consent preview, then remove the dev link. Development settings, storage and secrets belong to the link. [Start an extension](/reference/extensions/#start-an-extension)

## Data, secrets and backups {#data-secrets-and-backups}

Extensions live in an `extensions` folder in Codeg's [data directory](/getting-started/configuration#where-codeg-stores-its-data):

```text
extensions/installs/<id>/<tree hash>/    an installed version, never modified
extensions/data/<id>/                    the extension's own data directory
extensions/data/dev/<id>/                a development link's data directory
extensions/records.json                  what is installed, from where, and what you agreed to
```

- **Its data directory** is the extension's to use; its process is told where it is. It survives updates and is deleted on uninstall.
- **Stored values** (`storage/*`) live in Codeg's database. An extension instance can keep up to 10,000 keys and 5 MiB for keys and values combined, with up to 256 KiB per value.
- **Secrets** — the ones it keeps with `secrets/*`, and the secret fields of its settings — go to the OS keyring on the desktop (services `codeg-ext` and `codeg-ext-settings`). On a server, where there's no keyring, they go to `secrets.json` and `settings-secrets.json` in the extension's data directory, readable only by the account Codeg runs as.
- **Backups** include installed packages, installation records, settings and data. On desktop, secrets stay in the OS keyring. Servers include secret files in the archive, which encryption protects when you set a backup passphrase. Codeg starts restored extensions using their saved records and local packages. Development links are excluded. [Backups and encryption](/reference/privacy#backups)

## Known limitations {#known-limitations}

This is the first version of extensions. Things that don't work yet, or work differently than you might expect:

- **@-mentioning an extension's agent** in a prompt doesn't route the message to that agent, and a chat channel can't pick an extension's agent by name.
- **An extension's MCP servers need `codeg-cli`.** Codeg starts them through `codeg-cli`. Where it isn't there — a development build of Codeg without its sidecars, or a server install without `codeg-cli` beside `codeg-server` — the servers aren't added, and the session shows a note saying why. Codeg doesn't look for another `codeg-cli` on `PATH`.
- **An extension's `npx` agents never run install scripts.** An agent that needs native dependencies or a `postinstall` step has to ship as `bundled` or `binary`. Only three shebangs are understood for a JavaScript `bin`: `#!/usr/bin/env node …`, `#!/usr/bin/env -S [VAR=value …] node …` and `#!<absolute path>/node …`.
- **The same commit can hash differently** from the official center and from GitHub: SRN's import drops files such as `.DS_Store` and `.env*` and refuses symbolic links. That's expected; Codeg never compares the two.
- **With `CODEG_HARNESS=off`** ([Turn the catalog off](/guide/harness#turn-the-catalog-off)) only the official center is closed: installing from it, previewing it and checking official extensions for updates are refused. npm, GitHub, archive URLs, indexes, folders and development links work as usual — Discover stays for your indexes, and self-installed extensions are still checked for updates — and extensions already installed, official ones included, keep running.
- **Instructions a `session.open.before` hook adds** can be lost when Codex compacts its context, and Claude Code takes only those of the first launch of a session. A fork shares its parent's process, so environment variables don't apply to it.
- **Extension ids are `<publisher>.<name>` and the publisher can't contain a dot**, so a publisher whose SRN handle is a domain can't list an extension on the official center yet.
- **Permission answers use the Agent Client Protocol's words**: `allow_once`, `allow_always`, `reject_once`, `reject_always`, or `ask` to leave it to you. There is no `deny`.
- **Tools for agents** aren't offered to an agent that handles its own files and commands ([Let the agent handle files and commands](/guide/agents#let-the-agent-handle-its-own-files-and-commands)), since they would run outside its sandbox; such an agent's file writes and terminal commands don't pass `hostTool.before` either.
- **iframe panels** are a web page each, with any files it loads from the extension's `ui/` folder. In a browser behind a sign-in proxy, a panel that loads files needs the proxy to let `GET /api/extensions/frame/*` through — see [Deployment](/getting-started/deployment#access-it-securely). On **Windows**, in a desktop window attached to a **remote workspace**, they aren't shown — the panel asks you to open the workspace in a browser — and in a desktop window on this computer an iframe panel's code may be able to call Codeg directly rather than through the extension's granted capabilities. See [Security notes](/reference/extensions/#security-notes).
- **Status bar items all sit on the right**, whatever their `alignment` says.
- **Extension themes and terminal colours** are chosen per device and aren't synced; your own custom style still applies on top of an extension's theme. **Quick messages** from extensions appear in the composer's **+** menu, not on the Quick Messages settings screen.
- **A steer or a pulled feedback that an extension rewrote** keeps no original: unlike a prompt, its history has no *view original*.
- **`agents/list`** knows an agent's models only from conversations that used them, so an agent you haven't used lists none. There are no streaming message events.

## Next steps {#next-steps}

- [Extensions reference](/reference/extensions/) — start an extension, the SDK, the command line and the security notes.
- [Write your first extension](/reference/extensions/first-extension) — a small extension from an empty folder to a package.
- [SDK](/reference/extensions/sdk) — everything `@spacering-net/codeg-extension` offers an extension's code.
- [Manifest](/reference/extensions/manifest) — every field of `codeg-extension.json`.
- [Process protocol](/reference/extensions/protocol) — the handshake, hooks and events on the wire.
- [Host API](/reference/extensions/host-api) — every method an extension can call.
