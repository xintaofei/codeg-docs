---
title: SDK
description: The @spacering-net/codeg-extension SDK for extension authors — defineExtension, the codeg object and every registration helper, host calls and errors, the panel spec builders, the iframe bridge and the test host.
---

# SDK

`@spacering-net/codeg-extension` is the SDK for writing an extension's code in TypeScript or JavaScript. It speaks the [process protocol](/reference/extensions/protocol) for you, gives you the [host API](/reference/extensions/host-api) as typed methods, and comes with builders for panels, the bridge for iframe panels and a fake Codeg for tests. This page lists what each of its four entry points offers; [Write your first extension](/reference/extensions/first-extension) uses most of it in one small extension.

Every wire type — the manifest, the hooks' inputs and outputs, the events' payloads, every host method's params and result — is exported from `@spacering-net/codeg-extension` under the name it has in Codeg's source (`PromptBeforeInput`, `SessionOpenOutput`, `TurnCompletedEvent`, `CreateConversationParams`, …), generated from Codeg's schemas. When a field isn't described here, the types are the reference.

## `defineExtension` {#defineextension}

The entry module — `runtime.main` in the manifest, usually `dist/index.js` built from `src/index.ts` — default-exports what `defineExtension` returns:

```ts
import { defineExtension } from "@spacering-net/codeg-extension"

export default defineExtension({
  activate(codeg) {
    // register handlers here
  },
  deactivate() {
    // optional
  },
})
```

| Member | Required | What it does |
| --- | --- | --- |
| `activate(codeg)` | yes | Called once per process, during the handshake. Register every handler here, also asynchronously before the promise it returns settles. Must finish within the 10-second handshake. Not called in migration mode. |
| `deactivate()` | no | Called when Codeg stops the process (`shutdown`), with 2 seconds to clean up before the process group is ended. |
| `migrateSettings(params, context)` | no | Answers `settings/migrate`; needed when the manifest says `settings.migrate: true`. Gets `{ fromVersion, value, setSecretKeys? }` and returns the new values. `context.codeg` offers only `log` and `settings.get`. |

- **Auto-start.** When Codeg starts the process it sets `CODEG_EXTENSION_ID`; `defineExtension` then runs the JSON-RPC client on stdin and stdout by itself. Anywhere else — a test, a bundler — it only returns the extension. `extension.run({ transport? })` runs it over another line transport.
- **stdout is the protocol's.** Don't write to it (`console.log`); use [`codeg.log`](#logging). Lines on stderr go to the extension's log.
- **What is registered when `activate` returns is what Codeg sends.** The SDK reports the registered hooks, events, commands, panels and tools in its `initialize` answer; Codeg sends a process only what its manifest declares and it registered.
- **Don't await a host call in `activate`.** Calls made during `activate` are sent once the handshake completes, so awaiting one stalls the handshake; after 5 seconds such calls fail with `invalid_state`. Start the work and let it finish later. `codeg.statusBar.set` and `codeg.nav.setBadge` called in `activate` are sent with the handshake as initial values; `codeg.log` lines and `codeg.panels.post` are sent once it completes.
- `initializeParams()` returns the `initialize` params the process received (`undefined` before the handshake). `EXTENSION_ID_ENV` and `EXTENSION_DATA_DIR_ENV` name the two environment variables Codeg sets.

## The `codeg` object {#the-codeg-object}

`activate` receives the `codeg` object: what Codeg told the process, the host API by namespace, and the registration helpers.

| Member | What it is |
| --- | --- |
| `codeg.extension` | `id`, `instance` (`<id>`, or `dev:<id>` for a [development link](/guide/extensions#develop-locally)), `activation`, `name`, `version`, `dataDir` |
| `codeg.api` | The host API version Codeg speaks, `{ major, minor }` |
| `codeg.codegVersion` | Codeg's version |
| `codeg.locale` | Codeg's interface language, such as `zh-CN`: the one the process started in, then each change |
| `codeg.onDidChangeLocale(listener)` | Called with the new language when the user changes Codeg's (from SDK 1.1.0). Say again what the process already wrote, such as status bar text |
| `codeg.platform` | The backend's platform key, such as `linux-x86_64` |
| `codeg.mode` | `normal`, or `migrate` |
| `codeg.grantedCapabilities` | The capabilities the user granted |
| `codeg.<namespace>.<method>(params, options?)` | A host API request, such as `codeg.conversations.sendPrompt({ id, text })` — see [Host calls](#host-calls) |
| `codeg.has(method)` | Whether Codeg offers the method (`"tasks/addNote"`): it's in Codeg's method table and the API's minor version is at least the method's `since`. Doesn't check capabilities. |
| `codeg.call(method, params, options?)` | Calls a host request by name |
| `codeg.notify` | The `notify/*` methods (`codeg.notify.toast({ message })`); also callable as `codeg.notify(method, params)` to send any host notification by name |

The registration helpers each return a `Disposable` whose `dispose()` removes the handler:

| Helper | Handler | Notes |
| --- | --- | --- |
| `codeg.hooks.on(event, handler)` | `(input, { event, signal }) => output` | One handler per hook; registering again replaces it. Return nothing, `null` or `{}` to change nothing; a throw is a failure the hook's `onError` decides. An unknown hook name throws. |
| `codeg.events.on(event, handler)` | `(payload, event) => void` | Several handlers per event are allowed. An unknown event name throws. |
| `codeg.commands.register(id, handler)` | `(args, { command, signal }) => result` | The result goes back to whoever ran the command; the command palette ignores it. |
| `codeg.panels.handle(panel, name, handler)` | `(input, { panel, name, where, signal }) => result` | One named request of a panel: a declarative panel's `codeg.request` action or an iframe's `request(name, input)`. `where` holds the window's `folderId` and `conversationId`. |
| `codeg.panels.handle(panel, handlers)` | `{ [name]: handler }` | Several requests of a panel at once. |
| `codeg.tools.handle(id, handler)` | `(input, { tool, conversationId, signal }) => result` | A model tool. The input already matches the tool's `input` schema. A string goes to the agent as text; an object as its JSON text plus structured content. |
| `codeg.contrib.handle(kind, id, handler)` | `(input, { kind, id, signal }) => result` | Answers `contrib/request` for one of the second phase's mount points — `kind` is `toolRender`, `slashCommand`, `attachmentSearch`, `attachmentResolve`, `workspaceBadges`, `newWorkspaceOptions`, `newWorkspaceApply` or `usageReport`, `id` the contribution's id. Input and result are typed per kind (`ContribKinds`); Codeg checks the result against the kind's schema. These aren't part of the handshake, so they may be registered after `activate` too. |

The context of a hook, command, panel request or tool handler carries a `signal`, aborted when Codeg gives up on the request — its time limit passed, the user cancelled, or the extension is being stopped; pass it on to long work. Event handlers get no context: events aren't requests. While a hook runs, only some host methods may be called: see [Calls during hooks](/reference/extensions/protocol#calls-during-hooks). The SDK refuses the others by itself when they're called from inside a hook handler.

## Pushing UI state {#pushing-ui-state}

These send notifications and return nothing:

| Call | What it does |
| --- | --- |
| `codeg.panels.post(panel, { spec?, state? })` | Replaces a declarative panel's whole spec (at most 256 KiB) and/or writes into its state: `state` maps JSON Pointers to values (`{ "/items": [...] }`; `""` replaces the whole state). |
| `codeg.statusBar.set(id, { text?, icon?, tone?, tooltip?, command?, hidden? })` | Sets one of the manifest's status bar items, replacing its whole state. `tone` is `neutral`, `attention`, `success`, `warning` or `error`; `command` is `{ id, args? }` of one of the extension's commands; text at most 64 characters, tooltip 512. |
| `codeg.nav.setBadge(panel, count, tone?)` | The count on the sidebar row of the panel that declares `nav: { badge: true }`; `0` hides it. `tone` is `attention` or `error`. |

## Settings, storage and secrets {#settings-storage-and-secrets}

| Call | What it does |
| --- | --- |
| `codeg.settings.initial` | The settings as they were when the process started, secrets included |
| `codeg.settings.get()` | `{ values }`: the settings now |
| `codeg.settings.onDidChange(listener)` | Called with `{ values }` — all of them — after the user changes the settings |
| `codeg.storage.get({ key })` | `{ found, value? }` |
| `codeg.storage.set({ key, value })` / `delete({ key })` / `keys({ prefix? })` | JSON values, at most 256 KiB each and 5 MiB per extension, kept unencrypted in Codeg's database |
| `codeg.secrets.get({ key })` | `{ value? }` |
| `codeg.secrets.set({ key, value })` / `delete({ key })` | Strings of at most 2 KiB, in the OS keyring (an owner-only file on a server) |

None of them needs a capability. `codeg.extension.dataDir` is a directory of the extension's own for anything else.

## Logging {#logging}

`codeg.log` writes to the extension's log, which Codeg keeps (the latest 500 lines) and also writes to its own runtime log:

```ts
codeg.log.info("synced", { count: 3 })
codeg.log.warn("rate limited")
codeg.log({ level: "debug", message: "fetched", data: { bytes: 512 } })
```

The levels are `error`, `warn`, `info`, `debug` and `trace`. `codeg-cli extension logs <id>` shows the log in a terminal.

## Host calls {#host-calls}

Every host API request is a method of its namespace — `codeg.conversations`, `codeg.permissions`, `codeg.folders`, `codeg.git`, `codeg.tasks`, `codeg.automations`, `codeg.notify`, `codeg.ui`, `codeg.storage`, `codeg.settings`, `codeg.secrets`, `codeg.agents`, `codeg.usage` — named as in the [host API reference](/reference/extensions/host-api#all-methods): `conversations/sendPrompt` is `codeg.conversations.sendPrompt(params)`.

- **Options.** Each takes its params and an optional `{ signal, timeoutMs }`. Aborting the signal, or running past `timeoutMs`, rejects the call and sends `$/cancelRequest` if it had already gone out.
- **Errors.** A call Codeg refuses rejects with a `CodegError`: `code` is a number from `ErrorCode` (`ErrorCode.CapabilityDenied`, `NotFound`, `Conflict`, `Unavailable`, `Timeout`, `RateLimited`, `InvalidState`, `InvalidParams`, …), `codeName` its name (`capability_denied`), `message`, and `data`. `isCodegError(error, ErrorCode.NotFound)` tests for one.
- **Answering with an error.** A handler that throws a `CodegError` answers with its code and message — `throw new CodegError(ErrorCode.NotFound, "no such issue")`; any other throw answers `internal_error`.
- **Newer methods.** Within major version 1, methods are only added. Check `codeg.has(method)` before relying on one whose `since` is above `1.0`.

## `@spacering-net/codeg-extension/spec` {#codeg-extension-spec}

Types and builders for [declarative panels](/reference/extensions/manifest#contributes-panels): a json-render spec is `{ root, elements, state? }`, each element `{ type, props, children?, slots?, visible?, on?, repeat?, watch? }`.

| Export | What it builds |
| --- | --- |
| `spec(root, elements, state?)` | A spec; throws when `root` or a child key is missing, or children form a cycle |
| `createSpec()` | A builder: `.add(key, element)`, `.state(initial)`, `.build(root)` (checked like `spec`) |
| `element(type, props, children?)` | One element |
| `state(path)` | `{ $state: path }`: a value read from the panel's state |
| `bindState(path)` | `{ $bindState: path }`: a form value written back to the state |
| `item(field?)` | `{ $item: field }`: a field of the current item inside a `repeat` |
| `request(name, input?, extra?)` | A `codeg.request` action, answered by `codeg.panels.handle` |
| `hostAction(name, params, extra?)` | Any of Codeg's actions, such as `hostAction("codeg.openUrl", { url })` |
| `statePatch(entries)` | A checked state patch for `codeg.panels.post` |
| `panelPost(panel, update)` | The checked `ui/panelPost` params |

- **Components** (`KnownComponent`): `Accordion`, `Alert`, `Avatar`, `Badge`, `Button`, `ButtonGroup`, `Card`, `Carousel`, `Checkbox`, `Collapsible`, `Dialog`, `Drawer`, `DropdownMenu`, `Grid`, `Heading`, `Image`, `Input`, `Link`, `Pagination`, `Popover`, `Progress`, `Radio`, `Select`, `Separator`, `Skeleton`, `Slider`, `Spinner`, `Stack`, `Switch`, `Table`, `Tabs`, `Text`, `Textarea`, `Toggle`, `ToggleGroup`, `Tooltip`, and the charts `AreaChart`, `BarChart`, `LineChart`, `PieChart`, `RadarChart`, `RadialChart`, `ScatterChart`.
- **Codeg's actions** (`HostAction`): `codeg.request` (`{ name, input?, resultPath? }` — `resultPath` is a JSON Pointer where the answer is written), `codeg.openConversation` (`conversationId`), `codeg.openFolder` (`folderId`), `codeg.openTask` (`taskId`), `codeg.draftMessage` (`text`, `conversationId?` — fills the composer without sending), `codeg.openUrl` (`url`, in the system browser) and `codeg.copy` (`text`). Their params may be state or item references.

```ts
import { element, item, request, spec } from "@spacering-net/codeg-extension/spec"

const board = spec(
  "list",
  {
    list: { ...element("Stack", { direction: "vertical" }, ["row"]), repeat: { statePath: "/issues" } },
    row: { ...element("Button", { label: item("title") }), on: { press: request("open", { key: item("key") }) } },
  },
  { issues: [] }
)
codeg.panels.post("board", { spec: board })
```

## `@spacering-net/codeg-extension/frame` {#codeg-extension-frame}

The bridge an [iframe panel](/reference/extensions/manifest#contributes-panels) uses. Bundle it into the panel's single HTML file — typically as an IIFE script inlined into the page, which rules out top-level `await`. A project made with `codeg-cli extension init` does this out of the box: for `"entry": "ui/board.html"`, `npm run build` bundles `src/ui/board.ts` for the browser and inlines it before `</body>` of `src/ui/board.html` (a bare page with `<div id="root"></div>` when that file is missing), writing `dist/ui/board.html`.

```ts
import { connect, type FrameContext } from "@spacering-net/codeg-extension/frame"

function render(issues: unknown, context: FrameContext): void {
  const root = document.getElementById("root")
  if (root) root.textContent = `${JSON.stringify(issues)} (${context.locale})`
}

async function main(): Promise<void> {
  const codeg = await connect()
  const issues = await codeg.request("list", { project: "PROJ" })
  render(issues, codeg.context)
  codeg.onContext((context) => render(issues, context))
  codeg.autoResize()
}

void main()
```

`connect(options?)` sends the handshake to the parent window and resolves with a client once Codeg answers. Options: `timeoutMs` (default 10 s), `document`, `parent`, and `applyTheme` (default `true`: Codeg's theme variables are set on the document and kept current). The client:

| Member | What it is |
| --- | --- |
| `request(name, input?, options?)` | Sends a named request to the extension's process, answered by `codeg.panels.handle(<this panel>, name, …)` |
| `call(method, params, options?)` | Calls a host method marked for iframes, through the same checks as the process's calls |
| `has(method)` / `methods` | Whether this frame may call a method / every method it may call (frame-callable and granted) |
| `context` / `onContext(listener)` | The current context — `theme`, `locale`, `workspace?`, `conversation?` — and its changes |
| `onRevoked(listener)` / `revoked` | When Codeg revokes the bridge (the extension stopped or was reloaded); calls fail from then on |
| `requestResize(height)` / `autoResize(element?)` | Asks for a height in CSS pixels, once or following the content. `autoResize()` follows the page's `<body>`, growing and shrinking with it, so keep the body at its natural height (no `height: 100%` or `vh` sizes); pass an element to follow that one instead |
| `api`, `instance`, `panel`, `frameId` | The API version, the extension instance, the panel's id, this iframe's id |
| `close()` | Closes the bridge |

`readBootstrap(document?)` reads what Codeg injected into the page, and `applyTheme(context, element?)` applies a context's theme by hand.

## `@spacering-net/codeg-extension/testing` {#codeg-extension-testing}

`createTestHost(options?)` is a fake Codeg that runs the real SDK runtime over an in-memory connection, and checks host calls the way Codeg does: migration mode, where the method may be called from, capabilities, and the rule for calls during hooks.

```ts
import { createTestHost } from "@spacering-net/codeg-extension/testing"
import extension from "../src/index.js"

const host = createTestHost({ grantedCapabilities: ["hooks:prompt"], settings: { limit: 5 } })
await host.load(extension)
const out = await host.runHook("prompt.before", {
  agent: "claude_code",
  kind: "prompt",
  origin: { kind: "user" },
  text: "hello",
})
await host.unload()
```

Options: `extension` (default id `test.extension`), `grantedCapabilities` (default none), `settings`, `secrets`, `secretSettingKeys`, `locale` (default `en`), `platform`, `api`, `mode` (default `normal`), `codegVersion`, `timeoutMs`. The host:

| Member | What it does |
| --- | --- |
| `load(extension)` / `unload()` | Runs the handshake; sends `shutdown` and `exit` |
| `runHook(event, input, options?)` | Runs a hook; resolves with its output, or `null` for no change |
| `emit(event, payload)` | Delivers an event and waits for its handlers |
| `invokeCommand(id, args?)`, `requestPanel(panel, name, input?, context?)`, `callTool(tool, input, conversationId?)`, `requestContrib(kind, id, input?)` | Commands, panel requests, tools and mount point requests |
| `setSettings(values)` / `migrateSettings(params)` | Changes the settings and sends `settings/changed`; runs a migration (load with `mode: "migrate"`) |
| `setLocale(locale)` | Changes Codeg's interface language and sends `locale/changed` |
| `mock(method, valueOrFunction)` | Fakes a host method's answer. `storage/*`, `settings/get` and `secrets/*` work in memory without one |
| `calls(method?)`, `assertCalled(method, params?)`, `assertNotCalled(method)` | The host calls the extension made, each with its params, whether it was made during a hook, and how it ended |
| `statusBar`, `navBadges`, `panelPosts`, `logs`, `storage`, `secrets` | What the extension set, posted, logged and stored |
| `clearRecords()` | Forgets recorded calls and notifications |

`assertCalled` throws a `TestHostAssertionError` that lists the method's calls.
