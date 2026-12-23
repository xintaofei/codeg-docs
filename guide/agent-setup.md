---
title: Per-Agent Setup
description: Agent by agent, what's particular to each one Codeg drives — how it signs in, the switches on its settings pane, and the quirks worth knowing — from Claude Code and Codex to Kiro, ZCode, TRAE CLI, Command Code and MiniMax Code.
---

# Per-Agent Setup

Every agent gets the same general controls in **Settings → Agents** — the enable switch, preflight, environment variables, [system instructions](/guide/agents#system-instructions) where the agent has a global instructions file, and the raw config editor where it has one — and those are covered in [Working with Agents](/guide/agents). Beyond them, each agent's detail pane carries what is particular to that agent: how it signs in, the switches its CLI understands, and the quirks worth knowing before you rely on it. This page goes through them one agent at a time, in the order of the Agent List.

The roster itself — who builds each agent, what it runs on, where it keeps its sessions — is [Supported Agents](/guide/supported-agents), and the sign-in routes they share are in [Authentication & Models](/guide/authentication).

## Claude Code

Anthropic's coding agent. What Codeg installs for it is the **`claude-agent-acp`** adapter rather than the `claude` CLI — [ACP adapters](/guide/supported-agents#acp-adapters) explains the difference — and the adapter reads the same `~/.claude` directory, so the login you already have carries over. The pane signs it in with **Official Subscription**, a **Custom Endpoint**, or a saved [Model Provider](/guide/authentication#save-and-reuse-a-model-provider). With either of the last two, a **Let Claude list the gateway's Claude models** switch has Claude Code ask that API URL for its models and keep the ones whose IDs contain *claude* or *anthropic*; it's off by default and works by setting `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY`.

Two things Claude Code's adapter does show up in Codeg since **0.37.0**: it [suggests your next prompt](/guide/conversations#let-claude-code-suggest-the-next-prompt) — for one more request after most turns — and [Remote Control](/guide/conversations#continue-on-your-phone-—-remote-control) lets you carry a session to your phone. Custom subagents you've defined for Claude Code appear as an **Agent** option on the composer's settings button.

**New sessions start in Auto.** Since **0.42.1** (Claude Code 2.1.318), a session with no `permissions.defaultMode` of yours starts in Claude Code's **Auto** mode instead of **Manual** — unless the model can't run Auto, in which case it starts in Manual. In Auto, writes inside the working directory go ahead without asking, and the commands Claude Code reviews are judged by its own classifier rather than by a [permission card](/guide/conversations#activity-timeline). Codeg doesn't override it: a mode you've picked in the composer wins, then your `permissions.defaultMode`, then Auto. Since **0.48.0** a mode picked in a conversation stays with that conversation, across reconnects; new conversations start on the mode you last picked in a fresh Claude Code conversation, before sending its first message. Changing the mode in a conversation that has already started doesn't change that default. Starting with **0.54.0** and adapter **0.117.0**, if an API gateway cannot perform the classifier check, Auto shows a permission card and makes **No** the primary button. Older adapters can refuse those actions outright. Claude Code's `disableAutoMode` setting removes Auto from the list.

**Show Claude's thinking summaries.** Since **0.41.3**, a switch under Claude Code's **Environment Variables** shows a summary of Claude's reasoning, where Claude Code otherwise shows only the notes it writes between tool calls. It costs no extra tokens and needs claude-agent-acp 0.99.0 or later. It's off by default and works by adding `CLAUDE_CODE_THINKING_DISPLAY=summarized` to the variables, so it's saved with **Save environment variables** and reaches sessions you open or reopen afterwards.

**Fable 5.2.** Since **0.42.2** (Claude Code 2.1.321), *Fable* means Fable 5.2. Through an API gateway, a Fable 5.1 pick you'd saved moves to the Fable row rather than falling back to the default model. With a claude.ai login that still lists Fable 5.1, the pick stays on 5.1. → [Authentication & Models](/guide/authentication)

**Narration, refused requests and `/clear`.** Since **0.58.0** (claude-agent-acp 0.119.0) the notes Claude writes between tool calls show as ordinary reply text, live and when you reopen the conversation, where they used to be filed under its thinking. Since **0.55.0** an HTTP 403 from the service or a gateway shows as a service error with **Retry** rather than a request to sign in again (a revoked login still asks you to), and a typed `/clear`, `/reset` or `/new` is refused with an explanation: start a new conversation in Codeg instead.

### Attribution and telemetry {#claude-code-attribution-and-telemetry}

Claude Code's pane carries two switches that Codeg deliberately ships opposite to Claude Code's own defaults:

- **Send attribution/billing identifier to the API** — **off**, so Codeg doesn't add the identifying header.
- **Disable telemetry or redundant network requests** — **on**, so non-essential traffic stays off.

Codeg writes both explicitly rather than leaving them implied, so what the pane shows is what's applied. Flip either back if your setup needs it — a managed account that bills by attribution header, say. → [Privacy](/reference/privacy)

### Prompt cache lifetime {#claude-code-cache-mode}

Since **0.45.0** a **Cache mode** card, after those two switches in Claude Code's **Config Management** and shown whichever way you sign in, sets how long Claude Code's prompt cache lasts. Claude's default is five minutes; each switch moves one part of the work to an hour:

- **1-hour cache for the main agent** — writes `"promptCacheTtl": "1h"`.
- **1-hour cache for subagents** — writes `"subagentPromptCacheTtl": "1h"`, which covers Claude Code's subagents, workflows and background helpers.

The trade-off is on the card: a one-hour cache survives long breaks, but writing to it costs more than writing to the five-minute one. Both are **off** by default. They're top-level keys in Claude Code's own `~/.claude/settings.json`, not environment variables, and turning a switch off deletes its key, back to Claude's default. The card always writes that default path: if you've moved Claude Code's home with `CLAUDE_CONFIG_DIR`, set the keys in that home's `settings.json` yourself. A switch reads on only when its key is exactly `"1h"`, and it follows the **Native JSON Config** below it, so an edit there moves it; while that JSON is invalid, both switches are disabled. Save with **Save Config Management**. → [Token Usage](/guide/token-usage)

## Codex

OpenAI's coding agent, also driven through an adapter, **`codex-acp`** — see [ACP adapters](/guide/supported-agents#acp-adapters). It's the agent that signs in *inside* Codeg: choose **Official Subscription** and **Log in with ChatGPT** shows a code and a link to approve in your browser. → [Sign in with a subscription](/guide/authentication#sign-in-with-a-subscription)

### Model management {#codex-model-management}

The **Models** section gathers the list source, selected models, custom entries and refresh status. Choose **Codex built-in** to use the installed Codex catalog, or **From the provider** for the endpoint's own list. When a saved Model Provider is bound, edit its source in that provider's settings. → [Fetch models from your provider](/guide/authentication#fetch-models-from-your-provider)

Choose which models Codex should expose and use the star to set a default. Custom entries can clone a native GPT model or use an **OpenAI-compatible** template for a gateway that accepts plain Responses requests. That template disables code-mode tools, native multi-agent, responses-lite and the custom apply-patch tool.

Automatic provider refresh keeps the last working list if a request fails. The **In use by Codex** status shows the applied list and **Refresh now** retries it. Apply picker changes and save the settings before reconnecting a session.

Since **0.55.0** (Codex 0.177), Codex's built-in catalog defaults to **GPT-6.3 Astra**; GPT-6.2 Sol, the default before it, and GPT-6.2 Astra are still listed. Since **0.48.0** the composer's model list shows the reasoning-effort range beside each model that reports one, unless every model would show the same range — GPT-5.5 stops at *Xhigh*, the Luna models at *Max*, GPT-6.3 Astra goes one past *Ultra* to *Persistent*, the rest go up to *Ultra*. Codex's built-in **Vertex AI** provider (`gcp`) is left alone: binding a provider or flipping the **Enable WebSocket** switch never writes into a `[model_providers.gcp]` table, which Codex accepts only a few keys in.

**A conversation stays on its provider.** Codex binds each conversation to the model provider it started on. Switching between **Official Subscription** and a custom endpoint changes that provider, so since **0.42.2** reopening a conversation started on the other one shows a notice instead of quietly starting an empty session: switch back to that provider and reload, or start a new conversation. The notice ends with Codex's own sentence naming both providers. Codex 0.170 changed that refusal's wording, and since **0.47.0** Codeg recognizes the new one too.

**When saved permissions no longer fit.** Since **0.56.0** (codex-acp 2.16), a conversation whose saved permissions match none of the modes Codex offers now — a managed policy has since removed that mode, say — shows a notice instead of opening as an empty session. Set a **Sandbox mode** in Codex's settings and reload, or start a new conversation.

### Sandbox and approvals {#codex-sandbox-and-approvals}

Codex's pane has a **Sandbox & approvals** group — the two questions of how much it can touch and when it stops to ask:

- **Approval policy** — **On request**, **Never**, or **Granular**. Granular controls shell escalations, policy-rule prompts, skill scripts, permission requests and MCP prompts separately; a disabled category is auto-rejected. The retired **Untrusted** value must be replaced before Codex can start.
- **Sandbox mode** — what it can write: **Read-only**, **Workspace write**, or **Full access (no sandbox)**. Workspace write adds **Extra writable folders** (absolute paths, one per line), plus switches for **network access** and whether to exclude **TMPDIR** and **/tmp** — all off by default.

Two things to know: these go into your global `~/.codex/config.toml`, so the `codex` CLI and its IDE sessions pick them up too; and they're **thread defaults**. What an ordinary prompt runs under is the **mode** the session is in, and Codeg derives the mode a session *starts* in from these two settings; after that, the composer's mode picker decides. Since **0.56.0** (codex-acp 2.16.1) the **Workspace access** and **Auto review** modes keep the **Extra writable folders** and **network access** you set here; with an older adapter, those reach only the turns Codex starts by itself (`/goal`, `/review`, `/compact`). Restart a session to apply a change. On Windows, workspace write falls back to read-only unless you've enabled Codex's experimental Windows sandbox.

#### Codex's modes {#codex-modes}

The composer offers Codex's own four presets, named in English in every language. Since codex-acp **2.0** (Codeg **0.32.3**) they are:

| Mode | What it may write | Who answers an escalation |
| --- | --- | --- |
| **Read-only** | Nothing — Codex asks before every edit | You |
| **Workspace access** | The workspace | You, for anything beyond it |
| **Auto review** *(default)* | The workspace | A model, which screens each request and asks you only about what looks unsafe |
| **Full access** | Anything — no sandbox | No one: nothing is asked |

*Auto review* was called *Approve for me* before 2.0. And a session you'd left on *Ask for approval* now opens on **Read-only** — which is stricter than it sounds, because on adapters 1.7 to 1.13 that preset carried a **writable** workspace: those versions shipped no read-only sandbox at all, and 2.0 restored it. Pick **Workspace access** to edit the workspace freely again while being asked about everything else.

The mode a session **starts** in comes from your config:

| In `~/.codex/config.toml` | The session starts in |
| --- | --- |
| `sandbox_mode = "read-only"` | Read-only |
| `workspace-write`, approval `never` | Auto review |
| `workspace-write`, any other approval | Workspace access |
| `danger-full-access`, approval `never` | Full access |
| `danger-full-access`, any other approval | Workspace access — the sandbox is tightened rather than the approvals dropped |
| no `sandbox_mode` | Since codex-acp 2.16.1, what Codex resolves for the workspace (a project's `.codex/config.toml` can set it), else Auto review |

Since **0.42.2** (codex-acp 2.6.0), permission profiles you've defined yourself as `[permissions.<id>]` tables are offered too, listed under **Permission Profiles** after the four presets, and an active custom `default_permissions` profile is the mode a session opens in.

On an adapter older than 2.0, the two *Workspace access* rows start in Auto review instead. Full access is only ever the result of an exact match on both settings — nothing is inferred into it — and a `default_permissions` profile in the file takes Codeg out of the derivation entirely, since Codex resolves through that profile and a derived mode would override it.

::: warning Untrusted is retired
Current Codex no longer accepts `approval_policy = "untrusted"`: it refuses to start in Codeg, its own CLI and IDE sessions. Choose another policy and save. Use **Read-only** sandbox mode when you need a session that cannot edit files.
:::

Other options in the same pane:

- **Allow questions in Default mode.** Codex will only call its `request_user_input` tool in *Plan* mode, so in an ordinary turn its question is refused outright and **no question card ever reaches you** — the agent asks, gets told the tool is unavailable, and carries on guessing. Turning this on lets it ask in ordinary turns too. It writes `[features].default_mode_request_user_input` into your `~/.codex/config.toml` — the same key Codex's own `codex features enable` would set, and the flag is still under development upstream. Feature flags resolve when a thread is created, so it **takes effect on your next session**, not the one you have open. The switch governs that blocking tool. Since **0.42.2** (Codex 0.166), GPT-6 models can also ask **without stopping**, in any mode: the question shows on the usual card while Codex keeps working, your answer is steered into the turn, and a question still open when the turn ends is closed.
- **Suppress under-development warning.** While an under-development flag such as the one above is on, Codex shows an *Under-development features enabled* notice each time it connects. Since **0.49.0** this switch hides it, by writing `suppress_unstable_features_warning = true` at the top level of `~/.codex/config.toml`; turning it off removes the key. The switch edits only that key in the pane's copy of the file, but **Save Codex Config** saves the whole pane, so the save can still tidy keys Codeg manages, such as dropping an unused `[model_providers.codeg]` table that holds only Codeg's own keys. It's off by default, and the same key under a `[profiles.<name>]` table isn't reflected. Open sessions aren't marked for a restart.
- **Default model.** The default set in the model list or provider model field takes precedence. With neither configured and no session model selected, Codex uses its own default; choose a model explicitly if your provider does not serve it.

Since **0.39.0**, the settings pane no longer offers the obsolete **Enable Skills** or **Enable Fast** switches. Choose the speed in the composer's agent settings instead: since **0.56.0** (codex-acp 2.16) that's one **Speed** setting — *Standard*, *Fast* and, where the model offers it, *Ultrafast* — in place of the *Fast* switch, and a Fast pick you'd saved carries over. The **WebSocket** switch appears only for a configured custom provider whose endpoint supports Responses over WebSocket, and is hidden for **Official Subscription** and built-in providers.

### When Codex stops a turn {#codex-when-it-stops-a-turn}

- **A hook says why.** Since **0.46.0** (codex-acp 2.7.0), when one of your Codex hooks blocks a prompt or stops a turn before Codex has replied, the turn ends with a failure line in the hook's words — *UserPromptSubmit hook blocked the prompt: …* — and the notification reads *A hook stopped Codex before it replied.*, where Codeg used to report an empty reply. Codex doesn't record a blocked prompt, so that exchange is gone when you reopen the conversation, and the notice isn't shown again. A tool call blocked by a `PreToolUse` hook shows the notice live, and Codex answers on.
- **A spend limit isn't retried.** Since **0.49.0** (Codex 0.172), a turn stopped by an API key, project or organization spend limit reads **Limit reached**, with no **Retry**, since Codex won't retry it. → [When a turn fails](/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure)
- **Forking at a reply with memory citations works.** Since **0.48.0** it forks at that reply, where it used to fail.
- **Turns Codex starts on its own stream live.** Since **0.51.0**, a turn Codex starts without a prompt from you — a `/goal` continuation, say — shows up as it runs, where it used to appear only after a reload. **Stop** on such a turn, or a new prompt of yours taking over, also answers any question or plan approval it was waiting on, and on a [to-do](/guide/tasks) in review the task's change counts follow what it did. With codex-acp **2.13.0**, Codex's MCP tool calls carry the right tool name, and a question you decline or cancel shows as declined.

## Gemini

Google's official Gemini CLI, run through `npx`. Choose **Google Login** and run `gemini` once in a terminal to finish Google's sign-in, or use a **Custom Endpoint** or a saved [Model Provider](/guide/authentication#save-and-reuse-a-model-provider). Its sessions live under `~/.gemini`, which `GEMINI_CLI_HOME` relocates by naming the directory *above* `.gemini` — not the same convention as Antigravity's `GEMINI_HOME`. → [Where each agent keeps its sessions](/guide/supported-agents#where-each-agent-keeps-its-sessions)

## OpenClaw

A personal AI assistant you self-host, run through `npx`. It **refuses MCP servers handed to it over ACP**, so none of yours reach an OpenClaw session and it can't lead a [delegation](/guide/multi-agent) — though another agent can delegate *to* it. Its session store, `~/.openclaw/agents/`, can't be relocated.

## OpenCode

Codeg recommends **OpenCode 2.6.6** since **0.57.0** and requires **2.0 or later**. It downloads a native binary for your platform or uses your own installation. Upgrade an existing 1.x copy before opening a conversation; preflight reports it as unsupported.

OpenCode 2 can turn a session away while its plugins are still activating. Since **0.47.0** Codeg waits and retries for up to about 20 seconds when that happens; if OpenCode still isn't ready, the connection fails and the conversation stays bound to its original session — **Reconnect** tries that session again once OpenCode is ready — rather than being replaced by an empty one.

### Providers and models {#opencode-providers-and-models}

Use **Connect Provider** for providers in OpenCode's catalog, or **Custom providers** for an endpoint you define yourself. API keys go into OpenCode's own credential store. Providers that require OAuth are signed in through `opencode auth login` in a terminal. **Fetch models** lists a custom endpoint's models; select the main and small models from the available choices. Since **0.42.0** those two lists leave out providers you haven't enabled and models OpenCode 2 marks `disabled`; the composer's model picker still lists everything OpenCode reports.

The editor follows OpenCode 2's `providers` configuration and keeps comments, formatting and unrelated fields in `opencode.jsonc` or `opencode.json`. Its native JSON editor is available for fields without a visual control.

### Permissions without the JSON {#opencode-permissions-without-the-json}

The **Permissions** card edits OpenCode 2's ordered `permissions` array. Each rule has an `action`, a `resource` and an `effect` of `allow`, `ask` or `deny`:

- **Auto-accept every permission** replaces the per-tool rules with one allow-all rule and clears agent overrides and legacy tool toggles that could still prompt. Hard denies in policies still apply.
- **Global default** sets the `*` rule for actions without a more specific override. **Unset** follows OpenCode's own policy.
- **Per-tool permissions** cover shell commands, edits, reads, paths outside the project, sub-agents, skills, search and web access. OpenCode 2 uses **shell** as the action for commands.
- **Fine-grained rules** match commands, paths, URLs or other tool targets; `*` matches any characters, `?` one character, and a leading `~` expands to your home directory for paths.

The **last matching rule wins**. Codeg writes the global rule first, then each tool's general rule before its patterns. **Fix order** repairs an ordering it can safely normalize; overlapping patterns that need a decision stay in the native editor. Agent-specific overrides are shown because they apply after these rules.

Legacy 1.x `permission` and `tools` blocks are read, and the next visual edit converts them to `permissions`. JSONC comments and unrelated settings survive. An unreadable file or unrecognized rule shape pauses visual editing instead of overwriting it.

### Plugins and behavior {#opencode-plugins-and-behavior}

Use plugins built for **OpenCode 2**. The plugin manager accepts npm packages and local directories and writes the `plugins` list; OpenCode installs package plugins when the next session starts. Entries from the old `plugin` list are marked **OpenCode 1 list** and move to `plugins` on the next add or remove.

The behavior and compaction controls also use OpenCode 2's settings. Since **0.41.4**, **Reserved tokens** — the room kept free before automatic compaction, `compaction.buffer` — takes a share of the context window, from `1%` to `99%` (such as `20%`), as well as a token count; left empty, OpenCode keeps 15% of the window free, at least 16,000 tokens. Since **0.46.0** (OpenCode 2.3.1 or later), **Background compaction** writes `compaction.background`. Left unset it's **on**, as in OpenCode itself: summaries are prepared in the background, and even the ones never used cost tokens, so turn it off to save them. Legacy settings that OpenCode ignores are identified in the panel — an old `experimental.background_compaction` among them — with **Remove** to clear them. A plain save keeps them: click **Remove**, or change **Background compaction**, which drops the old key, then **Save OpenCode Config**; **Sharing** is no longer effective. **SSE MCP servers are unsupported**: use streamable HTTP if the server offers it, or leave OpenCode out of that server's assignments. → [MCP Servers](/guide/mcp#choose-which-agents-get-a-server)

Conversations show form questions, scripts and background sub-agent progress. Saved history reads OpenCode 2's compaction records, command exit codes, media attachments and delegation links, including parallel delegations; since **0.42.3** a command that timed out or was terminated no longer reads as successful.

**Skills are back in the `/` menu** since **0.42.0**. OpenCode 2 doesn't announce its skills, so Codeg finds them where OpenCode loads them from — `.claude/skills`, `.agents/skills`, and the `skill` or `skills` folder of OpenCode's config directory and of each `.opencode` folder — in your home folder and in the session's folder and every folder above it. Skills set by a `skills` path in OpenCode's config, or registered by a plugin, aren't listed. Since **0.52.0** (OpenCode 2.4.5) a session opened **in OpenCode's global config folder itself** — `~/.config/opencode`, say — lists the skills in that folder's `.claude`, `.agents` and `.opencode` folders as its project's, and none from the folders above it, as OpenCode does; before, it listed only your global skills.

**Goals.** Since **0.53.0** with OpenCode 2.4.6, goal status changes appear as cards in the live conversation and its reopened history. Use `/goal pause`, `/goal resume` or `/goal clear` to control the goal. Its individual rounds run without incremental activity in the conversation.

::: warning What OpenCode doesn't report yet
`/init` and `/review` answer at once and run without progress updates. The session can stall if one of their steps needs approval. Results of background commands don't render as they arrive: load them with **Load background activity** when that button appears at the bottom of the conversation, or reopen the conversation.
:::

**Code Mode and context usage.** Since **0.54.0**, Codeg uses the job metadata from **OpenCode 2.5 and later** to link background image and video jobs to the tool calls that launched them. For OpenCode 2.4.x Code Mode records, it uses the *Image job … started* or *Video job … started* line the script returns. Codeg also displays pending calls that OpenCode 2.5 reports as **Interrupted** when a script ends and reads the current models.dev catalog cache to improve context reporting for models with service tiers.

**What OpenCode 2.6 changes.** A sub-agent can start sub-agents of its own, two levels deep by default; **Sub-agent depth** in the behavior controls sets the limit, and `1` stops it. And a Claude model with a context window above 432,000 tokens now runs with 432,000, which is what the context ring measures against, unless your OpenCode config declares a window for that model.

## Cline

An autonomous coding-agent CLI, run through `npx`.

::: warning Cline on macOS 27
macOS 27 kills Cline **3.0.65 and earlier** at launch, because those builds carry a broken signature — the CLI exits at once, and a session dies within a second of starting. On Apple Silicon, builds from **3.0.66** on pass the signature check, **3.0.73** — the version Codeg bundled in **0.37.0** — included; if yours is older, press **Upgrade** in Settings → Agents. The **Intel** build of 3.0.66 through 3.0.77 — the version Codeg recommends since **0.57.0** — still fails the strict check, and whether macOS 27 stops it has not been tested.
:::

Three changes from 0.36 and 0.37 are worth knowing:

- **No Codeg tools.** Cline never connects the MCP servers handed to it over ACP, so since **0.36.0** Codeg stops handing it its companion. That means no [delegation](/guide/multi-agent), live feedback, question card, browser or computer-use tools in a Cline session — and nothing in the app says so. The MCP servers in Cline's own settings, which [Harness Engineering](/guide/harness) → **MCP** writes to, keep working.
- **It stays on the version Codeg installed.** Since **0.37.0** Codeg launches it with `CLINE_NO_AUTO_UPDATE=1`, so Cline no longer updates itself to its newest release once a conversation closes.
- **Switching the model mid-conversation works**, and so does the model Codeg reapplies when you reopen a Cline conversation: since **0.37.0** each session runs in the `cline --acp` process Codeg started, rather than on Cline's shared hub. **Plan** and **Act** still only take effect when Cline starts working on a conversation, so switching after the first message does nothing until Cline changes that.

Cline has announced that **Cline credits** and **ClinePass** end on January 15, 2027. Once Cline switches them off, a turn on either of those providers fails with a message asking you to choose another provider.

## Hermes

Nous Research's self-improving agent, which manages its own stable of model providers.

::: info Hermes moved to npm in 0.24
Hermes used to be the one Python entry, installed through `uv`. Upstream retired that channel — PyPI stops at **0.19.0** — so Codeg's managed install is now an npm package pinned to an exact, audited version, whose install step checks out the official Hermes release and bootstraps **its own isolated Python environment** inside the package — Python 3.14 since **0.35.0**, and upgrading rebuilds it. You still don't manage a Python environment; it just isn't `uv` on your machine any more. Config and credentials stay exactly where they were, in `~/.hermes`.

Two practical consequences: the managed install honors **`HTTP_PROXY` / `HTTPS_PROXY`** for its own downloads, and if you have Hermes from the **official installer**, that copy still wins over the managed one — it self-updates, so Codeg defers to it rather than shadowing it. Codeg looks on the app's `PATH` first, then in `~/.local/bin`, then in npm's own folder, so a different `hermes` that comes first on that `PATH` still takes precedence. The `~/.local/bin` step is new in **0.35.0**: the installer puts Hermes there, a desktop app's `PATH` often lacks it, and Codeg used to miss that copy when it wasn't started from a terminal.
:::

### Pick a provider {#hermes-pick-a-provider}

Hermes is a special case — it manages its own stable of model providers, so instead of a single key it has its own config pane with a **provider** dropdown, grouped three ways:

- **API key** providers — enter your key (and a base URL, if the provider needs one) plus a model name. The key is saved to Hermes's own `~/.hermes/.env`.
- **OAuth** providers (Nous, OpenAI Codex, Gemini, GitHub Copilot, and more) — no key to type; click **Run Hermes setup** and Hermes authenticates you in a terminal.
- **AWS** (Bedrock) — uses your existing AWS credentials from the environment.

For anything the pane doesn't cover, **Open Config Folder** reveals `~/.hermes`, and an Advanced section lets you edit Hermes's `config.yaml` directly.

In the conversation, Hermes now offers models grouped by provider and a mode selector, and since **0.42.0** a **reasoning effort** setting beside them — for a self-updated Hermes from the official installer too. Reopening a session restores those choices. Since **0.42.1** (Hermes 0.23) a model picked during a turn applies from the next message. With Codeg's own provider config, Hermes 0.23 names its models differently, so a model you'd saved under the old name isn't reapplied — the session starts on the configured model; pick it again.

**Its own MCP servers work again.** Hermes **1.0.8**, the version Codeg pins since **0.57.0**, fixes a problem of the versions before it: in a session that also receives servers from Codeg — any session with [codeg-mcp](/guide/multi-agent) attached — every call to a server in Hermes' own `config.yaml` failed, including those you assign to Hermes in [Harness Engineering → MCP](/guide/mcp). If you run an older Hermes from the official installer, update it.

::: warning Hermes: two things to watch for
- **One conversation can take others down.** This is still the case on 1.0.8. Hermes conversations share one background service, started by the first of them. On Linux, Windows and some macOS setups, disconnecting that first conversation stops the service and interrupts turns running in the other Hermes conversations; a prompt sent a few seconds later works again.
- **A provider it can't reach looks like a hang.** When the network to its provider is down, Hermes 1.0.8 waits for it to come back, for up to six hours, and shows nothing meanwhile. Press **Stop** to end the turn.
:::

## CodeBuddy

Tencent Cloud's coding assistant, run through `npx`. Sign in by running `codebuddy` once in a terminal, and Codeg picks that login up.

A conversation started in CodeBuddy's own terminal on **2.168.2** runs every step through a single REPL tool, so in Codeg it shows one **REPL** card per step; conversations you start in Codeg aren't affected. Since **0.36.0** a reopened conversation shows a slash command the way you typed it, not the prompt it expanded to. Since **0.41.2**, stopping CodeBuddy no longer loses the next queued message: Codeg holds it briefly, because CodeBuddy ignores a prompt that arrives right after a stop. Since **0.44.0** (CodeBuddy 2.184.0) Codeg leaves out the line-range hint CodeBuddy adds to every file it reads, so previews and line numbers stay right, live and in history; and since **0.49.0**, on CodeBuddy 2.186.0 or later, its context compactions show as the usual compaction divider, live and in history. After a `/new` or `/clear`, CodeBuddy takes no more messages in that session; since **0.59.0** Codeg then disconnects, and **Reconnect** picks the conversation up again. → [Activity timeline](/guide/conversations#activity-timeline)

## Kimi Code

Moonshot AI's CLI coding assistant, run through `npx`. Since **0.59.0** Codeg recommends Kimi Code **2.11.0**, which can take a message [in the middle of a turn](/guide/conversations#talk-to-an-agent-mid-turn) and requires **Node.js 24.15.0 or later** on the machine running the agent. If your account is on **kimi.ai** rather than kimi.com, signing in needs `kimi login --region global`. Without the flag the CLI always targets kimi.com and a kimi.ai account has no way in — Codeg's login hint names it for you.

### Provider, model, and reasoning {#kimi-code-provider-model-and-reasoning}

Kimi Code is the other agent with a pane of its own, rebuilt in **0.23**. The reason is a quirk of the CLI: `kimi acp` only accepts a **stored login token**, never a key handed to it at launch. So an API key can't simply be passed through — Codeg writes a **managed provider** into `~/.kimi-code/config.toml` and seeds a local gate token so sessions can open at all. Inference still runs on your key; the token only unlocks the door.

**Credential** — two mutually exclusive routes:

- **API key** — pick the provider shape from six Kimi accepts (**Kimi / Moonshot**, **OpenAI** in either Chat Completions or Responses form, **Anthropic**, **Google Gemini**, or **Google Vertex AI**, which uses your GCP credentials and takes no key at all), then a base URL where one is needed. Moonshot's two regions — `api.moonshot.ai` and `api.moonshot.cn` — are one click apart.
- **Sign in with a Kimi account** — run `kimi login` in a terminal and Codeg reuses that login, storing nothing. Saving this way removes the API-key gate token.

**Model** — the model id written to `config.toml`, plus **Max context size**. That second field looks optional and isn't: Kimi's schema requires it, and without it Kimi discards the entire model block and every prompt comes back empty. It defaults to **262144**. **Test & list models** calls your key and reports what it can actually reach, so a typo shows up as *this model is not in the list* rather than as a *model not found* mid-conversation. Kimi Code 2.10.1 and later send an image only to a model that declares image input or that Kimi knows by name; since **0.56.0** Codeg declares it on the model it writes, so if you set your key up earlier and Kimi says it can't see your images, save this pane once more.

**Reasoning** — Kimi only offers a **Thinking** picker in the composer when the model declares a reasoning capability, so this section declares one for it. **Levels offered** become the picker's rows and are forwarded to the provider verbatim, so pick ones your model accepts; choose none and the composer falls back to a plain Off / On toggle. You can set a **default level** (or let Kimi choose), and for a model that always reasons, drop the *Off* row entirely. Changes take effect on new sessions.

**Advanced** holds **Credential placement** — inline `api_key` versus the provider's env sub-table — and a raw editor for `config.toml`, which overwrites the whole file verbatim and replaces everything the structured fields above set.

**History reads the way it did live.** Since **0.35.2**, on Kimi Code **2.2.0**, a reopened conversation shows your prompts as you sent them: attachments as badges and thumbnails rather than raw `<resource>` text, a skill or command you invoked as `/name args`, and no internal prompt standing in for your message on a turn Kimi started itself. Titles leave attachment text out, name a mentioned file by its name, stop at 100 characters, and no longer flip between two versions.

::: warning A leftover environment variable wins
`kimi acp` reads the `KIMI_MODEL_*` family — `KIMI_MODEL_BASE_URL`, `KIMI_MODEL_API_KEY`, `KIMI_MODEL_NAME` — *before* `config.toml`, so one left in the agent's [Environment Variables](/guide/agents#configure-an-agent) silently overrides everything this pane writes. The pane warns you while any is still set, and saving clears them — so what you can see is what's in force.
:::

**Plans, files and MCP sign-ins.** Since **0.41.2** Kimi Code's plan mode no longer ends the turn at its first tool call, and since **0.43.0** (Kimi Code 2.6.0) approving, dismissing or asking for changes to a plan no longer reads as a failed tool. Since **0.41.4** it can read text files up to 16 MiB through Codeg, where most other agents get 2 MiB per read. An MCP server waiting for you to authorize it shows its reconnection status, and since **0.43.0** the link to open in your browser. And since **0.42.1**, saving its MCP servers keeps Kimi's own `environment_id` and `deferred` fields.

**Retries, its own turns and a busy agent.** Since **0.52.0**, on Kimi Code **2.9.0** or later:

- **A retried model request** shows as the [retry line under the composer](/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure) — *retrying attempt 2*, say — the same strip other agents' retries use, and clears when the reply streams again. It used to be spliced into the reply's text and lost on reopen.
- **Turns Kimi starts on its own** — when a background task finishes, a scheduled job runs (one missed while it was closed included), or it's triggered by the system — stream live as turns of their own, where they used to be dropped. **Stop** ends only what's on screen: Kimi doesn't stop its own turn and finishes it.
- **A message Kimi turns away while busy** — while its own turn runs, or a turn you stopped hasn't wound down — isn't lost: your turn stays open, Kimi's output streams into it, and Codeg sends your message again once that turn ends, as often as it takes. Stopping or disconnecting drops it unsent.

If a Kimi Code conversation is active in another client, Codeg reports that it is in use. Finish or release it there before resuming here; Codeg no longer replaces it with a new empty session.

## Pi

A self-extensible coding agent, run through `npx`. It quietly drops the MCP servers handed to it, so it can't lead a [delegation](/guide/multi-agent) — another agent can still delegate to it.

Since **0.39.0**, the model picker follows Pi's **`enabledModels`** setting and lists only the models it allows. A project's **`.pi/mcp.json`** is also covered by the project-trust decision below before Pi starts its servers. This is Pi's own configuration; it does not make Pi accept the delegation tools supplied through ACP. Since **0.42.0** a Pi conversation you reopen shows its history where it could come back empty, and since **0.43.0** a Pi selection question offers only its listed choices, with no **Other**. pi names a session after your first prompt by itself; since **0.48.0** (pi-acp 0.0.35) Codeg no longer takes that name as a title you chose, while `/name` and a rename from a pi extension still retitle the conversation.

**Extension notifications and mid-turn messages.** Since **0.55.0** (pi-acp 0.0.36) a message a Pi extension raises shows as a Codeg notification with Pi's name in front. [Insert into current turn](/guide/conversations#talk-to-an-agent-mid-turn) now hands your message to Pi itself, which takes it as soon as the reply or tool call it's on has finished, without cutting either short. With a Pi older than **0.99.0**, an extension command that never calls the model doesn't end its turn: press **Stop**, or update Pi.

### Project trust {#pi-project-trust}

Pi loads a repository's own `.pi/` files — settings, skills, prompts, and **`.pi/extensions`, which are JavaScript modules that run at pi startup with your permissions**. Whether it does that for a given folder is pi's own trust decision, and since **0.25** it's yours to make.

When you open a Pi session in a repo that ships those files and nothing covers the folder yet, a notice appears in the conversation. **Review…** opens a dialog that names each file it found, marks the ones that **execute code**, and states the two things that are easy to miss: the answer is **inherited by every folder inside**, and it's written to pi's own trust file, so it **applies when you run `pi` yourself in a terminal** too. Trusting a project restarts pi, since it resolves trust once at startup; declining doesn't, because the running process was already skipping those files.

A **Project trust** card on pi's settings page lists every folder you've decided on, with **Revoke** on each row.

::: warning If you used Pi before 0.25
Earlier versions marked **every** folder they launched pi into as trusted, without asking — enough that creating or restoring a Pi conversation on a freshly cloned repo would run whatever `.pi/extensions` it shipped, with no prompt sent and nothing in the transcript. Dropping that behavior doesn't retract the grants it already wrote, so those folders **now block the launch until you confirm them**, and each is listed for review. They're kept rather than deleted because pi's file records no provenance — pruning them would silently revoke decisions you made inside pi yourself. Reported as [#446](https://github.com/spacering-net/codeg/issues/446). → [Privacy & Security](/reference/privacy)
:::

### Reasoning on a custom provider {#pi-reasoning-on-a-custom-provider}

Pi sends a reasoning effort only for a model that **declares** it can think — and an undeclared model has every level clamped to *Off*, which is why the composer's reasoning picker used to snap straight back the moment you touched it on a custom provider.

A **Reasoning** card on pi's page is where you declare it: a switch, the **levels pi accepts** as chips — seven since **0.32.3**, when **Max** joined them — and, folded away, the value each level is sent as, which is what an endpoint expecting `LOW`/`HIGH` needs. The list isn't free-form because pi's isn't; a name outside its seven is refused by the adapter. The default-level select narrows to the levels you actually made available.

Since **0.31.0** a pi model's **context window** comes from pi's own `models.json`, resolved by provider and model id and honouring pi's 128K default for a listed model that declares none. A self-hosted or proxied model therefore shows a real percentage in the context ring, instead of a raw token count or a window pi isn't actually running with.

### What each model can think at, and the Pi it needs {#pi-thinking-levels-and-version}

Since **0.32.3** pi's thinking goes up to **Max** — on the models that offer it, and only those: the two top levels, *xhigh* and *max*, exist only for a model that names them. So the composer's thinking picker lists the levels the **current model** really has, and pi's settings page says, under the level you choose, what pi will do with the selected model — *"offers: off · low · …"*, or, in amber, that the model **doesn't offer** your level and pi will run it at the nearest one it has: the next higher, else the next lower. Models that do offer your level still get it.

Two requirements arrived with it:

- **Pi 0.84.4 or later**, since **0.55.0**. Pi's settings page flags an older runtime in amber. Before 0.81.0 a session doesn't open at all: it fails with a notification that says so, with an **Open Agents settings** button. From 0.81.0 to 0.84.3 it opens, but Pi may still act on a message you inserted after you press **Stop**.
- **Paths that mean the same thing everywhere.** The **Pi command** must be an absolute path or a command name on your `PATH`, and the **agent directory** absolute or under `~/`. A relative one — a `./pi-test.sh` wrapper, say — pointed somewhere different in every workspace, so it's refused inline and nothing saves until it's fixed.

## Grok

xAI's coding agent, run through `npx`. Its pane has an **Authentication method** picker — **Official Subscription** (`grok login`), **XAI API key**, or **Custom endpoint** → [Sign in with a subscription](/guide/authentication#sign-in-with-a-subscription) — and, unlike most agents, a **reasoning effort** dropdown of its own, from low up to **Max**, written into Grok's own config.

Since **0.39.0**, a **custom model** can declare its supported **reasoning-effort levels** on its model card, so those choices appear in the composer too. Codeg also detects a native Grok installation under `~/.grok/bin`, including on Windows. Since **0.42.1**, **Upgrade** really switches Grok to the new version — before, the old build kept running — and after **Uninstall** Grok no longer reads as installed; a copy that Codeg's own npm install left in `~/.grok/bin` isn't taken for a native one. Since **0.42.2** Grok's background sub-agents keep showing their progress after the turn that started them has ended, and since **0.46.0** (Grok 1.0.88 or later) a reopened conversation whose model you've since removed from Grok's config stays on it, and the composer shows that model rather than the first in the list.

## Cursor

Anysphere's coding agent, downloaded as a native binary that carries its own Node runtime. Its **Authentication method** is either the **official subscription** — Codeg shows the `cursor-agent login` command to run — or a **Cursor API key** for headless machines, and both are written into `~/.cursor/cli-config.json`, shared with the CLI. → [Sign in with a subscription](/guide/authentication#sign-in-with-a-subscription)

Since **0.51.0** Codeg also clears a `GROK_BUILD_API_KEY` inherited from the environment it starts in, with either method once it's been saved in this pane: Cursor's CLI from 2026.11.30 reads that variable ahead of `CURSOR_API_KEY`, so a key left there for something else quietly replaced your subscription or saved key. If you do want Cursor to use it, set it in Cursor's own **Environment Variables**.

**Trust a folder before Cursor opens it.** Since **0.55.0** (Cursor 2026.12.14 and later) Cursor won't open a session in a folder nobody has trusted. Codeg shows a notification naming the folder, with **Trust folder**: click it and Codeg records the trust the way Cursor's own prompt does, then reconnects. If your message wasn't sent, send it again. Trusting lets Cursor load the folder's own `.cursor` configuration — rules, MCP servers, CLI settings — so only trust folders whose contents you trust. A folder inside a trusted one counts as trusted too, except that trusting your home folder doesn't cover what's in it, and in **Run Everything** mode Cursor skips the check.

::: warning Cursor: a green light that wasn't
`cursor-agent status` reports itself signed in from the mere **presence** of a token, expiry unread — while the protocol path refuses to open a session on a token within five minutes of expiring, and the CLI has no refresh grant. An aged-out login therefore read **Logged in** forever while every single prompt failed.

Since **0.31.2** Codeg checks the credential against Cursor itself and says what it finds: **Signed in — credential not verified** when a stored login can't be used (usually an expired session — sign in again; the CLI can't refresh a browser login on its own), or the same state naming a **rejected API key** (revoked, expired or mistyped) when that's the method. The sign-in command Codeg offers also works on a **server**, where there is no browser to open: it's prefixed `NO_OPEN_BROWSER=1` so `cursor-agent` prints a URL for you to open on your own machine instead — except on a Windows host, where that POSIX prefix wouldn't run. For an unattended server, use the API key method.
:::

### Families and knobs, not two hundred ids {#cursor-families-and-knobs-not-two-hundred-ids}

Cursor's catalog is one id per *combination* — around two hundred of them — so reaching a thinking level or the Fast flag meant knowing a string like `claude-opus-5-thinking-max-fast` by heart. Since **0.30.0** the model picker on Cursor's settings pane — which sets the model a session starts on — groups that catalog into **families** and puts the variations beside the family name as knobs: **Thinking**, **Effort** and **Fast**, each shown only where that family actually varies on it.

Nothing is invented. Every value handed back is one Cursor's own CLI reported, because the suffix grammar is genuinely ambiguous — Cursor ships legacy aliases like `claude-4.5-opus-high` whose *name* ends in what looks like an effort token. Ask for a combination that doesn't exist and it clamps to the nearest sibling, holding the dimension you just moved. Once a session is running, Cursor reports the same knobs itself — context size among them — as settings of their own on the composer's settings button.

Cursor's **permission switch** shows the mode the session actually runs in, which it didn't before 0.30.0: *Run Everything* and *Ask* were written in a way that couldn't tell "the user chose Ask" from "never chose anything".

Since **0.31.2** Codeg also answers Cursor's **own protocol extensions**. The CLI sends `cursor/ask_question`, `cursor/create_plan`, `cursor/update_todos`, `cursor/task` and `cursor/generate_image` as requests of its own invention; unanswered, each came back "method not found" and a live turn painted a red banner on every Task it spawned. The two that need you now land in the cards you already know — the **question card** and the **plan approval**, the same path Grok's take — and the other three are answered so the agent isn't left waiting on them.

On **Linux**, Cursor also simply works again as of **0.31.2**: the compatibility patch Codeg applies to Cursor's bundle was written against the macOS build and mis-targeted on Linux, so every prompt died with a `TypeError`. Installs already carrying the bad patch are repaired in place. A `cursor-agent` you installed yourself under `/opt` is neither patched nor repaired — it's outside what Codeg manages.

**The MCP settings Cursor adds itself survive.** Since **0.37.0**, saving a Cursor server in [Harness Engineering](/guide/harness) → **MCP** keeps fields such as `envFile`, `auth` and `tls`; an SSE server stays SSE; and those Cursor-only fields no longer leak into the configs Codeg writes for other agents. → [MCP Servers](/guide/mcp)

## DeepSeek Harness

DeepSeek's own coding harness, which Codeg drives through the community `deepseek-acp` bridge rather than DeepSeek's automation-only transport — [why](/guide/supported-agents#deepseek-harness). Since **0.45.0** it needs Node.js **22.19.0** or later, and preflight's **Node.js version** row fails an earlier Node 22. Since **0.42.0**, history from DeepSeek Harness 0.2.x shows tool output, failures and cache-write usage, conversations migrated from earlier versions included, and since **0.43.0** its questions show their full text and each option's description. Since **0.48.0** an answer you type into one of its questions shows on the card, where it read *Not selected*; since **0.48.1** Codeg's tools that wait on you — the question card, a wait on a [delegation](/guide/multi-agent) — are no longer cut off after 60 seconds; and since **0.49.0** its `grep` and `glob` give up after 30 seconds, with a failed tool card.

### Endpoint and key {#deepseek-harness-endpoint-and-key}

The pane's first card, **DeepSeek Harness Configuration**, holds the two settings the adapter takes as plain environment variables. Save them with **Save DeepSeek Config**; a save reaches sessions started after it, not the ones running.

- **API endpoint** — leave it blank for DeepSeek's official endpoint, `https://api.deepseek.com/anthropic`, unless `DEEPSEEK_BASE_URL` is set in the environment Codeg itself starts with, which the agent then inherits. Since **0.45.0** the harness speaks DeepSeek's **Anthropic-compatible Messages API**, sending requests to `<endpoint>/v1/messages` with an `x-api-key` header, so a custom endpoint must serve that API; an OpenAI-style Chat Completions gateway you set up before 0.45.0 no longer works. It wants a full `http(s)` URL with no query string, and is passed as `DEEPSEEK_BASE_URL`.
- **API key** — passed to the agent as `DEEPSEEK_API_KEY`.

Since **0.50.1**, once you've saved a [model provider](/guide/authentication#save-and-reuse-a-model-provider), the card's **Connection** offers **Custom Endpoint** — the two fields above — or **Model Provider**: pick one with an **Anthropic Messages** endpoint under **Select Model Provider**, and its URL and key are used instead.

Model and reasoning effort are **not** here. The adapter advertises both as ordinary session options, so they live in the [composer](/guide/conversations#start-a-session-—-the-composer) and belong to a conversation rather than to the agent. The launch-default model is `DEEPSEEK_ACP_MODEL` in the agent's raw [Environment Variables](/guide/agents#configure-an-agent) — deliberately not in this pane, so a save here can never overwrite a model line you're editing there. What the pane does decide is *which* models the composer offers — [below](#deepseek-harness-models).

::: tip A terminal sign-in outranks the API key field
DeepSeek Harness can also be signed in from a terminal with `deepseek-acp --setup`, which stores the key in `~/.dsh/.credentials.yaml`. Since **0.45.0** that stored key takes precedence over the **API key** field — the reverse of earlier versions. So if that's how you signed in, **leave the API key field empty**; to change the key, sign in there again.
:::

### Choose the models it offers {#deepseek-harness-models}

Two more cards below the first one shape the composer's model list. Both reach sessions started after you save, and their **Save** buttons sit inside the cards rather than pinning to the bottom of the pane. Both find `~/.dsh` through the `DSH_HOME` Codeg itself was started with: a `DSH_HOME` set only in DeepSeek's **Environment Variables** moves the harness, not the cards, so they'd edit a store the agent no longer reads.

**Model list** edits the harness's own model catalog. Until you save one, an **Agent defaults** badge marks the harness's built-in models — `deepseek-flash` (*DeepSeek-V4.1-Flash*) and `deepseek-v4-pro`. Each row has a **Model id**, a **Display name** and a **Context window**, with a **Description**, **Max output tokens**, **Accepts images** and the image limits under **More**. Use **Add model** and **Remove model**, then **Save model list**; a saved list replaces the built-in models outright, and later harness versions no longer change it on their own. **Use agent defaults** goes back to the built-ins. The card warns when a single model would leave no model picker at all, and when the model new sessions start on isn't in the list — add it, or set `DEEPSEEK_ACP_MODEL`. It's stored in the harness's settings under `~/.dsh` (`$DSH_HOME`). The card was hidden in 0.45.0 to 0.48.0, while the pinned harness ignored its catalog, and is back since **0.48.1**.

**Model providers**, since **0.47.0**, adds other providers a DeepSeek session can switch models from, through the harness's pi-ai routes:

- **Add provider** appends a route. Its **Provider** is one of 28 — Anthropic, OpenAI, Google Gemini, OpenRouter, xAI, Groq, Mistral, Moonshot AI, MiniMax, Z.AI Coding Plan and OpenCode Zen among them. Providers that need more than one key, such as Azure, Bedrock and Vertex, aren't offered.
- **API key reference** names the key: an environment-variable-style name resolved from the harness's credential store, `~/.dsh/.credentials.yaml`. Leave it empty to use the provider's own variable — `ANTHROPIC_API_KEY`, `OPENCODE_API_KEY` — from the agent's environment, which you can set in DeepSeek's **Environment Variables**. A route whose key can't be resolved contributes no models.
- **More** holds a **Display name** for the picker, the **Protocol** — **Catalog default**, or `openai-completions`, `openai-responses`, `anthropic-messages` or `google-generative-ai` — and an **Endpoint**.
- **Save providers** writes the routes to `llm-pi-ai.providers` in `~/.dsh/deepseek-acp/settings.yaml`, keeping whatever the card doesn't show. **Remove all routes** clears them, without asking first.

Until that file exists, the harness takes its routes from an older `~/.dsh/settings.yaml` (or `settings.yaml.imported`), and the card shows them as imported; the first save writes the new file and leaves the old one as it was. Routes the harness refuses are listed in amber, and sessions keep the routes they had until you fix them.

In the composer, each route's models show as a group of their own in the model picker — since 0.48.1 in one grouped list with the Model list's models. A routed model with several reasoning levels and no default of its own can offer a first reasoning row, *Provider decides*, which sends no level.

## Qoder

Alibaba's coding-agent CLI, run through `npx`. Since **0.55.0** it needs **Node.js 20.9.0** or later.

### Sign in, or hand a token to a headless box {#qoder-sign-in-or-hand-a-token-to-a-headless-box}

Qoder's pane opens with an **Account** row that says whether you're signed in, plus the auth method Qoder itself recorded. Signing in is Qoder's own browser flow — the pane gives you the exact **`qoder login`** command to paste into a terminal, spelled with the **full path** to the copy Codeg manages, because that one lives in Codeg's cache rather than on your `PATH` and a bare `qoder login` would just say *command not found*. Run it, then hit refresh.

**It's always the CLI.** On macOS and Linux a `qoder` command can be the **Qoder IDE** — Linux packages link it to the IDE, and on macOS it's the IDE's shell command — so until 0.51.1 opening Codeg or its settings could open the IDE's window. Since **0.51.1** Codeg runs **`qodercli`** there — the CLI Qoder's own `qoder` command starts — looking for it where it looked for `qoder`, and also in the official installer's `~/.qoder/bin/qodercli/`. Windows is unchanged.

For a machine where no browser can open — a server, a container — there's a **Personal access token** field instead, passed as `QODER_PERSONAL_ACCESS_TOKEN`. Leave it empty to use the account login.

Everything else Qoder reads lives in **one file**, `$QODER_CONFIG_DIR/settings.json` (default `~/.qoder`), shared with the `qoder` CLI — and **Advanced: raw settings.json** edits it verbatim. That's deliberate: writing the whole file back is also the only way to **delete** a key, which a field-by-field editor can't express.

Model and reasoning effort aren't here. Qoder reports them over ACP, so the composer's own selectors own them, per session — and since **0.35.2** a conversation's details show the model you switched to last, not the one it started on. → [Authentication & Models](/guide/authentication)

Since **0.42.1** Codeg starts Qoder with its MCP **lazy loading** turned off — Qoder 1.1.84 turned it on by default, which hid MCP tools behind generic ones — so MCP tool cards, Codeg's own tools and history keep working. On **Windows**, since **0.42.2** Codeg starts the real Qoder program behind its `qoder.cmd` launcher, which broke Qoder's startup, and **Diagnose** shows which program that is. Since **0.41.3**, stopping Qoder while it waits for an approval also closes that tool call.

**Sub-agents run in the foreground.** Qoder 1.1.94 and later run the sub-agents the model starts in the background by default and send their replies outside the turn, where Codeg can't show them. So since **0.49.0** Codeg starts Qoder with `QODER_ENABLE_AGENT_SESSIONS=0`: every sub-agent runs in the foreground and reports within the prompt that started it. That also takes away what depends on background agents — the model is no longer offered background runs or named teammates, and `/subtask` and background forks go with them. To get them back, set `QODER_ENABLE_AGENT_SESSIONS=1` in Qoder's **Environment Variables**, which win over Codeg's; a background sub-agent that finishes after Qoder has answered then doesn't show its reply live — click **Load background activity** when it appears at the bottom of the conversation, or reopen the conversation.

Since **0.35.2** Qoder can also ask you things with **its own question tool**, on the same question card the other agents use, where before it had to fall back to Codeg's. The answers you pick stay on the card afterwards — multi-select ones included — as they now do for Claude Code's own question tool too, instead of reading *No selection*.

## Google Antigravity

Google's agent-first coding tool. Since **0.50.0** Codeg runs the **Antigravity CLI** in its own ACP mode (`agy acp`, or `antigravity acp` for the copy Codeg installs), where it used to download Google's standalone ACP server; since **0.50.2** Codeg can install that CLI for you, and an `agy` you installed yourself still works. Your earlier Antigravity conversations still open.

### Install the CLI {#antigravity-install-the-cli}

- **Install it from Codeg.** In **Settings → Agents → Google Antigravity**, **Install** downloads the recommended release of Google's Antigravity CLI (**1.6.1** since 0.57.0) from [Google's GitHub releases](https://github.com/google-antigravity/antigravity-cli/releases) — for macOS, Linux and Windows, x64 and ARM64 — and checks it against a SHA-256 digest built into Codeg before unpacking it into Codeg's agent cache (`acp-binaries/antigravity-acp/<version>/`). **Version Status** then reads *Recommended: … · Local: …* like any other bundled binary. `codeg-cli agents install antigravity` does the same from a terminal.
- **Or keep your own `agy`.** A CLI you installed with [Google's installer](https://antigravity.google/download) is found on your `PATH`, then in `~/.local/bin`, and on Windows also in `%USERPROFILE%\AppData\Local\agy\bin` — but it's used **only while Codeg has no copy of its own**. Once you press **Install**, sessions and the browser-free sign-in run Codeg's copy, even if a newer `agy` is on your `PATH`. With only your `agy`, **Diagnose** passes with *Using the system-installed agy*.
- **Upgrade downloads Codeg's recommended version**, like OpenCode and Cursor — it no longer runs `agy update`. **Custom install** takes any version, and when Google publishes a release newer than the recommended one, **Upgrade to unreviewed latest …** offers it straight away; neither is checked against Codeg's digest. → [Install the newest release](/guide/supported-agents#unreviewed-latest)
- **No self-updates mid-session.** Codeg starts Antigravity with `AGY_CLI_DISABLE_AUTO_UPDATE=1`, whichever copy it runs, so a session never updates itself; an `agy` you run in a terminal still does. **Uninstall** removes only Codeg's copy, and refuses — naming its path — when the only copy is yours.
- **Where it keeps things.** Conversations are one SQLite file each under `~/.gemini/antigravity-cli/conversations/`, MCP servers are in `~/.gemini/config/mcp_config.json` — which [Harness Engineering](/guide/harness) manages — and global instructions in `~/.gemini/AGENTS.md`. A `GEMINI_HOME` you set moves the `.gemini` folder (not `AGENTS.md`); `agy` itself refuses that variable, so Codeg passes the folder as `--gemini-dir` instead.
- **Conversations from before 0.50.0** stay in the list, read from `antigravity-acp/conversations`. Opening one copies it into the CLI's folder so the CLI can resume it; the original is left where it was. With **Include conversation content** on, [backups](/reference/settings/system#backup) carry both folders, but not Antigravity's shared `conversation_summaries.db` — a restored conversation finds its project folder from its own record.

### Sign in {#antigravity-sign-in}

The CLI manages its own sign-in, cached in your system keyring or its own file. The pane's **Authentication method** only decides how `agy acp` authenticates — Codeg no longer writes Antigravity's settings file, and shows the CLI's own `settings.json` as a read-only reference:

| Method | What it needs |
| ------ | ------------- |
| **Sign in with Google** | Your Google account, on any Antigravity plan: the free tier, a paid plan or a **Gemini Enterprise** business plan, which the CLI asks you to pick after you sign in. The CLI reuses its cached sign-in |
| **Gemini API key** | A Gemini Developer API key, passed as `GEMINI_API_KEY` |
| **Gemini Enterprise Agent Platform** | Formerly Vertex AI. Either a **Google API key**, or a project and location with Application Default Credentials (`gcloud auth application-default login`) |

**Gemini Enterprise** is no longer a method of its own since **0.55.0**. A pane that was set to it now reads **Sign in with Google**, and the next save drops the project and location it kept, because the plan brings its own project.

Save with a method's requirements unmet and the pane says what's missing. Credentials the method you picked doesn't use are cleared at launch, so a `GEMINI_API_KEY` left in your shell can't take over a session set to Google sign-in.

- **No browser on this machine?** Under **Sign in without a browser on this machine**, **Get sign-in link** runs the CLI's own sign-in and shows the Google link it prints. Open it on any device — your phone, your laptop — approve access, and paste the **authorization code** (or the full address you land on) back, then **Complete sign-in**; you have five minutes. Save the pane first: the sign-in uses the stored settings. It signs in a personal Google account; for a Gemini Enterprise plan, run `agy login --no-browser` in a terminal on that machine and pick the plan there.
- **Signed in as the wrong account?** Antigravity silently reuses its cached account, so signing in again can't switch. **Sign out** ends running Antigravity sessions, then deletes the credential; sign in again to pick another account.

### Use a model provider {#antigravity-model-provider}

Since **0.50.1** Antigravity can run on a [model provider](/guide/authentication#save-and-reuse-a-model-provider) instead of a Google sign-in. Once you've saved a provider, the pane's **Model source** offers **Google sign-in or Google API key** or **Model Provider**; pick the provider under **Select Model Provider**. It needs an **OpenAI Chat Completions** or a **Gemini** endpoint; when the provider has both, **Message format** picks one, OpenAI Chat Completions by default — in the Gemini format Antigravity sends a Vertex-style `labels` object that most Gemini-compatible gateways reject. Sessions then send the model list and every turn to that endpoint, with the provider's key as a Bearer token, and no Google credential is passed. Your Google settings are kept for when you switch back.

**Reasoning levels.** A gateway lists bare model ids, but Antigravity offers a reasoning level only for a model listed as a level variant. So the **Reasoning levels** card lists the provider's models (add any with **Add**) and lets you tick the levels each takes — **Low**, **Medium**, **High**, **Extra**, **Max** — and its **Default**. Once any model has a level, sessions use this list in place of the gateway's, and the composer offers those levels. For a model Codeg hasn't verified, the card warns that Antigravity may send it as *id-high* rather than as the id plus a level, which the gateway may reject.

### Permissions, sandbox and telemetry {#antigravity-permissions-sandbox-and-telemetry}

Three launch settings, each taking effect for new sessions:

- **Permission mode** — **Follow session mode (default)** leaves approvals to the composer's mode (*default*, *accept-edits*, *auto*, *plan*, as the CLI reports them) and your permission rules. **Turbo** launches `agy acp --dangerously-skip-permissions`: every tool permission request is approved without asking, though explicit deny rules and the system denylist still apply.
- **Terminal sandbox** (off) — launches with `--sandbox`, so the agent's terminal commands run under the CLI's sandbox restrictions.
- **Disable telemetry** (off) — launches with `--disable-telemetry`, so the CLI sends no usage telemetry.

### In a session {#antigravity-in-a-session}

Model, thinking level and session mode come over ACP, so they live in the composer rather than here. The context ring follows a session live; reopened history measures against each model's own window — 1M for Gemini, 250K for Claude, 131,072 for GPT-OSS — since **0.50.0**, and each reply shows its model again.

- **Fork from a selected reply** since **0.54.0** with Antigravity CLI **1.5.28** or later. Use **Fork from here** in the reply's stats row. In a conversation that has invoked a sub-agent, Antigravity supports forking from the latest reply only. [Fork from a reply](/guide/conversations#fork-from-a-reply)
- **Plans and sub-agents get their own cards** since **0.50.2**. Antigravity's step list shows as a plan card and fills **Agent Plan** in [Session Details](/guide/side-panel#session-details) live. A sub-agent it starts shows as an **Agent card** — its type, role, model and task, its own tool calls and thinking nested inside, and the report it sends back — that opens the sub-agent's conversation, live and after a reload.
- **Sub-agents count toward the turn that started them.** Since **0.58.0** the tokens spent by its sub-agents and swarm tasks are part of the parent turn's usage. → [Token Usage](/guide/token-usage#what-it-counts)
- **`/usage`** answers with the session's token usage and your account quota (Antigravity CLI 1.5.31 or later). Antigravity doesn't save the exchange, so it's gone when you reopen the conversation.
- **File cards show the file.** Reads, writes and edits show the file name, content and diff (0.50.2), and since **0.51.0** several edits to one file arrive as one edit card, while the permission prompt shows each edit as its own block.
- **Background work keeps going.** Commands Antigravity leaves running in the background, and its background sub-agents, report back into the conversation after its turn and are counted in the [row above the composer](/guide/conversations#activity-timeline); [to-dos](/guide/tasks#when-the-agent-leaves-work-running) wait for them.
- **`/compact` draws the compaction divider** since **0.51.0**, without token counts because Antigravity records none — before, a successful compaction read as a failed turn. And the title Antigravity gives a session now sticks, instead of reverting to your first message.
- **A failed turn says so.** A turn that fails on Antigravity's side — its quota ran out, its region isn't supported, an MCP server won't start — reads as a *Turn failed* line in Antigravity's own words, live and after a reload.
- **Questions take only their listed choices.** Antigravity's question cards offer no **Other**, and skipping one of its questions ends the turn.
- **Large files read whole** — up to 16 MiB through Codeg, where most other agents get 2 MiB per read.
- **Skills in the `/` menu.** The CLI lists the skills it loaded as its own commands — from `~/.gemini/antigravity-cli/skills`, `~/.gemini/config/skills`, `~/.agents/skills`, and the project's `.agents/skills` or `.agent/skills` — and before it connects the menu shows the skills [Harness Engineering](/guide/harness) → **Skills** finds there.

## Kiro CLI

Amazon's Kiro agent, new in **0.36.0**. Codeg doesn't install it: you install `kiro-cli` with [Kiro's own installer](https://kiro.dev/docs/getting-started/installation/), and Codeg finds it on your `PATH` or in `~/.local/bin` and launches `kiro-cli acp`, Kiro's own ACP server. Its badge reads **official installer** and its version row shows the version you have — or *Not found on this machine*, with an **Install guide** link. **Upgrade** runs `kiro-cli update --non-interactive`, Kiro's own updater, so the copy your terminal uses is the one updated; sessions already running keep their build until they reconnect. There's no Custom install and no unreviewed-latest offer.

**Signing in** is Kiro's own business: run `kiro-cli login` once in a terminal and Codeg's sessions reuse it. For a server or a container where no browser can open, fill in **API key (optional)** on the pane's **Configuration** card; it's passed as `KIRO_API_KEY` and stored in Codeg's database. The same card holds **Permission mode**:

- **Ask before running tools (default)** — Kiro sends you each tool call that needs approval, shell commands and file writes among them; read-only tools run without asking.
- **Trust all tools (--trust-all-tools)** — sessions launch with that flag, and nothing asks. It applies to new sessions; an open one shows the *Reconnect to apply* bar.

Save either with **Save Kiro Config**.

**In a conversation**, Kiro reports its model, its agent and its reasoning in its own way, so Codeg builds the settings from what it reports: **Model**, **Agent** — `kiro_default`, `kiro_planner`, `kiro_guide` and any agents you keep in `~/.kiro/agents` — and, for a model that supports them, **Thinking** and **Reasoning effort**. Their names stay in English in every interface language. The `/` menu lists Kiro's own commands, then its skills, its `.kiro/prompts` and its MCP prompts; a prompt named like a built-in command, or one whose name starts with `$`, is left out, because Kiro would run something else.

**History** comes from Kiro's own store, `~/.kiro/sessions/cli/`, so sessions from Kiro's terminal [import](/guide/aggregation) too. `KIRO_HOME` moves it, and names the `.kiro` directory itself. Kiro records no token counts, so [Token Usage](/guide/token-usage) counts its sessions but no tokens; the context ring still works, from the percentage Kiro reports. The Kiro release Codeg was checked against, 2.24.1, doesn't advertise forking, so *Fork from here* isn't offered.

**MCP servers** go to `~/.kiro/settings/mcp.json` — no SSE — and Kiro's own per-server settings survive edits made in Codeg. → [MCP Servers](/guide/mcp) Kiro is a column in Skill Packs, reading `~/.kiro/skills` and a project's `.kiro/skills`.

::: info A custom Kiro became this one
If you'd added Kiro CLI as a custom agent from the ACP registry, upgrading to 0.36.0 turned it into the built-in, carrying its conversations, open tabs, folder defaults, automations, to-do settings, delegation defaults, tags and composer picks across. The custom definition is gone, and the ACP registry no longer offers Kiro as a custom agent.
:::

::: warning `KIRO_HOME` set only on the agent
A `KIRO_HOME` in Kiro's own Environment Variables moves where Codeg reads its history and, since **0.46.0**, the MCP file [Harness Engineering](/guide/harness) → **MCP** reads and writes; the **Skills** and **Skill Packs** sections follow only a `KIRO_HOME` in Codeg's own environment.
:::

## ZCode

Z.ai's ZCode, new in **0.36.0**, through a community ACP bridge — [why it's built that way](/guide/supported-agents#zcode). It needs two things Codeg doesn't install: the **official ZCode**, installed and signed in or given a Coding Plan key (below), and **Node.js 22.16** or later with `node:sqlite` (Bun won't do). From **Settings → Agents** Codeg installs only the bridge, `zcode-acp-server`, and its **Upgrade** updates only the bridge.

**Finding ZCode.** Codeg looks for the desktop app's own entry first — `%LOCALAPPDATA%\Programs\ZCode\resources\glm\zcode.cjs` on Windows (since **0.51.1** also `%ProgramFiles%\ZCode\resources\glm\zcode.cjs` for a ZCode installed for all users, then wherever Windows' uninstall registry says it is), inside `ZCode.app` on macOS, under `/opt/ZCode` or `/usr/share/zcode` on Linux, and since **0.50.0** `/usr/lib/zcode`, where Arch's `zcode-bin` package installs it — then for `zcode` on your `PATH`. For Node it tries each one it can find, your `PATH` and then the usual version managers, and takes the first that's 22.16 or later — 22 before **0.55.0** — and loads `node:sqlite`, so an older Node at the front of your `PATH` doesn't hide a newer one. When detection fails, set **`ZCODE_BIN`** (ZCode's `zcode.cjs` entry) or **`ZCODE_NODE`** in ZCode's **Environment Variables** — an absolute path or a command name on your `PATH`; a relative path is refused, and a value you set is used as given rather than swapped for a guess. The **Official ZCode runtime** row in preflight shows what was found.

**Signing in, models and credentials** stay in ZCode, and the pane has no configuration card — just the environment editor, with a note saying so. Since **0.41.2** (bridge 0.78.0) a **GLM Coding Plan API key** works too: add it in the ZCode desktop app's model provider settings (**Use API key**), or run the bridge's `setup` command in a terminal (`zcode-acp setup --provider zai`, or `--provider bigmodel`) to give the bridge a key of its own, kept in `~/.zcode/v2/acp-accounts.json` — run it with the same `ZCODE_HOME` as ZCode's environment in Codeg, and reconnect afterwards. Since **0.43.0** (bridge 0.84.2) the bridge reads the encrypted credentials ZCode **3.18** and later store, using the key the desktop app keeps in your system's credential store; with an older bridge, every turn on such an install failed. Since **0.50.0** (bridge 0.96.4) a turn that fails inside ZCode ends as failed instead of looking finished. Bridges before 0.83.3 (Codeg 0.42.3) always declined **Start Plan** models, whose requests need a captcha only the desktop app can solve; 0.83.3 offers them through the desktop app's sign-in, which hasn't been verified end to end.

**In a conversation**, the mode, model and thinking settings are whatever the bridge reports. A new session sends nothing until ZCode has confirmed its mode — the one you last picked, if the session offers it, otherwise *build* — and if that doesn't happen within 60 seconds the session fails rather than sending your message. Permission requests use Codeg's ordinary cards. A request that fails on the network or the gateway is retried up to five times; if it still fails, the turn ends saying so and you can resend in the same conversation (0.41.3). Since **0.41.4**, `/rename` renames the conversation in Codeg too — unless you've renamed it yourself — and since **0.42.3** older conversations get their saved titles back when reopened. Since **0.57.0** (bridge 0.118.3) a command that exits with an error shows a failed card, and that includes a `grep` that found nothing. The bridge writes `.zcode/acp/sandbox.json` only when its own sandbox is enabled globally; Codeg does not enable it by default.

**Images and PDFs** are supported since **0.39.0**, when the bridge advertises the corresponding capability. Paste, drop or upload images; PNG, JPEG, WebP, GIF, BMP and SVG are accepted, up to **10 MiB per image**. A prompt can contain up to **100 content blocks** and **50 MiB** of decoded content in total. Pause a native goal loop before sending binary attachments, because queued goal prompts accept only text. Completed replies also keep their per-turn token usage and time when reopened; older transcripts are not retroactively filled in.

**Skills** you create or enable for ZCode go to `~/.zcode/skills`, which ZCode reads before the shared `~/.agents/skills`, and a folder's to its `.zcode/skills`; ZCode is a column in Skill Packs and in the **Skills** section of [Harness Engineering](/guide/harness), whose **By agent** view also lists the folder skills ZCode loads from a folder's `.agents/skills` and, inside a Git repository, from both folders of each parent up to the repository root, and edits each where it lies. `ZCODE_HOME` moves none of them. The bridge's `$` menu leaves out a folder's `.zcode/skills` and its parents' — ZCode still loads them — and reads `$ZCODE_HOME/skills` in place of `~/.zcode/skills`; reconnect after changing skills to refresh it.

**Current limits:** forking from a message, audio, HTTP and SSE MCP servers — ZCode takes **stdio** servers only, which Codeg keeps in a record of its own and hands over when a session starts — and importing ZCode's own history: Codeg records the conversations you run in it, and nothing else. So far it has been tested on Windows only; macOS and Linux aren't refused, just untested. A ZCode you set up earlier as a [custom agent](/guide/custom-agents) stays a separate agent, with its own history.

## TRAE CLI

ByteDance's TRAE CLI 2.0, new in **0.37.0**, which is available to customers on TRAE Enterprise's flagship plan. Like Kiro CLI, Codeg doesn't install it: you install `traecli` with [TRAE's own installer](https://docs.trae.cn/cli_get-started-with-trae-cli-2), and Codeg finds it on your `PATH` — where the Windows installer puts it — or in `~/.local/bin`, and launches `traecli acp serve`. The badge reads **official installer**, **Upgrade** runs `traecli update` and tells you when you were already up to date, and there's no Custom install or unreviewed-latest offer.

Its **Configuration** card:

- **Sign in** — the `traecli login` command, with a copy button. Run it once in a terminal to sign in with your enterprise SSO; Codeg's sessions reuse that login.
- **Personal access token (optional)** — for a server or a Docker install where no browser can open. TRAE CLI doesn't read the token by itself, so Codeg signs in with it whenever a session starts; a `TRAECLI_PERSONAL_ACCESS_TOKEN` in Codeg's own environment works the same way. If that sign-in fails, Codeg still tries to open the session on whatever `traecli login` left behind, which works only if that login is still good.
- **Enterprise API URL (optional)** — only if your organization runs TRAE on its own domain; passed as `TRAECLI_HOST`.

Save with **Save TRAE CLI Config**. Model, mode and reasoning effort aren't on the card: TRAE CLI reports them, so they're on the composer's settings button.

**Max Mode.** Since **0.56.0** the composer's agent settings have a **Max mode** switch for a model with a long-context variant, which gives it a 1M-token window in place of 200K. If the variant doesn't take the reasoning effort you've chosen, the nearest one it does take is used. TRAE CLI 0.225.0 and later has a context-window setting of its own, which appears instead; a Max mode choice you'd saved carries over to it.

TRAE CLI does its own file reads, writes and commands. Its **MCP servers** go to `~/.trae/traecli.toml`, under `[mcp_servers]` — no SSE — and its skills to `~/.trae/skills`, a folder the TRAE IDE shares. `TRAE_HOME` moves both. Set in TRAE CLI's own Environment Variables, it also moves the file [Harness Engineering](/guide/harness) → **MCP** reads and writes, since **0.46.0**; the **Skills** and **Skill Packs** sections follow only a `TRAE_HOME` in Codeg's own environment. Codeg records its history itself, so only the conversations you run in Codeg are there, and sessions from TRAE CLI's own terminal can't be imported yet. So far it has been tested on macOS only, and the Docker image doesn't include `traecli`.

## Command Code

Command Code's terminal coding agent, new in **0.37.0**. It's an ordinary npm agent — **Install** in Settings → Agents puts it in place, and it needs **Node.js 22** or later — and a copy you installed yourself with `npm i -g command-code` is picked up too. Codeg always launches it as `command-code`, never by its short name `cmd`, which on Windows is the system shell.

Its **Configuration** card:

- **Sign in** — the `command-code login` command, with a copy button. Run it once in a terminal; Codeg's sessions reuse that login.
- **API key (optional)** — for a machine where no browser can open. It's passed as `COMMAND_CODE_API_KEY`, which **outranks** the login, so leave it empty to use the login. A key in Codeg's own environment works too.

Save with **Save Command Code Config**. Model, mode and effort come from Command Code and live on the composer's settings button — and the model list there is **Command Code's own catalog**: models you've added to Command Code yourself can't be picked in Codeg. Its questions arrive as permission cards, with one option per answer.

Its **MCP servers** go to `~/.commandcode/mcp.json` — no SSE — and its skills to `~/.commandcode/skills`. Codeg records its history itself, so sessions from Command Code's own terminal can't be imported yet, and Command Code doesn't advertise forking, so *Fork from here* isn't offered. So far it has been tested on macOS only.

## MiniMax Code {#minimax-code}

New in **0.41.1**, MiniMax's native coding agent runs as **`mcode acp`**. Install it with the [official MiniMax Code installer](https://github.com/MiniMax-AI/minimax-code#quick-start) on the machine running Codeg; a server needs its own installation. Codeg finds `mcode` on its `PATH`, then checks `~/.minimax-code/bin` on macOS/Linux or `%USERPROFILE%\.minimax-code` on Windows. Restart Codeg after installation if its environment has not picked up the command.

For a mainland China subscription, sign in on that same machine:

```sh
mcode login
```

For a global account:

```sh
mcode login --region global
```

A bring-your-own-key provider already configured in MiniMax Code can be used without a separate MiniMax login. Use MiniMax Code's own provider commands or `/provider` to configure it; Codeg reuses its selected provider and credentials. Then enable MiniMax Code in **Settings → Agents** and select it for a conversation.

Models, running modes and permission choices come from the installed `mcode` over ACP. Since **0.42.2** its questions to you appear as interactive question cards, with each option's description, instead of raw JSON. Image support depends on both the agent's advertised capabilities and the selected model. Codeg forwards assigned MCP servers and its collaboration tools as session overlays, supporting [multi-agent delegation](/guide/multi-agent) without changing MiniMax's native MCP or credential files.

Codeg records conversations started here; it does **not import MiniMax Code's native history**. Skills and CLI upgrades remain managed through MiniMax Code itself, so there is no MiniMax column in Skill Packs or in Codeg's skill editor. Existing custom `mcode` registrations remain separate. Authenticated end-to-end validation so far used a local test provider on macOS; real MiniMax accounts, Windows and Linux were not covered.

## Next steps

- [**Supported Agents**](/guide/supported-agents) — the roster, what each agent runs on, and where each keeps its sessions.
- [**Authentication & Models**](/guide/authentication) — the sign-in routes the agents share, model providers, and picking a model.
- [**Working with Agents**](/guide/agents) — enable an agent, run its preflight, and start a session.
- [**Custom Agents**](/guide/custom-agents) — register an ACP agent that isn't on the roster.
