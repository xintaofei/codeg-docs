---
title: SDK
description: The @spacering-net/codeg-extension SDK for extension authors — defineExtension, the codeg object and every registration helper, host calls and errors, the panel spec builders, the iframe bridge with its window methods and page header actions, the UI kit for iframe panels and the test host.
---

# SDK

`@spacering-net/codeg-extension` is the SDK for writing an extension's code in TypeScript or JavaScript. It speaks the [process protocol](/reference/extensions/protocol) for you, gives you the [host API](/reference/extensions/host-api) as typed methods, and comes with builders for panels, the bridge for iframe panels, Codeg's own components for iframe panels and a fake Codeg for tests. This page lists what each of its entry points offers; [Write your first extension](/reference/extensions/first-extension) uses most of it in one small extension.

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
| `codeg.notify` | The `notify/*` methods (`codeg.notify.toast({ message })`), at most 5 at once and then 1 per second per extension (past that, `rate_limited`); also callable as `codeg.notify(method, params)` to send any host notification by name |

The registration helpers each return a `Disposable` whose `dispose()` removes the handler:

| Helper | Handler | Notes |
| --- | --- | --- |
| `codeg.hooks.on(event, handler)` | `(input, { event, signal }) => output` | One handler per hook; registering again replaces it. Return nothing, `null` or `{}` to change nothing; a throw is a failure the hook's `onError` decides. An unknown hook name throws. |
| `codeg.events.on(event, handler)` | `(payload, event) => void` | Several handlers per event are allowed. An unknown event name throws. |
| `codeg.commands.register(id, handler)` | `(args, { command, signal }) => result` | The result goes back to whoever ran the command; the command palette ignores it. |
| `codeg.panels.handle(panel, name, handler)` | `(input, { panel, name, where, signal }) => result` | One named request of a panel: a declarative panel's `codeg.request` action or an iframe's `request(name, input)`. `where` holds the window's `folderId` and `conversationId` (either is absent when the window shows none — `folderId` in chat mode). |
| `codeg.panels.handle(panel, handlers)` | `{ [name]: handler }` | Several requests of a panel at once. |
| `codeg.tools.handle(id, handler)` | `(input, { tool, conversationId, signal }) => result` | A model tool. The input already matches the tool's `input` schema. A string goes to the agent as text; an object as its JSON text plus structured content. |
| `codeg.contrib.handle(kind, id, handler)` | `(input, { kind, id, signal }) => result` | Answers `contrib/request` for one of the second phase's mount points — `kind` is `toolRender`, `slashCommand`, `attachmentSearch`, `attachmentResolve`, `workspaceBadges`, `newWorkspaceOptions`, `newWorkspaceApply` or `usageReport`, `id` the contribution's id. Input and result are typed per kind (`ContribKinds`); Codeg checks the result against the kind's schema. These aren't part of the handshake, so they may be registered after `activate` too. |

The context of a hook, command, panel request or tool handler carries a `signal`, aborted when Codeg gives up on the request — its time limit passed, the user cancelled, or the extension is being stopped; pass it on to long work. Event handlers get no context: events aren't requests. A hook handler — and whatever it starts, until it returns — may call only some host methods: see [Calls during hooks](/reference/extensions/protocol#calls-during-hooks). The SDK refuses the others by itself when they're called from inside a hook handler. Since SDK 1.4.0, on hosts serving API 1.4 or later, the rule is per call: an event handler or a command running while a hook runs calls as usual (with older SDKs, Codeg refuses those methods to the whole process while any hook runs).

## Pushing UI state {#pushing-ui-state}

These send notifications and return nothing:

| Call | What it does |
| --- | --- |
| `codeg.panels.post(panel, { spec?, state? })` | Replaces a declarative panel's whole spec (at most 256 KiB) and/or writes into its state: `state` maps JSON Pointers to values (`{ "/items": [...] }`; `""` replaces the whole state). |
| `codeg.statusBar.set(id, { text?, compactText?, icon?, tone?, tooltip?, command?, hidden? })` | Sets one of the manifest's status bar items, replacing its whole state. `tone` is `neutral`, `attention`, `success`, `warning` or `error`; `command` is `{ id, args? }` of one of the extension's commands; text at most 64 characters, tooltip 512. `compactText` (API 1.5, at most 24 characters) is what a narrow status bar shows instead of the icon alone. |
| `codeg.nav.setBadge(panel, count, tone?)` | The count on the sidebar row of the panel that declares `nav: { badge: true }`; `0` hides it. `tone` is `attention` or `error`. |

## Settings, storage and secrets {#settings-storage-and-secrets}

| Call | What it does |
| --- | --- |
| `codeg.settings.initial` | The settings as they were when the process started, secrets included |
| `codeg.settings.get()` | `{ values }`: the settings now |
| `codeg.settings.onDidChange(listener)` | Called with `{ values }` — all of them — after the user changes the settings |
| `codeg.storage.get({ key })` | `{ found, value? }` |
| `codeg.storage.set({ key, value })` / `delete({ key })` / `keys({ prefix? })` | JSON values, at most 256 KiB each (`invalid_params` past that); per extension at most 5 MiB — the bytes of the keys and of the values' JSON together — and 10,000 keys, and a `set` past either fails with `rate_limited` and changes nothing. Kept unencrypted in Codeg's database |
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
- **Codeg's actions** (`HostAction`): `codeg.request` (`{ name, input?, resultPath? }` — `resultPath` is a JSON Pointer where the answer is written, not under `/codeg`), `codeg.openConversation` (`conversationId`), `codeg.openFolder` (`folderId`), `codeg.openTask` (`taskId`), `codeg.draftMessage` (`text`, `conversationId?` — fills the composer without sending), `codeg.openUrl` (`url`, in the system browser), `codeg.copy` (`text`) and, since API 1.2, `codeg.launchPanel` (`panel`, `placement?`, `launch?` — opens one of the extension's own panels in this window, as [`ui/launchPanel`](#window-methods) does). Their params may be state or item references. `codeg.launchPanel` runs only when it's bound to an element's `press`: bound to a `watch`, another event or an `onSuccess` / `onError` follow-up, Codeg refuses it, so a state change never opens a panel.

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

### Following the window {#following-the-window}

Since API 1.3 Codeg keeps the window's place in every declarative panel's state, at `/codeg/context`: `{ folderId, conversationId }`, the place a panel request gets as `where` — each a string, or `null` when the window shows no folder or no conversation (in `where` such a key is left out instead). In [chat mode](/guide/conversations#start-a-session-—-the-composer) — a chat conversation or a chat draft — `folderId` is `null` and the conversation is still given.

- **When it changes.** Codeg puts it there when the panel is first drawn on screen, then replaces it with a new object once per switch — a switch to a tab of another folder and conversation counts once — and otherwise leaves the same object. While the panel isn't on screen (its tab in the side panel isn't the one shown) it isn't updated; when the panel shows again, it's replaced if the place changed meanwhile. A `watch` runs when the value at its path changes, so a `watch` on `/codeg/context` runs once when the panel appears and once per switch:

  ```ts
  import { element, hostAction, spec, state } from "@spacering-net/codeg-extension/spec"

  const current = spec(
    "issue",
    {
      issue: {
        ...element("Text", { text: state("/issue/title") }),
        watch: { "/codeg/context": hostAction("codeg.request", { name: "current", resultPath: "/issue" }) },
      },
    },
    { issue: { title: "" } }
  )
  codeg.panels.post("current-issue", { spec: current })

  // `where` is the place the request was made for, as /codeg/context had it.
  codeg.panels.handle("current-issue", "current", async (_input, { where }) => ({
    title: await issueTitleFor(where.conversationId),
  }))
  ```

- **Read-only.** `/codeg` is Codeg's: a write into it from the panel — `setState`, a bound input, a `codeg.request`'s `resultPath` — is refused, and a whole state the process posts, a spec brings or a request answers with `resultPath: ""` has its `codeg` key replaced by Codeg's.
- **Answers for an earlier place are dropped.** A `codeg.request` belongs to the folder and conversation it was sent for: if the window has moved on when the answer comes, the answer — or the failure — is dropped, and so are the binding's `onSuccess` and `onError`. A confirmation (`confirm`) still open when the place changes or the panel leaves the screen is put away without running. Until the window's place is known — while Codeg is still restoring its tabs — the panel has no `/codeg/context` yet, its actions don't run and answers that arrive are dropped.
- **Posting the spec again** — in another language, say — keeps a pending request's answer when the process brings no state with it, or a state equal by value to the one it brought last: the answer is still written at `resultPath`, while what the old spec's binding would do next (`onSuccess`, `onError`) is dropped. If the process brings a different state, the answer is dropped, so it never overwrites the newer state.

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
| `call(method, params, options?)` | Calls a host method granted to the iframe, a [window method](#window-methods) or a [mount point method](#mount-point-methods) |
| `has(method)` / `methods` | Checks or lists the methods advertised to this frame. For mount points, the target determines which advertised methods can succeed |
| `context` / `onContext(listener)` | The current context — `theme`, `locale`, `workspace?` (absent in chat mode), `conversation?`, `launch?` — and its changes |
| `onAction(listener)` | Since SDK 1.3.0: called with an action's `id` when the user clicks one of the page's [header actions](#page-actions) without a `command` |
| `onRevoked(listener)` / `revoked` | When Codeg revokes the bridge (the extension stopped or was reloaded); calls fail from then on |
| `requestResize(height)` / `autoResize(element?)` | Asks for a height in CSS pixels, once or following the content. `autoResize()` follows the page's `<body>`, growing and shrinking with it, so keep the body at its natural height (no `height: 100%` or `vh` sizes); pass an element to follow that one instead |
| `api`, `instance`, `panel`, `frameId` | The API version, the extension instance, the panel's id, this iframe's id |
| `close()` | Closes the bridge |

`readBootstrap(document?)` reads what Codeg injected into the page, and `applyTheme(context, element?)` applies a context's theme by hand.

### Window methods {#window-methods}

A frame can also `call` methods that the Codeg window showing it answers itself: three since API 1.2, and `ui/setPageAction` since 1.3. They aren't host API methods — they never reach the extension's process or Codeg's backend, and need no capability — and they act on that window only. `frame/ready` lists them in `methods` beside the host methods, and `FRAME_WINDOW_METHODS` lists them in the SDK.

| Method | Params | Result | What it does |
| --- | --- | --- | --- |
| `ui/openUrl` | `{ url }` | `{ opened }` | Opens an `http`, `https`, `mailto:` or `tel:` address outside Codeg, once the user agrees; other schemes fail with `invalid_params` |
| `ui/open` | `{ kind, id }` | `{}` | Shows a conversation (`kind: "conversation"`, in its folder's tab), a board task (`"task"`, with its detail open) or a folder (`"folder"`, with a new conversation in it); `id` is its id |
| `ui/launchPanel` | `{ panel, placement?, launch? }` | `{}` | Opens one of the extension's **own** panels in this window: `panel` is its id in the manifest, `placement` one of its placements (omitted = its first), and `launch` a JSON value of at most 4096 bytes (`FRAME.maxLaunchBytes`) handed to the iframe panel the launch opens as [`context.launch`](#launch-data); `null` counts as no launch |
| `ui/setPageAction` | `{ id, badge?, disabled?, busy? }` | `{}` | Since API 1.3: sets the count, disabled and busy state of one of the page's [header actions](#page-actions); only the frame shown as the extension's page may call it |

- **`ui/openUrl` asks first.** A sandboxed panel can't open a window of its own, so Codeg does: it shows its own dialog naming the extension and the whole address, with **Open** and **Cancel**. For a web address the dialog also offers **Always allow opening** that site — its origin, such as `https://acme.atlassian.net` — for this extension; from then on links to that origin open without asking. `mailto:` and `tel:` addresses have no site to remember and are asked about every time. The user sees and removes the always-allowed sites on the extension's detail page ([Manage extensions](/guide/extensions#manage-extensions)); the extension can't read or change them through the extension API — though its process, like any extension's, runs with the user's own access to the backend machine's files (see [Security notes](/reference/extensions/#security-notes)). The result is `{ opened: true }`, or `{ opened: false }` when the user cancelled — or when a newer `ui/openUrl` from the same frame took the question's place: one frame has at most one question on screen. `opened: true` means Codeg had the address opened, not that a tab or program actually opened: in a browser, a site the user always allows is opened with `window.open` without Codeg's dialog, and the browser may still block that popup.
- **`ui/open` and `ui/launchPanel` don't ask**: they only change what the window shows. `ui/launchPanel` fails with `not_found` for a panel the extension doesn't have, `invalid_params` for a `launch` that's too large, and `unavailable` when the panel can't open there in this window. Unlike [`ui/openPanel`](/reference/extensions/host-api#ui-openpanel), which opens a panel in every Codeg window, it opens it in the window the frame is in, and can hand it `launch`.
- **On an older Codeg** these methods aren't in `methods`: `has("ui/openUrl")` is `false` and a call fails with `capability_denied`. Check `has` before offering what needs them.
- Once the frame is revoked, every call fails.

### Mount point methods {#mount-point-methods}

With SDK 1.4.2 or later, `connect()` returns a frame client with typed mount point calls through `call()`. In a file viewer, read the editor buffer with `fileViewer/read` and `{}`. When the result has `writable: true`, call `fileViewer/write` with the new `content` and the read's `revision` as `baseRevision`. On `conflict`, read the buffer again before attempting another edit. Add `save: true` to run Codeg's normal disk save flow, including its conflict prompt. If the save fails with `unavailable`, the edit remains in the buffer. In a timeline iframe, call `timelineItem/read` with `{}` to read the current item.

Codeg advertises all three methods in either mount frame. A call for the other mount kind returns `method_not_found`. A call from an ordinary panel returns `capability_denied`.

### Page header actions {#page-actions}

A panel shown as a page can have up to three icon buttons in Codeg's top-right corner, declared in its manifest's [`actions`](/reference/extensions/manifest#contributes-panels) (since API 1.3). The iframe shown as the extension's page hears the clicks on the ones without a `command` with `onAction`, and sets any of them with `ui/setPageAction`:

```ts
codeg.onAction((id) => {
  if (id === "refresh") void refresh()
  if (id === "queue") showQueue()
})

async function refresh(): Promise<void> {
  await codeg.call("ui/setPageAction", { id: "refresh", busy: true })
  try {
    render(await codeg.request("list"))
  } finally {
    await codeg.call("ui/setPageAction", { id: "refresh", busy: false })
  }
}

void codeg.call("ui/setPageAction", { id: "queue", badge: pending.length })
```

- **Clicks.** An action with a `command` runs that command in the process ([`command/invoke`](/reference/extensions/protocol#requests-from-codeg)) and the frame hears nothing. One without is sent to the page's iframe as `frame/action { id }`, which `onAction` passes on; until that iframe has connected, the button is disabled.
- **State.** `ui/setPageAction` changes only the fields it's given: `badge`, a count — `0` or `null` removes it, more than 99 shows `99+`; `disabled`; and `busy`, a spinner in place of the icon, which can't be clicked either. It works on any of the panel's actions, one with a `command` too. Every action starts with no badge, enabled and not busy, and starts so again whenever the frame is rebuilt, revoked or closed: the state lives in that window, as long as the frame does, and is never saved — set it again after `connect()`.
- **Only the page's frame.** From any other frame — the same panel in the side panel, say — the call fails with `unavailable`; for an id the panel doesn't declare, with `not_found`; for a badge that isn't a non-negative integer, or flags that aren't booleans or `null`, with `invalid_params` (`null`, like leaving a flag out, keeps it as it is). `has("ui/setPageAction")` is `true` in every frame of a Codeg that answers it, so it doesn't tell whether this frame is the page.

### Launch data {#launch-data}

A panel opened by `ui/launchPanel` or the declarative `codeg.launchPanel` action finds the `launch` value in `context.launch`, as `{ id, data }` — only when the value isn't `null`. It goes to the panel the launch opened, in the side panel's tab or on the extension page of that placement, not to the same panel shown elsewhere: in the first context when the launch opened it, or in a `frame/context` update when it was open already. Every launch has a new `id`, and the same launch may come again in later context updates, so act on each `id` once:

```ts
let handled: string | undefined
const onLaunch = (launch: FrameContext["launch"]) => {
  if (!launch || launch.id === handled) return
  handled = launch.id
  openIssue(launch.data)
}
onLaunch(codeg.context.launch)
codeg.onContext((context) => onLaunch(context.launch))
```

### Copying to the clipboard {#copying-to-the-clipboard}

Since API 1.2 the iframe is created with `allow="clipboard-write"`, so a panel copies with `navigator.clipboard.writeText(text)` itself — there's no host method for it. The browser allows it only during a user action, so call it from a click handler; a copy started any other way is refused. `navigator.clipboard` also needs a secure context: it works in the desktop app and in a browser that reached Codeg over HTTPS or at a loopback address (`localhost`, `127.0.0.1` — what **This computer only** shows), but not over plain HTTP at any other address — a server reached by its LAN address, say.

### Theme {#theme}

`connect()` applies Codeg's appearance to the page and keeps it current, unless you pass `applyTheme: false`; `applyTheme(context, element?)` does the same by hand. It sets, on `<html>` by default:

- **the CSS variables** in `context.theme.variables` — Codeg's colours, `--radius`, and `--font-sans`, the interface font — removing the ones Codeg no longer sends;
- **light or dark**: the `dark` class and `color-scheme`, from `theme.mode`;
- **the root font size** from `theme.zoom`, Codeg's zoom in percent (80–300): `16px × zoom / 100`, so `rem` sizes follow Codeg's zoom. An older Codeg doesn't send `zoom`; then the page keeps its own size (16px by default). A font size the page set itself afterwards isn't touched when `zoom` goes away;
- **`data-ws-surface`** on the element while Codeg shows a workspace background, which is when the variables include `--ws-surface-alpha` (the panels' opacity, 0.3–1); it's removed when the background is turned off. The [UI kit](#codeg-extension-ui)'s styles use it: the page turns transparent so Codeg's panel and the picture behind it show through, and cards become as translucent as Codeg's own panels; popovers, menus and dialogs stay opaque;
- **the interface font** from `theme.font`. A sandboxed iframe can't load the fonts Codeg bundles, so when the interface font is one of them (Inter, Geist, …), Codeg sends its file: `theme.font` is `{ family, data }`, the family name `--font-sans` starts with (such as `Inter Variable`) and the font's Latin subset as a `data:font/woff2;base64,…` URL. It's registered in the page's document with `FontFace`, once per font, so `--font-sans` finds it. A system or user-installed font the user picked has no `font` — the panel has it already — and an older Codeg doesn't send it. Chinese, Japanese and Korean text falls back to the system's fonts, as in Codeg;
- **the looks of an extension's theme** from `theme.decor`, since API 1.7 (Codeg 0.61.0) and SDK 1.7.0. When the chosen theme has a [decor](/reference/extensions/theme-decor), this is a style sheet with its looks for the current mode; `applyTheme` puts it on the page and sets `data-theme-decor` on the root element, unless you passed another element. The [UI kit](#codeg-extension-ui)'s components take these looks by themselves. To give something you draw yourself the same look, mark it with `data-decor-part`: `button`, `field`, `menu`, `menuItem`, `card` or `notice`. There's no `decor` when the theme has none, and an older Codeg doesn't send it.

## `@spacering-net/codeg-extension/ui` {#codeg-extension-ui}

The UI kit, new in SDK 1.2.0: Codeg's own React components — the same markup and Tailwind classes as Codeg's interface — so an iframe panel looks like the rest of Codeg and follows its appearance: theme colours, light or dark, the interface font, zoom and the workspace background, all applied by `connect()` (see [Theme](#theme)). React 19 (`react` and `react-dom`) is an optional peer dependency: install it for panels that use the kit; an extension without such a panel doesn't need it.

| Import | What |
| --- | --- |
| `@spacering-net/codeg-extension/ui` | The components, and `cn` for joining class names |
| `@spacering-net/codeg-extension/ui/markdown` | `Markdown`, in an entry of its own so a panel without it doesn't bundle the parser |
| `@spacering-net/codeg-extension/ui/styles.css` | The compiled CSS: Tailwind's preflight, Codeg's theme and the classes the components use — for a panel that doesn't run Tailwind itself |
| `@spacering-net/codeg-extension/ui/theme.css` | Codeg's theme for a panel that runs Tailwind CSS v4 itself: `@theme`, the dark variant, shadcn's custom variants, default colours, base styles and scrollbars; no preflight, no utilities |

**Components**: `AlertDialog`, `Avatar`, `Badge`, `Button`, `ButtonGroup`, `Card`, `Checkbox`, `Collapsible`, `Command`, `Dialog`, `Drawer`, `DropdownMenu`, `Empty`, `Field`, `Input`, `InputGroup`, `Item`, `Label`, `Pagination`, `Popover`, `Progress`, `RadioGroup`, `Select`, `Separator`, `Skeleton`, `Switch`, `Table`, `Tabs`, `Textarea` and `Tooltip`, each with its parts as in shadcn/ui (`Card`, `CardHeader`, `CardContent`, …).

```tsx
import { connect } from "@spacering-net/codeg-extension/frame"
import { Badge, Button, Card, CardContent } from "@spacering-net/codeg-extension/ui"
import { Markdown } from "@spacering-net/codeg-extension/ui/markdown"
import "@spacering-net/codeg-extension/ui/styles.css"

const codeg = await connect()

function openLink(href: string, base: string): void {
  let url: string
  try {
    // Links in the text may be relative (`/browse/WEB-142`); `ui/openUrl` needs an absolute URL.
    url = new URL(href, base).href
  } catch {
    return
  }
  codeg.call("ui/openUrl", { url }).catch((error: unknown) => console.warn(error))
}

function Issue({ issue }: { issue: { key: string; body: string; siteUrl: string } }) {
  return (
    <Card>
      <CardContent>
        <Badge variant="secondary">{issue.key}</Badge>
        <Markdown onOpenLink={(href) => openLink(href, issue.siteUrl)}>
          {issue.body}
        </Markdown>
        <Button onClick={() => codeg.request("start", { key: issue.key })}>Start</Button>
      </CardContent>
    </Card>
  )
}
```

The example uses top-level `await`, so it suits a panel bundled as an ES module; in an IIFE bundle, wrap it in a function as in [the frame example](#codeg-extension-frame).

- **The CSS: one of two.** Without a Tailwind build of your own, import `ui/styles.css` and write the page's own layout in plain CSS — it holds only the classes the kit's components use. To write the layout with Tailwind classes as Codeg does, run Tailwind CSS v4 yourself on an entry that imports `ui/theme.css` instead, and let Tailwind scan the kit's components too, since their classes come from your build. The SDK doesn't bring Tailwind with it: add `tailwindcss` and `@tailwindcss/cli` (or your bundler's Tailwind integration) and `tw-animate-css` to your own dev dependencies.

  ```css
  @import "tailwindcss";
  @import "tw-animate-css";
  @import "@spacering-net/codeg-extension/ui/theme.css";

  /* relative to this CSS file */
  @source "../node_modules/@spacering-net/codeg-extension/dist/ui/components";
  ```

- **Fonts** need nothing from you: Codeg sends the interface font with the theme and `connect()` registers it (see [Theme](#theme)).
- **`Markdown`** renders GitHub-flavoured Markdown as Codeg's messages do — no raw HTML, syntax highlighting, math or diagrams. Images are drawn only from `data:` URLs; any other image becomes a link. A sandboxed panel can't follow a link itself: pass `onOpenLink` to open it through Codeg, as above. `onOpenLink` gets the link's `href` as written — a relative one such as `/browse/WEB-142` too — while `ui/openUrl` takes only an absolute address and rejects anything else with `invalid_params`: resolve it against the source system's address first, and handle the rejection.
- **Not in the kit**: toasts — call [`notify/toast`](/reference/extensions/host-api#notify-toast) (with the `notify` capability); local storage — an iframe panel has no origin of its own, so `localStorage` throws there: keep values with [`storage/*`](/reference/extensions/host-api#storage-get), through the process or with `call`; overlay scrollbars — the native ones are styled like Codeg's; a combobox — put a `Command` in a `Popover`.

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
