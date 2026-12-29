---
title: Extensions reference
description: For extension authors — start an extension from a template, build and publish it, the SDK's entry points, the codeg-cli extension commands, the security model, and how versions are kept compatible.
---

# Extensions reference

This section is for writing an [extension](/guide/extensions). Two pages help you write one, four describe the contract between an extension and Codeg, and this one covers what's around them:

- [**Write your first extension**](/reference/extensions/first-extension) — one small extension from an empty folder to a package, step by step.
- [**SDK**](/reference/extensions/sdk) — `@spacering-net/codeg-extension`: the `codeg` object, the panel builders, the iframe bridge, the UI kit and the test host.
- [**Manifest**](/reference/extensions/manifest) — `codeg-extension.json`: every field, the package layout, the capabilities, the rules a package must pass and its size limits.
- [**Theme decor**](/reference/extensions/theme-decor) — what a theme can set beyond colours: a scene behind the workspace, a look for each kind of component, and the drawings they use.
- [**Process protocol**](/reference/extensions/protocol) — how Codeg and an extension's process talk: JSON-RPC 2.0 over stdio, the handshake, hooks and events, cancellation, timeouts and error codes.
- [**Host API**](/reference/extensions/host-api) — every method an extension can call on Codeg, generated from Codeg's method table.

::: warning Experimental
Extensions are new in **0.54.0**, experimental and on by default ([the switch](/guide/extensions#turn-extensions-on)). Within version 1 of the manifest and the host API, what's here only grows, but the feature as a whole may still change.
:::

## Start an extension {#start-an-extension}

`codeg-cli extension init` writes a project from `panel` (the default), `frame`, `hook`, `mcp` or `theme`. The generated `package.json` uses `@spacering-net/codeg-extension` from npm at `^1.7.0`. For a declarative panel, use `panel`. For a custom iframe, use `--template frame` to start with React 19 and the Codeg UI kit. [UI kit](/reference/extensions/sdk#codeg-extension-ui)

```sh
codeg-cli extension init my-board --template panel --id acme.my-board
cd my-board
npm install
npm run build
codeg-cli extension dev dist
```

The last line [loads the package for development](/guide/extensions#develop-locally) into the running Codeg and follows its log; rebuild and Codeg reloads it. `dev`, like every `codeg-cli extension` command that acts on a running Codeg, has to run on the machine Codeg runs on: it uses Codeg's local channel, not `--url` or `CODEG_URL`, and needs the **Extensions** switch and [Command-line access](/reference/settings/system#command-line-access) both on.

The `frame` build bundles `src/ui/main.tsx` and imported CSS into `dist/ui/main.html`. The SDK's prebuilt styles cover the kit's components. Use your own CSS for the panel's layout.

To build against an SDK you built yourself, set `CODEG_EXT_SDK_SPEC` when you run `init`. A value such as `file:/absolute/path/to/the.tgz` replaces the npm version range in `package.json`.

The project and the package are two different folders:

- **The project root** holds your sources: `codeg-extension.json`, `src/`, and any `panels/`, `media/` and `locales/`.
- **`dist/` is the package** — the folder Codeg installs, with `codeg-extension.json` at its root. `npm run build` copies the manifest, `README.md`, `panels/`, `media/` and `locales/` into it, bundles `src/index.ts` into `dist/dist/index.js` and each `src/mcp/<name>.ts` into `dist/mcp/<name>.js`. Every path in the manifest is a path inside the package, so `"main": "dist/index.js"` names `dist/dist/index.js` in the project.
- **Bundle everything.** Codeg never runs `npm install` or any install script for an extension: what's in the package is all that runs, which is also what the consent fingerprint covers. The template's build bundles every dependency into CommonJS for Node 20.
- **Keep `"type": "module"` out of the project's `package.json`.** The bundles are CommonJS, and Node decides how to load a `.js` file from the nearest `package.json` above it. The template's build writes `dist/package.json` without a `type`, so the package loads as CommonJS wherever it runs; in a layout without that file, a `"type": "module"` in the project's `package.json` would make Node load the bundle as an ES module when the package runs in place — as `codeg-cli extension dev dist` does — and it would fail.

`codeg-cli extension validate dist` checks the manifest, files, size limits, grants and consent fingerprint offline. It also warns about unknown host methods and a version mismatch if the package has a `package.json`. The template build requires the versions in `package.json` and `codeg-extension.json` to match, and `pack --npm` enforces the match in the tarball. `--official` applies Codeg's built-in limits for the official center. [Size limits](/reference/extensions/manifest#size-limits)

## Let an agent write it {#let-an-agent-write-it}

Codeg comes with a skill, **`codeg-extension-authoring`**, that teaches an agent everything on these pages: the project layout, the manifest, hooks, events, commands, panels, tools, MCP servers, settings and tests — and to check its work with `codeg-cli extension validate` and load it with `codeg-cli extension dev` before calling it done.

1. With **Extensions** on, open [Harness Engineering](/guide/harness) → **Skill Packs** → **UI**: the skill is the row **Extension Authoring**.
2. Switch it on for the agents you want, as with any skill in a pack. An agent gets it in conversations started afterwards.
3. In a conversation, type `/codeg-extension-authoring` followed by what the extension should do — `$codeg-extension-authoring` in Codex.

The agent runs `codeg-cli` in its own shell, so [Command-line access](/reference/settings/system#command-line-access) has to be on for `dev`. Loading a folder means agreeing to run its code: the skill tells the agent to show you the grants and ask before it links the folder with `--yes`, or to leave `dev` to you.

When you want to keep using the extension, the skill has the agent install the built package through its own consent preview, then remove the development link. Settings, storage and secrets created while testing belong to the development instance.

## Publish an extension {#publish-an-extension}

Every way to [install an extension](/guide/extensions#install-an-extension) is a way to publish one:

- **npm.** The build also writes `dist/package.json` — the project's `name` and `version`, and a `files` list covering everything in `dist/` — so publish the package, not the project:

  ```sh
  npm run build
  npm pack ./dist
  codeg-cli extension pack dist --npm my-board-0.1.0.tgz
  npm publish ./dist
  ```

  The second and third lines are an optional check that the tarball holds the files the manifest names, and any MCP server script its `args` name as a plain package path (such as `mcp/server.js`, not `./mcp/server.js`) that `dist/` has — pass `--npm` the file `npm pack` printed. Add `--access public` to publish a scoped name. The tarball's `package/` is then exactly the package, which is what Codeg installs; the project's own `package.json` stays `private`, so `npm publish` in the project root is refused.
- **GitHub.** Attach the zip `codeg-cli extension pack` writes as a release asset named `codeg-extension.zip` — an install that names neither a ref nor a subfolder takes it from the latest release — or commit the built package and install it with its subfolder, as in `github:acme/my-board/dist#v1.0.0`.
- **An archive or an index.** `codeg-cli extension pack dist` writes `<id>-<version>.zip` and prints the package's tree hash (`contentSha256`). Host the zip anywhere, and list it in an [index](/guide/extensions#extension-sources) if you like. The `sha256` an archive URL (`#sha256=…`) or an index entry can carry is the SHA-256 of the downloaded file itself, 64 hex digits — what `shasum -a 256` prints — not the tree hash.
- **The official extension center.** SRN's maintainers list extensions; an extension that runs code needs a maintainer's approval for each revision before users can install it.

## The SDK {#the-sdk}

`@spacering-net/codeg-extension` is the SDK, with these entry points:

| Import | Runs in | What |
| --- | --- | --- |
| `@spacering-net/codeg-extension` | the extension's process (Node 20 or later) | `defineExtension`, the `codeg` object — the host API by namespace, `hooks`, `events`, `commands`, `panels`, `tools`, `statusBar`, `nav`, `settings`, `log` — errors and the generated wire types |
| `@spacering-net/codeg-extension/frame` | an iframe panel | the bridge to Codeg: the handshake, `request(name, input)`, the host methods a panel may call, the window methods (open a link, a conversation, task or folder, or another of its panels; set the page's header actions), the clicks on those actions, context updates, the theme, resizing |
| `@spacering-net/codeg-extension/ui`, `/ui/markdown` and the CSS `/ui/styles.css`, `/ui/theme.css` | an iframe panel (React 19) | the UI kit: Codeg's own components and `Markdown`, with Codeg's theme and fonts |
| `@spacering-net/codeg-extension/spec` | anywhere | json-render panel spec types and builders, and the panel actions `codeg.request`, `codeg.openConversation`, `codeg.openFolder`, `codeg.openTask`, `codeg.draftMessage`, `codeg.openUrl`, `codeg.copy`, `codeg.launchPanel` |
| `@spacering-net/codeg-extension/testing` | tests | `createTestHost()`: a fake Codeg that runs your hooks, events, commands, panel requests and tools, fakes host methods and records calls |

The entry module's default export is what `defineExtension(…)` returns. With this manifest:

```json
{
  "format": 1,
  "id": "acme.command-guard",
  "version": "0.1.0",
  "codeg": ">=0.54.0",
  "api": 1,
  "title": { "en": "Command guard" },
  "runtime": { "node": ">=20", "main": "dist/index.js" },
  "capabilities": ["hooks:permission", "events:turn"],
  "contributes": {
    "hooks": [{ "event": "permission.request", "onError": "pass" }],
    "events": ["turn.completed"]
  }
}
```

the process can be:

```ts
import { defineExtension } from "@spacering-net/codeg-extension"

export default defineExtension({
  activate(codeg) {
    codeg.hooks.on("permission.request", (input) => {
      const command = JSON.stringify(input.toolCall.rawInput ?? "")
      if (/\brm\s+-rf\s+\//.test(command)) {
        return { decision: "reject_once", reason: "rm -rf / is blocked" }
      }
    })

    codeg.events.on("turn.completed", (event) => {
      codeg.log.info(`${event.agent} finished a turn (${event.stopReason})`)
    })
  },
})
```

- **Register every handler in `activate`.** When it returns, the SDK tells Codeg what the process handles, and Codeg only sends a process what its manifest declares *and* it registered.
- **Don't `await` a host call in `activate`.** `activate` runs during the handshake, and Codeg serves host calls only once the handshake is complete: a call made in `activate` is sent then. Awaiting one stalls the handshake — which has 10 seconds in all — and after 5 seconds such calls fail with `invalid_state`. Start the work and let it finish later. `codeg.statusBar.set` and `codeg.nav.setBadge` called in `activate` go out with the handshake and show at once.
- **Return from a hook before calling a method that's refused during hooks** — one the host API marks `allowedInHook: false`, such as `conversations/sendPrompt`, `tasks/start` or `tasks/addNote`. See [Calls during hooks](/reference/extensions/protocol#calls-during-hooks).
- **`deactivate`**, if you define it, runs when Codeg stops the process, with 2 seconds before the process is ended. **`migrateSettings`** answers a [settings migration](/reference/extensions/manifest#settings-versions-and-migration).
- Every host **request** method takes its params and an optional `{ signal, timeoutMs }`; aborting the signal makes the call reject with the signal's reason, and sends `$/cancelRequest` if the request had already gone out. A call Codeg answers with an error rejects with a `CodegError` whose `code` is one of the [error codes](/reference/extensions/protocol#error-codes). Notifications — `codeg.log`, `codeg.panels.post`, `codeg.statusBar.set`, `codeg.nav.setBadge` — return nothing.

An extension doesn't have to use the SDK or Node: the [protocol](/reference/extensions/protocol) is plain JSON-RPC, and a `runtime.binary` extension ships a native executable per platform.

## The command line {#the-command-line}

`codeg-cli extension` has the tools for writing extensions and for managing them where there's no window. `init`, `validate` and `pack` work offline. The others act on a running Codeg, so they run on the machine Codeg runs on: they reach it over its local channel — not with [`--url` or `CODEG_URL`](/guide/command-line#choose-which-codeg-to-use) — and need the **Extensions** switch and [Command-line access](/reference/settings/system#command-line-access) on.

| Command | What it does |
| --- | --- |
| `init [DIR] [--template panel\|frame\|hook\|mcp\|theme] [--id ID] [--force]` | Start a project from a template. Use `--force` to write into a folder that already has files |
| `validate DIR [--official]` | Check a package offline: manifest, files, size limits, grants and fingerprint, the host methods it calls |
| `pack DIR [--out FILE]` | Write the zip to upload or host (`<id>-<version>.zip` by default), and print its tree hash |
| `pack DIR --npm TARBALL` | Check that the npm tarball version matches the manifest and that it contains the referenced files and MCP scripts |
| `dev DIR [--yes] [--no-follow]` | Link a folder as `dev:<id>` and follow its log until Ctrl-C. With `--no-follow`, the command exits and keeps the link |
| `unlink ID` | Remove a development link by its ID or `dev:<id>` and allow the paused installed copy, if any, to resume |
| `logs ID [--follow]` | Show an extension's log (`dev:<id>` for a link) |
| `emit DIR\|ID EVENT [--data JSON]` | Deliver an event to an extension as if it had happened |
| `request DIR\|ID PANEL NAME [--input JSON]` | Call one of a panel's request handlers |
| `install SOURCE [--yes]` | Install from npm, GitHub, an archive URL or a folder on the backend's machine |
| `update ID [--yes]` | Update an installed extension from its source |
| `list` | The installed extensions and development links |
| `uninstall ID [--yes]` | Remove an extension with its data and secrets |

Every command takes `--json`. `--yes` can be written `-y`, `--follow` `-f` and `--out` `-o`. `--data` and `--input` take JSON, or `@FILE` to read it from a file.

## Security notes {#security-notes}

- **Capabilities are a declaration, not an isolation boundary.** Codeg's gateway answers an extension's calls only within the capabilities the user granted, and runs only the hooks and events it declared, so what an extension does *through Codeg* is predictable. But the extension's process runs as the user, on the backend's machine: it can read Codeg's data directory and its token files directly, run programs, and reach the network. Protection against a malicious extension comes from distribution — the official center's review and approval of packages at installation; for self-installed sources, the user's choice of a source they trust — and from turning an extension off.
- **The process environment.** An extension's process inherits only `PATH`, `HOME`, `USERPROFILE`, `LANG`, `LC_ALL`, `TMPDIR`, `TEMP`, `TMP`, `SYSTEMROOT` and the proxy variables, plus `CODEG_EXTENSION_ID` and `CODEG_EXTENSION_DATA_DIR`. None of Codeg's tokens are passed on — which keeps them out of child processes and logs, not out of reach.
- **Package checks.** Install confirmation checks the staged tree and its consent fingerprint. For a code extension, the fingerprint covers every byte, so a changed package requires consent again at install or update. Startup uses the saved installation and its manifest. For a development link, the user agrees to run code from the linked folder, and changes to requested grants require renewed consent. [Develop locally](/guide/extensions#develop-locally)
- **Secrets.** Keep credentials with `secrets/*` or in `secret` settings, which go to the OS keyring (or owner-only files on a server). `storage/*` values sit unencrypted in Codeg's database. A `${setting:<key>}` in an MCP server's `env` hands the value — secrets included — to that server's process.
- **Permission answers.** An extension's *allow* is refused when any extension in the hook chain failed, timed out or answered something invalid, and when the request's input was cut short; a *reject* still goes through. The user can turn **Answer permissions automatically** off per extension.
- **iframe panels.** Codeg never navigates to an extension's HTML: it fetches the panel document and sets it as the `srcdoc` of an iframe with `sandbox="allow-scripts allow-forms"` — no same origin, no top navigation, no popups — `allow="clipboard-write"`, so it can copy during a click, and a Content Security Policy it injects. Through the bridge the panel can call only `request(name, input)` and the host methods marked for iframes in the [host API](/reference/extensions/host-api#all-methods), all through the gateway, plus four [window methods](/reference/extensions/sdk#window-methods) the window answers itself: opening a link — only once the user agrees, or for a site they always allow for this extension — showing a conversation, task, folder or another of the extension's own panels, and setting the badge and state of its page's header actions. File-viewer and timeline-item frames also have methods for their own mount point. [Mount point methods](/reference/extensions/sdk#mount-point-methods)

  Files a panel loads besides its document come from URLs that carry a short-lived capability bound to that one open panel: it reads only the files under that revision's `ui/`, ends when the panel closes or the extension is turned off, updated or reloaded, and every response is a sandboxed document that runs nothing when opened directly. A panel can't navigate, not even to one of those files.
- **iframe panels on Windows.** The WebView Codeg's desktop app uses on Windows injects the desktop app's IPC into child frames too, so an iframe panel in the **Windows desktop app** may be able to call Codeg's commands directly, around the gateway — whether or not the extension also has a process. For a workspace on this computer that's accepted: an iframe panel is code the user agreed to run (it makes the extension a code extension), on the user's own machine and as the user, where capabilities were never an isolation boundary. A **remote workspace** is different — its extensions come from the server, but the panel is drawn by the desktop client, whose IPC could reach the tokens it keeps for other remote workspaces — so until that's verified to be blocked, the Windows desktop app doesn't show iframe panels of a remote workspace and asks to open the workspace in a browser instead. Declarative panels, browsers, and the macOS and Linux desktop apps aren't affected.

## Versions and compatibility {#versions-and-compatibility}

- **The manifest** declares `format: 1` and `api: 1`, and in `codeg` the Codeg versions it works with. Anything a Codeg doesn't know — a newer format or API version, a contribution kind, capability, hook, event or platform — makes it refuse the install and ask for a newer Codeg.
- **The host API** is version **1.7**, served by Codeg **0.61.0** and later (1.6 by 0.59.0 and 0.60.0, 1.5 by 0.57.0 to 0.58.x, 1.4 by 0.54.0 to 0.56.x). Within major version 1, methods and fields are only added; a method's `since` is the minor version that added it. Ignore fields you don't know, treat enum values you don't know as "other", and use `codeg.has(method)` — in an iframe panel, the frame client's `has(method)` — before relying on a method newer than 1.0.
- **What 1.2 added**: the iframe panels' [window methods](/reference/extensions/sdk#window-methods) `ui/openUrl`, `ui/open` and `ui/launchPanel`, the launch value (`FrameContext.launch`) and the declarative `codeg.launchPanel` action, Codeg's zoom and the interface font's file in the panel theme (`FrameTheme.zoom`, `FrameTheme.font`), and for board tasks [`tasks/create`](/reference/extensions/host-api#tasks-create)'s `source`, `branchHint` and `deliverable`, the new `Task` fields and the `source` and `createdBy` of [`task.changed`](/reference/extensions/protocol#events). An extension that needs them states the Codeg version that has them in its manifest's `codeg` (`>=0.54.0`), or checks first: `has` for a window method, and the API version — `codeg.api`, or the frame client's `api` — for the fields, since an older Codeg ignores fields it doesn't know in `tasks/create` (a `deliverable: "report"` task would be an ordinary one there), and its `Task` lacks the new fields.
- **What 1.3 added**: a page's [header actions](/reference/extensions/manifest#contributes-panels) (`contributes.panels[].actions`), with the frame notification `frame/action` and the window method [`ui/setPageAction`](/reference/extensions/sdk#page-actions), and for declarative panels the window's folder and conversation in their state at [`/codeg/context`](/reference/extensions/sdk#following-the-window), so a panel can follow them. With it, a conversation in chat mode has no folder in a panel's context: panel requests leave `folderId` out, `/codeg/context` has it `null`, and an iframe panel's `workspace` is absent. 1.2 and 1.3 came in the same release, so `>=0.54.0` in the manifest's `codeg` covers both.
- **What 1.4 added**: the [rule for calls during hooks](/reference/extensions/protocol#calls-during-hooks) applies per call — a process that says `hookScopedCalls` in its `initialize` answer tags the calls its hook handlers make with the hook's request (`hookRun`), and only those are checked — and [`git/status`](/reference/extensions/host-api#git-status)'s `truncated`, set when a work tree has more than the 10,000 entries the result lists. No new methods; it came in the same release as 1.2 and 1.3.
- **What 1.5 added** (Codeg 0.57.0): a status bar item's [`popover`](/reference/extensions/manifest#contributes-statusbar) (`contributes.statusBar[].popover`), one of the extension's panels that a click opens in a popover above the item, and [`ui/statusBar`](/reference/extensions/host-api#ui-statusbar)'s `compactText`, the shorter text a narrow status bar shows. No new methods. An older Codeg refuses a manifest with a `popover`, so an extension that declares one sets `>=0.57.0` in its manifest's `codeg`; it ignores `compactText`.
- **What 1.6 added** (Codeg 0.59.0): the manifest's [`keepPagesAlive`](/reference/extensions/manifest#keep-pages-alive), which keeps the extension's pages mounted while the user is on another page. No new methods. An older Codeg refuses a manifest with it, so set `>=0.59.0` in the manifest's `codeg`.
- **What 1.7 added** (Codeg 0.61.0): a theme's [`decor`](/reference/extensions/theme-decor) (`contributes.themes[].decor`) with its drawings, which dresses the interface beyond its colours; the same looks in the theme an iframe panel gets ([`FrameTheme.decor`](/reference/extensions/sdk#theme)), with `data-decor-part` for what a panel draws itself; and `failure` in the event [`turn.completed`](/reference/extensions/protocol#events). No new methods. An older Codeg refuses a manifest with a `decor`, so set `>=0.61.0` in the manifest's `codeg`; it sends neither `FrameTheme.decor` nor `failure`.
- **The SDK's** major version follows the API's major version. SDK **1.7.0** added the API 1.7 types (`ThemeDecor`, `failure`), the schema of a theme's drawings, and applies a theme's looks in panels that use the UI kit; rebuild such a panel with it, there's nothing to change in it. SDK **1.6.0** added the API 1.6 type (`keepPagesAlive`). SDK **1.5.0** added the API 1.5 types (`popover`, `compactText`). SDK **1.4.2** types calls from file-viewer and timeline-item iframes through the frame client's `call()`. SDK **1.4.0** added the API 1.4 types and tags requests made by hook handlers. SDK 1.3.0 added `onAction`, and 1.2.0 introduced the [UI kit](/reference/extensions/sdk#codeg-extension-ui).
