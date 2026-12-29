---
title: Process protocol
description: How Codeg and an extension's process talk — JSON-RPC 2.0 over stdio, one message per line; the handshake and migration mode; what Codeg asks and tells the process; cancellation and time limits; what may be called while a hook runs; the events and hooks; and the error codes.
---

# Process protocol

An extension with a [`runtime`](/reference/extensions/manifest#runtime) has a process of its own, started by Codeg on the backend's machine. Codeg and the process talk **JSON-RPC 2.0** over the process's standard input and output. The SDK, `@spacering-net/codeg-extension`, speaks this protocol for you; this page is for checking what goes over the wire, and for writing an extension in another language.

Codeg publishes the protocol as a JSON Schema, `protocol.schema.json`, beside the [manifest](/reference/extensions/manifest) and [host API](/reference/extensions/host-api) schemas. Within major version 1, messages only gain methods and fields: ignore fields you don't know, and treat an enum value you don't know as "other".

## Transport {#transport}

- **One message per line.** Each JSON-RPC message is one line of JSON, ended by a newline, on stdin (Codeg to the extension) and stdout (the extension to Codeg) — the way MCP's stdio transport works. A message is at most **4 MiB** (4194304 bytes).
- **stdout is the protocol only.** Anything the process writes there must be a protocol message; a line that's too long, isn't JSON or isn't a JSON-RPC message is logged and skipped, and gets no error answer. Every line the process writes to **stderr** becomes a line of the extension's log.
- **Ids** of requests are integers or strings; each side picks its own.
- **Both sides send requests.** Codeg asks the process to run hooks, commands and so on; the process calls Codeg's [host API](/reference/extensions/host-api). Either side may have many requests in flight.
- **How it starts.** A Node.js extension is started with the Node.js Codeg found, running `runtime.main`; a native one runs its platform's executable. The process gets a cleaned environment with `CODEG_EXTENSION_ID` (its instance: `<id>`, or `dev:<id>` for a development link) and `CODEG_EXTENSION_DATA_DIR` (its data directory) — see [Security notes](/reference/extensions/#security-notes).

## Handshake {#handshake}

1. Codeg sends the `initialize` request.
2. The process answers with what it handles, and optionally the first values of its status bar items and navigation badge.
3. Codeg sends the `initialized` notification. Only now may either side send anything else.

Without a completed handshake within **10 seconds**, Codeg ends the process. Here's one, a line each — Codeg sends the first and the third, the extension the second:

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"api":{"major":1,"minor":0},"codegVersion":"0.52.0","extension":{"id":"acme.jira","instance":"acme.jira","activation":"6f1c2d3e-4b5a-4c7d-8e9f-0a1b2c3d4e5f","name":"Jira","version":"1.2.0","dataDir":"/home/me/.local/share/codeg/extensions/data/acme.jira"},"grantedCapabilities":["conversations:read","hooks:prompt","events:turn"],"settings":{"baseUrl":"https://acme.atlassian.net"},"locale":"en","platform":"linux-x86_64","mode":"normal"}}
{"jsonrpc":"2.0","id":1,"result":{"handlers":{"panels":["board"],"hooks":["prompt.before"],"events":["turn.completed"]},"statusBar":[{"id":"assigned","text":"3","icon":"ticket","tone":"attention"}],"navBadges":[{"panel":"board","count":3}]}}
{"jsonrpc":"2.0","method":"initialized"}
```

`initialize` params:

| Field | Type | Description |
| --- | --- | --- |
| `api` | `{ major, minor }` | The host API version Codeg speaks. |
| `codegVersion` | string | Codeg's version. |
| `extension` | object | `id` (the manifest id), `instance` (`<id>`, or `dev:<id>`), `activation` (this activation's id; it changes on every enable, reload and update), `name` (its title in Codeg's language), `version`, `dataDir` (its data directory, absolute). |
| `grantedCapabilities` | string[] | The capabilities the user granted. |
| `settings` | object | The extension's settings by key — secrets included, except in migration mode. |
| `setSecretKeys` | string[] | Migration mode only: the secret settings that have a value; left out when there are none. |
| `locale` | string | Codeg's interface language, such as `zh-CN`. When the language follows the system, the language the Codeg window shows (with several windows, the one that last opened or switched language). `locale/changed` follows when it changes. |
| `platform` | string | The backend's [platform key](/reference/extensions/manifest#package-layout). |
| `mode` | string | `normal`, or `migrate` for a [settings migration](#migration-mode). |

The answer's `handlers` lists, by kind, the ids the process handles: `commands`, `panels` (whose requests it answers), `hooks`, `events` and `tools`. Codeg sends a process only what its manifest declares **and** its `handlers` list. `statusBar` and `navBadges` take the same objects as [`ui/statusBar`](/reference/extensions/host-api#ui-statusbar) and [`ui/navBadge`](/reference/extensions/host-api#ui-navbadge), and show as soon as the extension is active. `hookScopedCalls: true` (since API 1.4; the SDK sends it from 1.4.0) says the process tags the calls its hook handlers make — see [Calls during hooks](#calls-during-hooks).

## Migration mode {#migration-mode}

When an update has to [migrate settings](/reference/extensions/manifest#settings-versions-and-migration), Codeg starts the new version's process with `mode: "migrate"`. In that mode:

- `initialize` carries only the non-secret settings, and `setSecretKeys` — left out when there are none — lists the secret settings that have a value. The answer's `handlers` are ignored: the process contributes nothing, runs no hooks and gets no events.
- The one migration request that follows is `settings/migrate`: `{ fromVersion, value, setSecretKeys? }`, where `value` holds the kept non-secret values. The answer is `{ value }`, the settings under the new version.
- The process may call only `log` and `settings/get`, which returns the non-secret values; anything else fails with `invalid_state`.
- An answer that fails the new settings schema, or contains a secret field, fails the migration, and the old values stay. Either way Codeg then stops the process as usual, with `shutdown` and `exit`.

## Requests from Codeg {#requests-from-codeg}

| Method | Params | Answer | Time limit |
| --- | --- | --- | --- |
| `initialize` | see [Handshake](#handshake) | `{ handlers, statusBar?, navBadges? }` | 10 s |
| `hook/run` | `{ event, payload }`: the hook and its input | The hook's output; `null` or `{}` changes nothing | 3 s, or the hook's `timeoutMs` (at most 10 s) |
| `command/invoke` | `{ id, args? }` | Anything; passed back to whoever ran the command | 30 s |
| `panel/request` | `{ panel, name, input?, context? }` | Anything; passed back to the panel | 30 s |
| `tool/call` | `{ tool, input, conversationId? }` | Without an `output` schema: a string, given to the agent as text; an object, given as its JSON text plus structured content; any other value, as its JSON text. With one: an object matching it | 30 s |
| `settings/migrate` | `{ fromVersion, value, setSecretKeys? }` | `{ value }` | 30 s |
| `contrib/request` | `{ kind, id, input? }` | Depends on `kind` | 30 s |
| `shutdown` | `{}` | `{}` | 2 s |

- **`command/invoke`** runs one of the manifest's commands — from the command palette, its shortcut, a status bar item or a page's header action.
- **`panel/request`** comes from a declarative panel's `codeg.request` action or an iframe panel's `request(name, input)`. `name` is the request's name, chosen by the extension; `context` says which folder and conversation the window shows (`folderId`, `conversationId`); since API 1.3, in [chat mode](/guide/conversations#start-a-session-—-the-composer) — a conversation without a workspace folder — `folderId` is left out (as either key is when the window shows none).
- **`tool/call`** comes from an agent using one of the extension's [tools](/reference/extensions/manifest#contributes-tools); `input` already matches the tool's declared input schema.
- **`contrib/request`** serves the second phase's mount points that need data — tool renderers, slash commands, attachment sources, workspace badges, new-workspace form items, usage sources. `kind` is one of `toolRender`, `slashCommand`, `attachmentSearch`, `attachmentResolve`, `workspaceBadges`, `newWorkspaceOptions`, `newWorkspaceApply`, `usageReport`; `id` is the contribution's id in the manifest; the result is checked against the kind's schema and limits before anything uses it. With the SDK: `codeg.contrib.handle(kind, id, handler)`.
- **`shutdown`** asks the process to clean up before it's stopped.

## Notifications {#notifications}

Notifications get no answer.

| Notification | Direction | Params |
| --- | --- | --- |
| `initialized` | Codeg → extension | none; ends the handshake |
| `event/deliver` | Codeg → extension | `{ event, payload }`: an [event](#events) the extension subscribed to |
| `settings/changed` | Codeg → extension | `{ values }`: all of the extension's settings, after the user changed them |
| `locale/changed` | Codeg → extension | `{ locale }`: Codeg's interface language, after it changed from the one the process was last told. Not sent in `migrate` mode |
| `exit` | Codeg → extension | none; the process should exit now, and stdin closes next |
| `log` | extension → Codeg | `{ level, message, data? }`: a line for the extension's log |
| `ui/panelPost` | extension → Codeg | A declarative panel's new spec and/or state |
| `ui/statusBar` | extension → Codeg | The whole state of one status bar item |
| `ui/navBadge` | extension → Codeg | The count on the panel's navigation row |
| `$/cancelRequest` | both | `{ id }`: the sender gives up on one of its requests |

The `log` and `ui/*` notifications are host API methods; their params are in the [host API reference](/reference/extensions/host-api#ui-methods). Everything else the extension sends Codeg is a host API request.

## Calls to Codeg {#calls-to-codeg}

The process calls Codeg with ordinary JSON-RPC requests whose `method` is a host API method, such as `conversations/sendPrompt`; the [host API reference](/reference/extensions/host-api) lists them all, with the checks each call passes.

- Codeg serves host calls once the handshake is complete. The SDK holds calls made earlier — from `activate` — and sends them then.
- A process may have **32** host calls in flight and **256** more waiting; beyond that, calls fail with `rate_limited`.
- `notify/toast`, `notify/system` and `notify/channel` share one rate limit per extension: a burst of **5**, then **1 per second**; past it, a call fails with `rate_limited` and shows nothing.
- Codeg answers every call on its own; one slow call never holds up the answers to others, or a `$/cancelRequest`.
- What a call starts carries the extension as its origin: a conversation it creates or a prompt it sends is marked as coming from `extension:<instance>`.

## Cancellation and timeouts {#cancellation-and-timeouts}

Either side cancels one of its own requests with `$/cancelRequest { id }`. The receiver stops working on it if it can, and still answers it — usually with an error; an answer that arrives after the cancellation is ignored. Codeg sends it when a request's time limit runs out; the SDK sends it when the `signal` passed to a host call is aborted after the call went out (a call still waiting for the handshake just rejects).

| What | Time limit |
| --- | --- |
| The handshake | 10 s |
| One hook | 3 s by default; the hook's `timeoutMs`, at most 10 s |
| One whole hook chain, over every extension | 10 s |
| Waiting for a resident process that's still starting, before a hook | 5 s, then the hook counts as failed |
| `command/invoke`, `panel/request`, `tool/call`, `settings/migrate`, `contrib/request` | 30 s |
| `shutdown` | 2 s |

A request that times out is cancelled, and its caller gets `timeout`.

## Process lifetime {#process-lifetime}

- **Resident** processes — of extensions with hooks, events, status bar items or a navigation badge — start when the extension is turned on and run until it's turned off. **On-demand** processes start at the first command, panel request, tool call or iframe call, and are stopped after **5 minutes** idle with no request in flight.
- **Stopping**: Codeg sends `shutdown` and waits up to 2 seconds for the answer, then sends `exit` and closes stdin, then ends the process's whole process group (a Job object on Windows), so processes it started don't outlive it.
- **Crashes**: a process that exits on its own is restarted up to three times, after 0.5, 2 and 5 seconds; if it still fails, the extension shows the error and stays stopped.
- **Activations**: every time an extension is turned on, reloaded or updated it gets a new activation id (`extension.activation` in `initialize`). What an old activation sends after that — a late hook answer, a status bar update — is dropped.

## Calls during hooks {#calls-during-hooks}

A call made while a hook is being handled is checked against this rule. Which calls those are depends on the process:

- A process whose `initialize` answer says `hookScopedCalls: true` — the SDK, from 1.4.0 — tags every host request its hook handler makes, until the handler answers, with the `id` of that `hook/run`, in the request's `hookRun` member (beside `id` and `method`, not in `params`). Codeg checks a call only when its `hookRun` names a `hook/run` it is still waiting for; a call from an event handler, a command or a panel request running at the same time is not checked.
- For any other process — SDK 1.3 and older among them — every host call the process makes while Codeg is waiting for its answer to a `hook/run` is checked, not only the calls made by the hook's handler.

A tagged call, made while Codeg waits for the answer to `hook/run` 3:

```json
{"jsonrpc":"2.0","id":7,"method":"storage/get","params":{"key":"cache"},"hookRun":3}
```

Allowed:

- read-only methods — `conversations/list`, `conversations/get`, `conversations/messages`, `folders/*`, `git/*`, `tasks/list`, `tasks/get`, `automations/list`, `agents/list`, `usage/summary`;
- `log`, `notify/*` and `ui/*`;
- `storage/*`, `settings/get` and `secrets/*`.

Every method the host API marks `allowedInHook: false` — `conversations/create`, `conversations/sendPrompt`, `conversations/cancel`, `permissions/respond`, `tasks/create`, `tasks/start`, `tasks/cancel`, `tasks/addNote`, `automations/create`, `automations/runNow` — fails at once with `invalid_state` (after the capability check, so a call without the capability gets `capability_denied`), before the method runs or takes any of its locks. They're refused as a group by the method table rather than judged call by call: several of them can start an agent or send a prompt, which could wait on a lock the hook's caller is holding. Other methods with side effects, such as `ui/*`, `notify/*` and `storage/set`, are allowed. To act after a hook, answer it first, then call. A prompt an extension sends passes every extension's `prompt.before` — its own included — but since no hook can send one, that never recurses.

The [host API reference](/reference/extensions/host-api#all-methods) marks each method's rule. The SDK also refuses such a call by itself when it's made from inside a hook handler.

## Events {#events}

An extension lists the events it wants under [`contributes.events`](/reference/extensions/manifest#contributes-events), holds each one's capability, and handles them in `event/deliver { event, payload }`. Events are delivered **best effort** and never replayed: each extension has a queue of 256, and when it's full the oldest event is dropped and a line logged. Message text isn't streamed as events. In the payloads, a field marked `?` may be absent.

| Event | Capability | Payload |
| --- | --- | --- |
| `session.started` | `events:session` | `conversationId?`, `agent`, `folderId?`, `origin?` — an agent session started |
| `session.closed` | `events:session` | `conversationId?`, `agent`, `folderId?`, `origin?` — an agent session ended |
| `session.error` | `events:session` | as `session.started`, plus `message`, `code?` and `fatal` (whether the session ended because of it) |
| `turn.completed` | `events:turn` | `conversationId?`, `agent`, `folderId?`, `origin` (`prompt`, `agentInitiated` or `agentInitiatedSuperseded`), `stopReason` (`end_turn`, `max_tokens`, `max_turn_requests`, `refusal`, `cancelled`, or Codeg's `rejected`), since API 1.7 `failure?` (what the turn failed on, when the agent said so — a turn that failed may still have `end_turn` as its `stopReason`), `usage?` (`inputTokens`, `outputTokens`, `cacheCreationTokens`, `cacheReadTokens`) |
| `tool.called` | `events:tool` | `conversationId?`, `toolCallId`, `kind`, `title`, `status`, `locations`, `rawInput?`, `rawInputTruncated` — the raw input is cut to 16 KiB |
| `tool.updated` | `events:tool` | `conversationId?`, `toolCallId`, and whichever of `title?`, `status?`, `locations?`, `rawInput?` changed, plus `rawInputTruncated` |
| `permission.requested` | `events:permission` | `conversationId?`, `folderId?`, `agent`, `requestId`, `toolCall` (raw input cut to 16 KiB), `options` |
| `permission.resolved` | `events:permission` | `conversationId?`, `requestId`, `optionId?`, `optionKind?`, `answeredBy?` — the last three absent when the request was withdrawn rather than answered |
| `task.changed` | `events:task` | `taskId`, `folderId`, `change` (`updated` or `deleted`), `status`, `previousStatus?`, and since API 1.2 `createdBy?` (`{ extension, instance }`) — on every task an extension created with `tasks/create` — and `source?` — only when that extension gave one; both as in [`Task`](/reference/extensions/host-api#tasks-get), so an extension can pick out its own tasks without a `tasks/get` per event |
| `automation.run.started` | `events:automation` | `automationId`, `runId`, `trigger` (`schedule` or `manual`) |
| `automation.run.finished` | `events:automation` | `automationId`, `runId`, `status` (`succeeded`, `failed` or `cancelled`), `conversationId?`, `error?` |
| `git.committed` | `events:git` | `folderId?`, `path`, `commit?`, `branch?`, `files` — a commit Codeg made |
| `git.pushed` | `events:git` | `folderId?`, `path`, `remote`, `branch?`, `commit?`, `commits` — a push Codeg made |
| `conversation.changed` | `events:conversation` | `conversationId`, `change` (`updated`, `statusChanged` or `deleted`), `status?` |
| `workspace.opened` | `events:workspace` | `folderId`, `path`, `origin?` — a folder was opened in the workspace |
| `workspace.closed` | `events:workspace` | as `workspace.opened` — a folder was removed from the open workspace |
| `workspace.archived` | `events:workspace` | as `workspace.opened` — a folder was removed from the folder history |
| `worktree.created` | `events:workspace` | `folderId?`, `repositoryFolderId?`, `path`, `branch?`, `origin` — Codeg created a git worktree |
| `worktree.archived` | `events:workspace` | as `worktree.created` — Codeg removed a worktree |
| `conversation.created` | `events:workspace` | `conversationId`, `folderId?`, `agent`, `kind` (`regular` or `delegation`), `parentConversationId?`, `title?`, `origin?` — a new conversation was saved |

The `origin` of the session events and `answeredBy` are objects with a `kind`: `user`, `automation`, `task`, `chatChannel`, `assistant`, `delegation`, `cli`, or `extension` with the extension's `instance`; the `origin` of `turn.completed` is one of the strings listed in its row. The git events cover commits and pushes Codeg makes itself — from its git panel, or a to-do's merge — not those an agent's own `git` commands make, nor anything done outside Codeg.

`conversation.created` reports every new conversation, whoever started it: one you start or that a prompt creates, an ask about a selection (`origin` `user`), an automation's, a to-do's, a chat channel's (`chatChannel`), an assistant's session (`assistant`), a delegated child, `codeg-cli run`'s and an extension's. It doesn't report a conversation Codeg splits off an existing one to keep its history, nor conversations imported from an agent's own history. The worktree events, likewise, cover what Codeg does itself — worktrees it creates, and worktrees it removes from its branch menu, a to-do's cleanup or a failed `codeg-cli run` — not `git worktree` commands run anywhere else.

## Hooks {#hooks}

A hook gives extensions a say before Codeg acts. An extension declares each one under [`contributes.hooks`](/reference/extensions/manifest#contributes-hooks) with its capability, and answers `hook/run { event, payload }` with the hook's output.

| Hook | Capability | Input | Output |
| --- | --- | --- | --- |
| `session.open.before` | `hooks:session` | `agent`, `folderId?`, `conversationId?`, `workingDir?`, `reason` (`new`, `resume`, `load` or `fork`), `origin` | `env?`, `mcp?`, `instructions?`, `deny?` |
| `prompt.before` | `hooks:prompt` | `conversationId?`, `folderId?`, `agent`, `kind` (`prompt`, `steer` or `feedback`), `origin`, `text`, `attachments?` | `replace?`, `removeAttachments?`, `append?`, `deny?` |
| `permission.request` | `hooks:permission` | `conversationId?`, `folderId?`, `agent`, `requestId`, `toolCall`, `options` | `decision?`, `reason?` |
| `hostTool.before` | `hooks:hostTool` | `conversationId?`, `folderId?`, `agent`, `tool` (`{ kind: "writeFile", path }` or `{ kind: "terminal", command, args?, cwd? }`) | `deny?` |

How a hook runs:

- **In a chain.** Every extension that handles the hook runs in turn, in the order of their extension ids, each seeing what the ones before it changed. A `deny` — `{ "reason": "…" }`, shown to the user — stops the chain and the action.
- **Only the listed output fields count.** A field the hook doesn't take is dropped and logged; a field it takes in the wrong shape makes the hook fail.
- **A failure** — an error, a timeout, an invalid answer — is handled by the hook's `onError`: `pass` (the default) carries on as if that extension hadn't answered, `deny` stops the action. For `permission.request`, `deny` rejects with the request's reject option — the one `reject_once` option if there's exactly one, else the one `reject_always` — and asks the user when neither matches a single option.
- **Time limits**: 3 seconds per hook by default and at most 10, 10 seconds for the whole chain, and at most 5 seconds of waiting for a resident process that's still starting.
- **Stopping a send** while `prompt.before` runs ends it at once: nothing is sent, the user gets the draft back, and Codeg cancels the hook calls still running (`$/cancelRequest`).
- **Answers from a stale activation are dropped**: an extension turned off, reloaded or updated while its hook ran doesn't change anything.
- **Every change shows.** A rewrite, a refusal or an automatic answer leaves a note in the session.

And what each hook's output does:

- **`session.open.before`** runs before each real start of an agent process for a session, and before a fork inside a running agent (`reason: "fork"`) — not when an already running session is reused, and never for Codeg's own probes or one-shot sessions. `env` adds environment variables to the agent process; when two extensions set the same name, the later one in id order wins — names starting with `CODEG_` included — and a fork ignores `env` because it shares its parent's process. `mcp` is a list of `{ id, enabled?, env? }` for the extension's **own** declared servers: turn one on (`true`) or off (`false`) for this session, and add environment variables to it — but not for an agent the server's `agents` list leaves out. `instructions` are text for the agent, each at most 8 KiB and 32 KiB per start across all extensions; one that doesn't fit is dropped.
- **`prompt.before`** sees every prompt sent to an agent: the ones you type, automations', to-dos', chat channels', assistants', delegations' and extensions' — and steers typed during a turn, and feedback the agent pulls. `replace` replaces the text; `removeAttachments` lists attachment `id`s to drop (attachments can't be added); `append` adds `{ text, visible? }` blocks — `visible` defaults to `true`; with `false` the text reaches the agent in a hidden extension-context block, at most 32 KiB per extension. A `deny` keeps the user's text in the composer and shows the reason.
- **`permission.request`** runs after Codeg's own automatic answers, and not at all for sessions under an explicit policy — `codeg-cli run`'s permission policy, one-shot sessions, chat channels. `decision` is `allow_once`, `allow_always`, `reject_once`, `reject_always`, or `ask` (the same as leaving it out: the user decides) — the Agent Client Protocol's words; there is no `deny`. [`permissions/respond`](/reference/extensions/host-api#permissions-respond) takes the same words but refuses `ask` with `invalid_params`, since it answers nothing. Codeg picks the request's one option of that kind; when there's none, or more than one, the user is asked. Across extensions the first rejection wins, then the first allow, else the user decides. An allow is turned into `ask` when any extension in the chain failed — whatever its `onError` — or the request's raw input was cut short (`rawInputTruncated`, past 1 MiB). The user's **Answer permissions automatically** switch, per extension, turns its answers off.
- **`hostTool.before`** runs after Codeg's own checks of the path or command, when Codeg is about to write a file or run a terminal command for an agent. It can only refuse: what Codeg's own policy refused stays refused.

## Error codes {#error-codes}

A failed request is answered with a JSON-RPC error object, `{ code, message, data? }`. The same codes come back from Codeg's host API and are what Codeg reads when an extension's handler fails. Treat a code not listed here as "the operation failed".

| Code | Name | Meaning |
| --- | --- | --- |
| `-32700` | `parse_error` | The message isn't valid JSON |
| `-32600` | `invalid_request` | The message isn't a valid request, or a request was sent as a notification or the other way round |
| `-32601` | `method_not_found` | No such method — or the method exists but can't be called from where it was called |
| `-32602` | `invalid_params` | The params don't match the method's schema |
| `-32603` | `internal_error` | The handler failed for a reason of its own |
| `-32001` | `capability_denied` | The extension wasn't granted the capability the method needs |
| `-32002` | `not_found` | What the call names doesn't exist |
| `-32003` | `conflict` | The call lost to a concurrent change: already answered, already exists, changed since |
| `-32004` | `unavailable` | The other side can't serve this now: the process isn't running, the activation was revoked, extensions are switched off |
| `-32005` | `timeout` | The call ran out of time |
| `-32006` | `rate_limited` | Too many calls in flight or waiting |
| `-32007` | `invalid_state` | The call isn't allowed in the current state, such as a state-changing call while a hook runs |

With extensions switched off, every host call fails with `unavailable` and `data` `{ "extensionsDisabled": true }`.
