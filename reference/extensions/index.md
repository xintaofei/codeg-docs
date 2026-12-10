---
title: Extensions reference
description: For extension authors — start an extension from a template, build and publish it, the SDK's entry points, the codeg-cli extension commands, the security model, and how versions are kept compatible.
---

# Extensions reference

This section is for writing an [extension](/guide/extensions). Two pages help you write one, three describe the contract between an extension and Codeg, and this one covers what's around them:

- [**Write your first extension**](/reference/extensions/first-extension) — one small extension from an empty folder to a package, step by step.
- [**SDK**](/reference/extensions/sdk) — `@spacering-net/codeg-extension`: the `codeg` object, the panel builders, the iframe bridge, the UI kit and the test host.
- [**Manifest**](/reference/extensions/manifest) — `codeg-extension.json`: every field, the package layout, the capabilities, the rules a package must pass and its size limits.
- [**Process protocol**](/reference/extensions/protocol) — how Codeg and an extension's process talk: JSON-RPC 2.0 over stdio, the handshake, hooks and events, cancellation, timeouts and error codes.
- [**Host API**](/reference/extensions/host-api) — every method an extension can call on Codeg, generated from Codeg's method table.

::: warning Experimental
Extensions are new in **0.54.0**, experimental and on by default ([the switch](/guide/extensions#turn-extensions-on)). Within version 1 of the manifest and the host API, what's here only grows, but the feature as a whole may still change.
:::

## Start an extension {#start-an-extension}

`codeg-cli extension init` writes a project from a template — `panel` (the default), `hook`, `mcp` or `theme` — whose `package.json` takes the SDK, `@spacering-net/codeg-extension`, from npm:

```sh
codeg-cli extension init my-board --template panel --id acme.my-board
cd my-board
npm install
npm run build
codeg-cli extension dev dist
```

The last line [loads the package for development](/guide/extensions#develop-locally) into the running Codeg and follows its log; rebuild and Codeg reloads it. `dev`, like every `codeg-cli extension` command that acts on a running Codeg, has to run on the machine Codeg runs on: it uses Codeg's local channel, not `--url` or `CODEG_URL`, and needs the **Extensions** switch and [Command-line access](/reference/settings/system#command-line-access) both on.

To build against an SDK you built yourself, set `CODEG_EXT_SDK_SPEC` when you run `init` — for example to `file:/absolute/path/to/the.tgz` that `npm pack` wrote in the SDK's repository — and it takes the place of the npm version range in `package.json`.

The project and the package are two different folders:

- **The project root** holds your sources: `codeg-extension.json`, `src/`, and any `panels/`, `media/` and `locales/`.
- **`dist/` is the package** — the folder Codeg installs, with `codeg-extension.json` at its root. `npm run build` copies the manifest, `README.md`, `panels/`, `media/` and `locales/` into it, bundles `src/index.ts` into `dist/dist/index.js` and each `src/mcp/<name>.ts` into `dist/mcp/<name>.js`. Every path in the manifest is a path inside the package, so `"main": "dist/index.js"` names `dist/dist/index.js` in the project.
- **Bundle everything.** Codeg never runs `npm install` or any install script for an extension: what's in the package is all that runs, which is also what the consent fingerprint covers. The template's build bundles every dependency into CommonJS for Node 20.
- **Keep `"type": "module"` out of the project's `package.json`.** The bundles are CommonJS, and Node decides how to load a `.js` file from the nearest `package.json` above it. The template's build writes `dist/package.json` without a `type`, so the package loads as CommonJS wherever it runs; in a layout without that file, a `"type": "module"` in the project's `package.json` would make Node load the bundle as an ES module when the package runs in place — as `codeg-cli extension dev dist` does — and it would fail.

`codeg-cli extension validate dist` checks the package offline: the manifest and its rules, the files it names, the size limits, the grant set and consent fingerprint, and — as a hint that doesn't fail the check — host API methods the code calls that Codeg doesn't have. `--official` also applies size limits like the official center's — Codeg's built-in defaults, which can differ from what SRN currently enforces (see [Size limits](/reference/extensions/manifest#size-limits)).

## Let an agent write it {#let-an-agent-write-it}

Codeg comes with a skill, **`codeg-extension-authoring`**, that teaches an agent everything on these pages: the project layout, the manifest, hooks, events, commands, panels, tools, MCP servers, settings and tests — and to check its work with `codeg-cli extension validate` and load it with `codeg-cli extension dev` before calling it done.

1. With **Extensions** on, open [Harness Engineering](/guide/harness) → **Skill Packs** → **UI**: the skill is the row **Extension Authoring**.
2. Switch it on for the agents you want, as with any skill in a pack. An agent gets it in conversations started afterwards.
3. In a conversation, type `/codeg-extension-authoring` followed by what the extension should do — `$codeg-extension-authoring` in Codex.

The agent runs `codeg-cli` in its own shell, so [Command-line access](/reference/settings/system#command-line-access) has to be on for `dev`. Loading a folder means agreeing to run its code: the skill tells the agent to show you the grants and ask before it links the folder with `--yes`, or to leave `dev` to you.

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
  "codeg": ">=0.52.0",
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
| `init [DIR] [--template panel\|hook\|mcp\|theme] [--id ID] [--force]` | Start a project from a template; `--force` writes into a folder that isn't empty, keeping existing files |
| `validate DIR [--official]` | Check a package offline: manifest, files, size limits, grants and fingerprint, the host methods it calls |
| `pack DIR [--out FILE]` | Write the zip to upload or host (`<id>-<version>.zip` by default), and print its tree hash |
| `pack DIR --npm TARBALL` | Check that an `npm pack` tarball holds the files the manifest names, and any MCP server script its `args` name as a plain package path that `DIR` has |
| `dev DIR [--yes] [--no-follow]` | Load a folder into the running Codeg as `dev:<id>` and follow its log; Ctrl-C unlinks it. With `--no-follow` it links and exits; the link stays until you unlink it in Codeg, link a folder with the same id again, or Codeg restarts |
| `logs ID [--follow]` | Show an extension's log (`dev:<id>` for a link) |
| `emit DIR\|ID EVENT [--data JSON]` | Deliver an event to an extension as if it had happened |
| `request DIR\|ID PANEL NAME [--input JSON]` | Call one of a panel's request handlers |
| `install SOURCE [--yes]` | Install from npm, GitHub, an archive URL or a folder on the backend's machine |
| `update ID [--yes]` | Update an installed extension from its source |
| `list` | The installed extensions and development links |
| `uninstall ID [--yes]` | Remove an extension with its data and secrets |

Every command takes `--json`. `--yes` can be written `-y`, `--follow` `-f` and `--out` `-o`. `--data` and `--input` take JSON, or `@FILE` to read it from a file.

## Security notes {#security-notes}

- **Capabilities are a declaration, not an isolation boundary.** Codeg's gateway answers an extension's calls only within the capabilities the user granted, and runs only the hooks and events it declared, so what an extension does *through Codeg* is predictable. But the extension's process runs as the user, on the backend's machine: it can read Codeg's data directory and its token files directly, run programs, and reach the network. Protection against a malicious extension comes from distribution — the official center's review, maintainer approval and revocation; for self-installed sources, the user's choice of a source they trust — and from turning an extension off.
- **The process environment.** An extension's process inherits only `PATH`, `HOME`, `USERPROFILE`, `LANG`, `LC_ALL`, `TMPDIR`, `TEMP`, `TMP`, `SYSTEMROOT` and the proxy variables, plus `CODEG_EXTENSION_ID` and `CODEG_EXTENSION_DATA_DIR`. None of Codeg's tokens are passed on — which keeps them out of child processes and logs, not out of reach.
- **What was consented to is what runs.** An installed package's tree hash is checked before it runs; for a code extension the consent fingerprint covers every byte, and a change needs the user's consent again. A [development link](/guide/extensions#develop-locally) is different: the user agrees to run that folder, so code changes reload without asking, and only a change to its grants — capabilities, hooks, events, execution surfaces, MCP servers, agents, tools — asks again.
- **Secrets.** Keep credentials with `secrets/*` or in `secret` settings, which go to the OS keyring (or owner-only files on a server). `storage/*` values sit unencrypted in Codeg's database. A `${setting:<key>}` in an MCP server's `env` hands the value — secrets included — to that server's process.
- **Permission answers.** An extension's *allow* is refused when any extension in the hook chain failed, timed out or answered something invalid, and when the request's input was cut short; a *reject* still goes through. The user can turn **Answer permissions automatically** off per extension.
- **iframe panels.** Codeg never navigates to an extension's HTML: it fetches the panel document and sets it as the `srcdoc` of an iframe with `sandbox="allow-scripts allow-forms"` — no same origin, no top navigation, no popups — `allow="clipboard-write"`, so it can copy during a click, and a Content Security Policy it injects. Through the bridge the panel can call only `request(name, input)` and the host methods marked for iframes in the [host API](/reference/extensions/host-api#all-methods), all through the gateway, plus four [window methods](/reference/extensions/sdk#window-methods) the window answers itself: opening a link — only once the user agrees, or for a site they always allow for this extension — showing a conversation, task, folder or another of the extension's own panels, and setting the badge and state of its page's header actions. Files a panel loads besides its document come from URLs that carry a short-lived capability bound to that one open panel: it reads only the files under that revision's `ui/`, ends when the panel closes or the extension is turned off, updated or reloaded, and every response is a sandboxed document that runs nothing when opened directly. A panel can't navigate, not even to one of those files.
- **iframe panels on Windows.** The WebView Codeg's desktop app uses on Windows injects the desktop app's IPC into child frames too, so an iframe panel in the **Windows desktop app** may be able to call Codeg's commands directly, around the gateway — whether or not the extension also has a process. For a workspace on this computer that's accepted: an iframe panel is code the user agreed to run (it makes the extension a code extension), on the user's own machine and as the user, where capabilities were never an isolation boundary. A **remote workspace** is different — its extensions come from the server, but the panel is drawn by the desktop client, whose IPC could reach the tokens it keeps for other remote workspaces — so until that's verified to be blocked, the Windows desktop app doesn't show iframe panels of a remote workspace and asks to open the workspace in a browser instead. Declarative panels, browsers, and the macOS and Linux desktop apps aren't affected.

## Versions and compatibility {#versions-and-compatibility}

- **The manifest** declares `format: 1` and `api: 1`, and in `codeg` the Codeg versions it works with. Anything a Codeg doesn't know — a newer format or API version, a contribution kind, capability, hook, event or platform — makes it refuse the install and ask for a newer Codeg.
- **The host API** is version **1.4**, served by Codeg **0.54.0** and later. Within major version 1, methods and fields are only added; a method's `since` is the minor version that added it. Ignore fields you don't know, treat enum values you don't know as "other", and use `codeg.has(method)` — in an iframe panel, the frame client's `has(method)` — before relying on a method newer than 1.0.
- **What 1.2 added**: the iframe panels' [window methods](/reference/extensions/sdk#window-methods) `ui/openUrl`, `ui/open` and `ui/launchPanel`, the launch value (`FrameContext.launch`) and the declarative `codeg.launchPanel` action, Codeg's zoom and the interface font's file in the panel theme (`FrameTheme.zoom`, `FrameTheme.font`), and for board tasks [`tasks/create`](/reference/extensions/host-api#tasks-create)'s `source`, `branchHint` and `deliverable`, the new `Task` fields and the `source` and `createdBy` of [`task.changed`](/reference/extensions/protocol#events). An extension that needs them states the Codeg version that has them in its manifest's `codeg` (`>=0.54.0`), or checks first: `has` for a window method, and the API version — `codeg.api`, or the frame client's `api` — for the fields, since an older Codeg ignores fields it doesn't know in `tasks/create` (a `deliverable: "report"` task would be an ordinary one there), and its `Task` lacks the new fields.
- **What 1.3 added**: a page's [header actions](/reference/extensions/manifest#contributes-panels) (`contributes.panels[].actions`), with the frame notification `frame/action` and the window method [`ui/setPageAction`](/reference/extensions/sdk#page-actions), and for declarative panels the window's folder and conversation in their state at [`/codeg/context`](/reference/extensions/sdk#following-the-window), so a panel can follow them. With it, a conversation in chat mode has no folder in a panel's context: panel requests leave `folderId` out, `/codeg/context` has it `null`, and an iframe panel's `workspace` is absent. 1.2 and 1.3 came in the same release, so `>=0.54.0` in the manifest's `codeg` covers both.
- **What 1.4 added**: the [rule for calls during hooks](/reference/extensions/protocol#calls-during-hooks) applies per call — a process that says `hookScopedCalls` in its `initialize` answer tags the calls its hook handlers make with the hook's request (`hookRun`), and only those are checked — and [`git/status`](/reference/extensions/host-api#git-status)'s `truncated`, set when a work tree has more than the 10,000 entries the result lists. No new methods; it came in the same release as 1.2 and 1.3.
- **The SDK's** major version follows the API's major version; SDK **1.4.0** brings the types for API 1.4 and tags its hook handlers' calls, SDK 1.3.0 brought the frame client's `onAction`, and SDK 1.2.0 the [UI kit](/reference/extensions/sdk#codeg-extension-ui).
