---
title: Per-Agent Setup
description: Agent by agent, what's particular to each one Codeg drives — how it signs in, the switches in its settings, and the quirks worth knowing — from Claude Code and Codex to Kiro, ZCode, TRAE CLI, Command Code, MiniMax Code and GitHub Copilot.
---

# Per-Agent Setup

Every agent gets the same general controls in **Settings → Agents** — the enable switch, preflight, environment variables, [system instructions](/guide/agents#system-instructions) where the agent has a global instructions file, its [connections](/guide/connections), and under **Advanced** the raw config editor where it has one — and those are covered in [Working with Agents](/guide/agents). Beyond them, each agent has what is particular to it: how it signs in, the switches its CLI understands, and the quirks worth knowing before you rely on it. This page goes through them one agent at a time, in the order of the agent list.

The roster itself — who builds each agent, what it runs on, where it keeps its sessions — is [Supported Agents](/guide/supported-agents), and the sign-in routes they share are in [Authentication & Models](/guide/authentication).

## Claude Code

Anthropic's coding agent. Codeg runs the `claude` CLI itself — yours, or a copy Codeg installs → [Which copy Codeg uses](/guide/supported-agents#own-cli) — with the same `~/.claude` folder, so the login you already have carries over. It runs on Claude accounts, or on a [model provider](/guide/authentication#save-and-reuse-a-model-provider) that speaks **Anthropic Messages**. → [Add a connection](/guide/connections#add-a-connection)

With an API key, **Let Claude list the gateway's Claude models** on the **Defaults** tab has Claude Code ask that address for its models and keep the ones whose IDs contain *claude* or *anthropic*; it's off by default and works by setting `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY`. Which model each tier uses is set in a connection's **Models**; for the agent's own settings it's under **Models of its own settings** on the **Defaults** tab.

Two things Claude Code can do beyond a conversation work in Codeg too: it [suggests your next prompt](/guide/conversations#let-claude-code-suggest-the-next-prompt) — for one more request after most turns — and [Remote Control](/guide/conversations#continue-on-your-phone-—-remote-control) lets you carry a session to your phone.

**Fast mode, Ultracode and Agent.** The composer's settings offer each of these where Claude Code does. **Fast mode** answers faster, on the models that have it; if Claude Code turns it off again, a notice says why. **Ultracode** uses dynamic workflows on every task, on models with the *Extra high* effort. **Agent** runs the conversation as one of the custom subagents you've defined.

**New sessions start in Auto.** Since **0.42.1** (Claude Code 2.1.318), a session with no `permissions.defaultMode` of yours starts in Claude Code's **Auto** mode instead of **Default** (Claude Code's own name for that one is *Manual*) — unless the model can't run Auto, in which case it starts in Default. In Auto, writes inside the working directory go ahead without asking, and the commands Claude Code reviews are judged by its own classifier rather than by a [permission card](/guide/conversations#activity-timeline). Codeg doesn't override it: a mode you've picked in the composer wins, then your `permissions.defaultMode`, then Auto. Since **0.48.0** a mode picked in a conversation stays with that conversation, across reconnects; new conversations start on the mode you last picked in a fresh Claude Code conversation, before sending its first message. Changing the mode in a conversation that has already started doesn't change that default. If an API gateway can't perform the classifier check, Auto shows a permission card and makes **No** the primary button. Claude Code's `disableAutoMode` setting removes Auto from the list.

**Show Claude's thinking summaries.** A switch on the **Defaults** tab shows a summary of Claude's reasoning, where Claude Code otherwise shows none. It costs no extra tokens. It's off by default and works by setting `CLAUDE_CODE_THINKING_DISPLAY=summarized`, so it reaches sessions you open or reopen afterwards.

**Fable 5.2.** Since **0.42.2** (Claude Code 2.1.321), *Fable* means Fable 5.2. Through an API gateway, a Fable 5.1 pick you'd saved moves to the Fable row rather than falling back to the default model. With a claude.ai login that still lists Fable 5.1, the pick stays on 5.1. → [Authentication & Models](/guide/authentication)

**Narration, refused requests and `/clear`.** The notes Claude writes between tool calls show as ordinary reply text, live and when you reopen the conversation. An HTTP 403 from the service or a gateway shows as a service error rather than a request to sign in again (a revoked login still asks you to). A typed `/clear`, `/reset` or `/new` is refused with an explanation, because Claude Code would go on in another session that this conversation can't follow: start a new conversation in Codeg instead.

**`/plugin` and `/status`.** Both work from the message box. `/status` shows the version, model, folder, approval mode, account, token usage, context window and limits. `/plugin list` shows your plugins, and `/plugin list --available` those you can add. `/plugin install <plugin>@<marketplace>` adds one, and `update`, `enable`, `disable` and `uninstall` with its name do the rest; `/plugin marketplace` with `list`, `add`, `update` or `remove` manages where plugins come from. `--scope user`, `project` or `local` says where the change is saved. The conversation uses it right away. For anything else, run `claude plugin` in a terminal.

**Long conversations are compacted while you're away.** When a conversation of 200,000 tokens or more has been left alone for 54 minutes, Claude Code summarizes it just before its one-hour prompt cache runs out, so your next message doesn't have to pay for all of it again. Without the one-hour cache it doesn't happen. To turn it off, set `"idleCompaction": false` in Claude Code's settings.

**Bypass permissions, when Codeg runs as root.** Claude Code doesn't allow this mode as root outside a sandbox. Where Codeg runs as root — in its Docker image, for example — the mode isn't in the list, and a conversation that was saved with it opens in **Default**. If the container or machine is your sandbox, set `IS_SANDBOX=1` in Claude Code's environment variables or in the environment Codeg starts with, then reopen the conversation.

### Attribution and telemetry {#claude-code-attribution-and-telemetry}

Claude Code's **Defaults** tab has two switches that Codeg deliberately ships opposite to Claude Code's own defaults:

- **Send attribution/billing identifier to the API** — **off**, so Codeg doesn't add the identifying header.
- **Disable telemetry or redundant network requests** — **on**, so non-essential traffic stays off.

Codeg writes both explicitly rather than leaving them implied, so what the page shows is what's applied. Flip either back if your setup needs it — a managed account that bills by attribution header, say. → [Privacy](/reference/privacy)

### Prompt cache lifetime {#claude-code-cache-mode}

Two more switches there set how long Claude Code's prompt cache lasts, whatever it runs on. Claude's default is five minutes; each moves one part of the work to an hour:

- **1-hour cache for the main agent** — writes `"promptCacheTtl": "1h"`.
- **1-hour cache for subagents** — writes `"subagentPromptCacheTtl": "1h"`, which covers Claude Code's subagents, workflows and background helpers.

The trade-off: a one-hour cache survives long breaks, but writing to it costs more than writing to the five-minute one. Both are **off** by default. They're top-level keys in Claude Code's own `~/.claude/settings.json`, not environment variables, and turning a switch off deletes its key, back to Claude's default. Codeg always writes that default path: if you've moved Claude Code's home with `CLAUDE_CONFIG_DIR`, set the keys in that home's `settings.json` yourself. A switch reads on only when its key is exactly `"1h"`, and it follows the **Native JSON Config** in **Advanced**, so an edit there moves it; while that JSON is invalid, both switches are disabled. → [Token Usage](/guide/token-usage)

## Codex

OpenAI's coding agent. Codeg runs the `codex` CLI itself — yours, or a copy Codeg installs → [Which copy Codeg uses](/guide/supported-agents#own-cli) — with your own `~/.codex`. It runs on ChatGPT accounts, or on a [model provider](/guide/authentication#save-and-reuse-a-model-provider) that speaks **OpenAI Responses**. Several accounts can [share one history](/guide/connections#shared-history). → [Sign in from Codeg](/guide/authentication#sign-in-from-codeg)

### Model management {#codex-model-management}

Each connection of Codex has its own model list: open it and click **Edit** beside **Models**. For the one it shares with the terminal it's on the **Defaults** tab. There you find the list source, selected models, custom entries and refresh status. Choose **Codex built-in** to use the installed Codex catalog, or **From the provider** for the provider's own list. → [Fetch models from your provider](/guide/authentication#fetch-models-from-your-provider)

Choose which models Codex should expose and use the star to set a default. Custom entries can clone a native GPT model or use an **OpenAI-compatible** template for a gateway that accepts plain Responses requests. That template disables code-mode tools, native multi-agent, responses-lite and the custom apply-patch tool.

Automatic provider refresh keeps the last working list if a request fails. The **In use by Codex** status shows the applied list and **Refresh now** retries it. Save the list before you reconnect a session.

Since **0.55.0** (Codex 0.177), Codex's built-in catalog defaults to **GPT-6.3 Astra**; GPT-6.2 Sol, the default before it, and GPT-6.2 Astra are still listed. Since **0.48.0** the composer's model list shows the reasoning-effort range beside each model that reports one, unless every model would show the same range — GPT-5.5 stops at *Xhigh*, the Luna models at *Max*, GPT-6.3 Astra goes one past *Ultra* to *Persistent*, the rest go up to *Ultra*. Codex's built-in **Vertex AI** provider (`gcp`) is left alone: using a provider or flipping the **Enable WebSocket** switch never writes into a `[model_providers.gcp]` table, which Codex accepts only a few keys in.

**Between an account and an API key.** Since **0.62.1** a conversation that goes from an account to an API key, or from one provider to another, goes on in the same Codex session, as long as both keep their sessions in the same folder. If the other side can't read it, which can happen once Codex has compacted it, the conversation goes on in a new session that's told the latest part; when it goes back, it's in the session it left there. → [What goes along](/guide/connections#what-goes-along)

**When a saved mode is no longer allowed.** If an administrator's policy has since removed the mode a conversation was left in, it opens in **Default**, or in the first mode that is allowed.

### Sandbox and approvals {#codex-sandbox-and-approvals}

Codex's **Defaults** tab has a **Sandbox & approvals** group — the two questions of how much it can touch and when it stops to ask:

- **Approval policy** — **On request**, **Never**, or **Granular**. Granular controls shell escalations, policy-rule prompts, skill scripts, permission requests and MCP prompts separately; a disabled category is auto-rejected. The retired **Untrusted** value must be replaced before Codex can start.
- **Sandbox mode** — what it can write: **Read-only**, **Workspace write**, or **Full access (no sandbox)**. Workspace write adds **Extra writable folders** (absolute paths, one per line), plus switches for **network access** and whether to exclude **TMPDIR** and **/tmp** — all off by default.

Two things to know: these go into your global `~/.codex/config.toml`, so the `codex` CLI and its IDE sessions pick them up too; and they're **thread defaults**. What an ordinary prompt runs under is the **mode** the session is in, and Codeg derives the mode a session *starts* in from these two settings; after that, the composer's mode picker decides. The **Default** and **Auto-review** modes keep the **Extra writable folders** and **network access** you set here. Restart a session to apply a change. On Windows, workspace write falls back to read-only unless you've enabled Codex's experimental Windows sandbox.

#### Codex's modes {#codex-modes}

The composer offers Codex's own four presets, under the names Codex gives them, in English in every language:

| Mode | What it may write | Who answers a request for more |
| --- | --- | --- |
| **Read Only** | Nothing — Codex asks before every edit | You |
| **Default** | The workspace | You, for anything beyond it |
| **Auto-review** | The workspace | A model, which screens each request and asks you only about what looks unsafe |
| **Full Access** | Anything — no sandbox | No one: nothing is asked |

They used to have other names in Codeg: **Default** was *Workspace access*, and *Auto review* and *Approve for me* are **Auto-review** now. Modes saved in your conversations, to-dos, automations and assistants carry over by themselves.

In **Auto-review**, each review is marked on the step it was about: *auto-approved* or *auto-review declined*. Point at the mark for the risk and the reason. Before **0.62.1** every review was a line of its own, which broke a reply into pieces.

The mode a session **starts** in comes from your config:

| In `~/.codex/config.toml` | The session starts in |
| --- | --- |
| `sandbox_mode = "read-only"` | Read Only |
| `sandbox_mode = "workspace-write"` | Default |
| `workspace-write` with `approvals_reviewer = "auto_review"` | Auto-review |
| `sandbox_mode = "danger-full-access"` | Full Access |
| a `default_permissions` profile | That profile |
| no `sandbox_mode` | What Codex resolves for the folder (a trusted project's `.codex/config.toml` can set it) |

Permission profiles you've defined yourself as `[permissions.<id>]` tables are offered too, after the four presets.

::: warning Untrusted is retired
Current Codex no longer accepts `approval_policy = "untrusted"`: it refuses to start in Codeg, its own CLI and IDE sessions. Choose another policy and save. Use the **Read-only** sandbox mode when you need a session that cannot edit files.
:::

Other options for Codex:

- **How long a conversation may get**, on the **Defaults** tab since **0.61.0**. **1M context** lets a conversation grow longer before Codex compacts it; a model with a lower limit of its own keeps to that. **Auto-compact threshold** has Codex compact once a conversation holds that many tokens, and at 90% of the context window at the latest. Leave it empty to let Codex decide. Both go into `~/.codex/config.toml`, so they count in the terminal too.
- **Allow questions in Default mode**, in **MCP & tools**. Codex will only call its `request_user_input` tool in *Plan* mode, so in an ordinary turn its question is refused outright and **no question card ever reaches you** — the agent asks, gets told the tool is unavailable, and carries on guessing. Turning this on lets it ask in ordinary turns too. It writes `[features].default_mode_request_user_input` into your `~/.codex/config.toml` — the same key Codex's own `codex features enable` would set, and the flag is still under development upstream. Feature flags resolve when a thread is created, so it **takes effect on your next session**, not the one you have open. The switch governs that blocking tool. Since **0.42.2** (Codex 0.166), GPT-6 models can also ask **without stopping**, in any mode: the question shows on the usual card while Codex keeps working, your answer is steered into the turn, and a question still open when the turn ends is closed.
- **Suppress under-development warning**, in **Advanced**. While an under-development flag such as the one above is on, Codex shows an *Under-development features enabled* notice each time it connects. Since **0.49.0** this switch hides it, by writing `suppress_unstable_features_warning = true` at the top level of `~/.codex/config.toml`; turning it off removes the key. It's off by default, and the same key under a `[profiles.<name>]` table isn't reflected. Open sessions aren't marked for a restart.
- **Default model.** A connection's own default model comes first, then the one set in its model list. With neither, Codex uses its own default; choose a model explicitly if your provider doesn't serve it.

Codex's speed is in the composer's settings instead: a **Speed** choice — *Standard*, *Fast* and, where the model offers it, *Ultrafast* — for models that have a faster tier. The faster ones use up your allowance sooner. A Fast pick you'd saved carries over.

**Enable WebSocket**, on the **Defaults** tab, is only for a provider whose address supports Responses over WebSocket. Otherwise turns may fail.

### Commands and plans {#codex-commands}

Codex's `/` menu lists these commands, followed by your skills, which start with `$`:

- **`/status`** shows the model, folder, approval policy, sandbox, account, token usage, context window and limits.
- **`/mcp`** shows your MCP servers and their status; **`/mcp reconnect`** restarts the ones that aren't connected. → [MCP Servers](/guide/mcp#good-to-know)
- **`/skills`** lists the skills Codex can use in this folder.
- **`/review`** reviews your uncommitted changes, or follows the instructions you add. **`/review-branch`** with a branch name reviews against that branch, and **`/review-commit`** with a SHA reviews one commit.
- **`/compact`** summarizes the conversation to free up context.
- **`/goal`** with an objective has Codex keep working toward it; `/goal pause`, `/goal resume` and `/goal clear` control it. → [Goals](/guide/conversations#activity-timeline)
- **`/rename`** with a name renames the session, and **`/logout`** signs Codex out.

`/plan` works too, though the menu doesn't list it: it turns plan mode on or off, like the setting in the composer. A command you send while Codex is working waits for its own turn. What `/status`, `/mcp` and `/skills` answer isn't part of Codex's history, so it's gone when you reopen the conversation. Any other `/word`, `/init` included, goes to the model as you typed it.

**A finished plan asks before it's carried out.** When a turn in plan mode ends with a plan, a card asks *Implement this plan?* **Yes, implement this plan** leaves plan mode and starts the work; **No, and tell Codex what to do differently** sends your notes and goes on planning. If you send another message instead, the card closes.

### When Codex stops a turn {#codex-when-it-stops-a-turn}

- **A hook says why.** When one of your Codex hooks blocks a prompt or a tool call, or stops a turn, a notice says which — *UserPromptSubmit hook blocked the prompt*, for example — with the reason the hook gave. It isn't shown again when you reopen the conversation.
- **A spend limit isn't retried.** Since **0.49.0** (Codex 0.172), a turn stopped by an API key, project or organization spend limit reads **Limit reached**, with no **Retry**, since Codex won't retry it. → [When a turn fails](/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure)
- **Forking at a reply with memory citations works.** Since **0.48.0** it forks at that reply, where it used to fail.
- **Turns Codex starts on its own stream live.** Since **0.51.0**, a turn Codex starts without a prompt from you — a `/goal` continuation, say — shows up as it runs, where it used to appear only after a reload. **Stop** on such a turn, or a new prompt of yours taking over, also answers any question or plan approval it was waiting on, and on a [to-do](/guide/tasks) in review the task's change counts follow what it did.

## Gemini

Google's official Gemini CLI, run through `npx`. It runs on Google accounts, on a [model provider](/guide/authentication#save-and-reuse-a-model-provider) that speaks **Gemini**, or on **Vertex AI**, which **Add connection** offers with Application Default Credentials, a service account file or an API key. Its sessions live under `~/.gemini`, which `GEMINI_CLI_HOME` relocates by naming the directory *above* `.gemini` — not the same convention as Antigravity's `GEMINI_HOME`. → [Where each agent keeps its sessions](/guide/supported-agents#where-each-agent-keeps-its-sessions)

## OpenClaw

A personal AI assistant you self-host, run through `npx`. It **refuses MCP servers handed to it over ACP**, so none of yours reach an OpenClaw session and it can't lead a [delegation](/guide/multi-agent) — though another agent can delegate *to* it. Its session store, `~/.openclaw/agents/`, can't be relocated. It runs on what you've set up in OpenClaw itself; under **Add connection**, **OpenClaw Gateway** points it at a gateway, with its address, token and session key.

## OpenCode

Codeg runs the `opencode` program itself — yours, or a copy Codeg installs → [Which copy Codeg uses](/guide/supported-agents#own-cli) — with the settings, sign-ins and history you already have. It needs **OpenCode 2.6.6 or later**. An older copy is reported as too old, with buttons to update it or to use Codeg's.

### Providers and models {#opencode-providers-and-models}

OpenCode can run on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider): **Add connection** → **Use an API key**. It also has providers of its own. One you've connected in OpenCode can be added as a connection too, so Codeg can switch to it.

To set up OpenCode's own, open them from **Add connection**. Use **Connect Provider** for those in its catalog, or **Custom providers** for an endpoint you define yourself. API keys go into OpenCode's own credential store. Providers that require OAuth are signed in through `opencode auth login` in a terminal. **Fetch models** lists a custom endpoint's models. The main and small models are on the **Defaults** tab. Since **0.42.0** those two lists leave out providers you haven't enabled and models OpenCode 2 marks `disabled`; the composer's model picker still lists everything OpenCode reports.

Codeg follows OpenCode 2's `providers` configuration and keeps comments, formatting and unrelated fields in `opencode.jsonc` or `opencode.json`. The file itself can be edited under **Advanced**.

### Permissions without the JSON {#opencode-permissions-without-the-json}

**Permissions**, on the **MCP & tools** tab, edits OpenCode 2's ordered `permissions` array. Each rule has an `action`, a `resource` and an `effect` of `allow`, `ask` or `deny`:

- **Auto-accept every permission** replaces the per-tool rules with one allow-all rule and clears agent overrides and legacy tool toggles that could still prompt. Hard denies in policies still apply.
- **Global default** sets the `*` rule for actions without a more specific override. **Unset** follows OpenCode's own policy.
- **Per-tool permissions** cover shell commands, edits, reads, paths outside the project, sub-agents, skills, search and web access. OpenCode 2 uses **shell** as the action for commands.
- **Fine-grained rules** match commands, paths, URLs or other tool targets; `*` matches any characters, `?` one character, and a leading `~` expands to your home directory for paths.

The **last matching rule wins**. Codeg writes the global rule first, then each tool's general rule before its patterns. **Fix order** repairs an ordering it can safely normalize; overlapping patterns that need a decision stay in the native editor. Agent-specific overrides are shown because they apply after these rules.

Legacy 1.x `permission` and `tools` blocks are read, and the next visual edit converts them to `permissions`. JSONC comments and unrelated settings survive. An unreadable file or unrecognized rule shape pauses visual editing instead of overwriting it.

### Plugins and behavior {#opencode-plugins-and-behavior}

Use plugins built for **OpenCode 2**. The plugin manager, on the **MCP & tools** tab, accepts npm packages and local directories and writes the `plugins` list; OpenCode installs package plugins when the next session starts. Entries from the old `plugin` list are marked **OpenCode 1 list** and move to `plugins` on the next add or remove.

The behavior and compaction controls, on the **Defaults** tab, also use OpenCode 2's settings. **Reserved tokens** — the room kept free before automatic compaction, `compaction.buffer` — takes a share of the context window, from `1%` to `99%` (such as `20%`), as well as a token count; left empty, OpenCode keeps 15% of the window free, at least 16,000 tokens. **Background compaction** writes `compaction.background`. Left unset it's **on**, as in OpenCode itself: summaries are prepared in the background, and even the ones never used cost tokens, so turn it off to save them. Legacy settings that OpenCode ignores are identified in the panel — an old `experimental.background_compaction` among them — with **Remove** to clear them. They stay until you click **Remove** or change **Background compaction**, which drops the old key; **Sharing** is no longer effective. **SSE MCP servers are unsupported**: use streamable HTTP if the server offers it, or leave OpenCode out of that server's assignments. → [MCP Servers](/guide/mcp#choose-which-agents-get-a-server)

### In a conversation {#opencode-in-a-conversation}

Commands, scripts and sub-agents show their progress as they work. What goes on in the background keeps doing so after the reply, and its result appears when it's there.

- **Write to it while it works.** Your message goes into the running turn. → [Talk to an agent mid-turn](/guide/conversations#talk-to-an-agent-mid-turn)
- **Go back.** You can fork from any reply, and edit any message but the first. In a Git repository the edit can put the files back too, as long as **Filesystem snapshots** on the **Defaults** tab isn't off. If you've gone back in the same session in OpenCode's own window and not written there since, Codeg says so and sends nothing until you've decided it there. → [Edit and resend a message](/guide/conversations#edit-and-resend)
- **The `/` menu** lists what OpenCode has in this folder: its own commands, yours, and all skills, those of plugins and of a `skills` path in its config included. `/compact` summarizes the conversation.
- **Goals.** `/goal` with an objective has OpenCode work until it's reached; `/goal pause`, `/goal resume` and `/goal clear` control it. OpenCode pauses the goal when another conversation opens in the same folder; click **Resume** to go on. → [Goals](/guide/conversations#activity-timeline)

**Sub-agents and context windows.** A sub-agent can start sub-agents of its own, two levels deep by default; **Sub-agent depth** in the behavior controls sets the limit, and `1` stops it. And a Claude model with a context window above 432,000 tokens runs with 432,000, which is what the context ring measures against, unless your OpenCode config declares a window for that model.

## Cline

An autonomous coding-agent CLI, run through `npx`. Under **Add connection**, **Use an API key** runs it on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider); you choose the model there, and your terminal's Cline stays as it is. Cline's own form is there too, for signing in with Cline or for a provider your terminal should use as well. Cline keeps both under `~/.cline/data/`.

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

Hermes is a special case: it manages its own stable of model providers. **Add connection** opens the form for them, with a **Provider** list in three groups:

- **API key** providers — enter your key (and a base URL, if the provider needs one) plus a model name. The key is saved to Hermes's own `~/.hermes/.env`.
- **OAuth** providers (Nous, OpenAI Codex, Gemini, GitHub Copilot, and more) — no key to type; click **Run Hermes setup** and Hermes authenticates you in a terminal.
- **AWS** (Bedrock) — uses your existing AWS credentials from the environment.

For anything the form doesn't cover, **Open ~/.hermes** shows the folder, and the **Advanced** tab lets you edit Hermes's `config.yaml` directly.

In the conversation, Hermes now offers models grouped by provider and a mode selector, and since **0.42.0** a **reasoning effort** setting beside them — for a self-updated Hermes from the official installer too. Reopening a session restores those choices. Since **0.42.1** (Hermes 0.23) a model picked during a turn applies from the next message. With Codeg's own provider config, Hermes 0.23 names its models differently, so a model you'd saved under the old name isn't reapplied — the session starts on the configured model; pick it again.

**Its own MCP servers work again.** Hermes **1.0.8**, which Codeg moved to in **0.57.0**, fixes a problem of the versions before it: in a session that also receives servers from Codeg — any session with [codeg-mcp](/guide/multi-agent) attached — every call to a server in Hermes' own `config.yaml` failed, including those you assign to Hermes in [Harness Engineering → MCP](/guide/mcp). If you run an older Hermes from the official installer, update it.

::: warning Hermes: two things to watch for
- **One conversation can take others down.** This is still the case on 1.0.8. Hermes conversations share one background service, started by the first of them. On Linux, Windows and some macOS setups, disconnecting that first conversation stops the service and interrupts turns running in the other Hermes conversations; a prompt sent a few seconds later works again.
- **A provider it can't reach looks like a hang.** When the network to its provider is down, Hermes 1.0.8 waits for it to come back, for up to six hours, and shows nothing meanwhile. Press **Stop** to end the turn.
:::

## CodeBuddy

Tencent Cloud's coding assistant, run through `npx`. Sign in from Codeg, which runs `codebuddy` in a terminal, or use its **API key**, with a region — International, China or iOA — and a service address if you need them.

A conversation started in CodeBuddy's own terminal on **2.168.2** runs every step through a single REPL tool, so in Codeg it shows one **REPL** card per step; conversations you start in Codeg aren't affected. Since **0.36.0** a reopened conversation shows a slash command the way you typed it, not the prompt it expanded to. Since **0.41.2**, stopping CodeBuddy no longer loses the next queued message: Codeg holds it briefly, because CodeBuddy ignores a prompt that arrives right after a stop. Since **0.44.0** (CodeBuddy 2.184.0) Codeg leaves out the line-range hint CodeBuddy adds to every file it reads, so previews and line numbers stay right, live and in history; and since **0.49.0**, on CodeBuddy 2.186.0 or later, its context compactions show as the usual compaction divider, live and in history. After a `/new` or `/clear`, CodeBuddy takes no more messages in that session; since **0.59.0** Codeg then disconnects, and **Reconnect** picks the conversation up again. → [Activity timeline](/guide/conversations#activity-timeline)

## Kimi Code

Moonshot AI's CLI coding assistant, run through `npx`. Since **0.62.0** Codeg recommends Kimi Code **2.12.0**. It can take a message [in the middle of a turn](/guide/conversations#talk-to-an-agent-mid-turn) (from 2.11.0 on), and you can [edit and resend a message](/guide/conversations#edit-and-resend). Its questions come as one form with room for your own words, and each reply names the model that wrote it. It requires **Node.js 24.15.0 or later** on the machine running the agent. If your account is on **kimi.ai** rather than kimi.com, signing in needs `kimi login --region global`. Without the flag the CLI always targets kimi.com and a kimi.ai account has no way in — Codeg's login hint names it for you.

### Provider, model, and reasoning {#kimi-code-provider-model-and-reasoning}

Under **Add connection**, **Use an API key** runs Kimi Code on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider) that speaks **Anthropic Messages** or **OpenAI Chat Completions**. You choose the model there, and Kimi in your terminal stays as it is.

The rest of this section is about Kimi's own form, for a provider your terminal should use as well. It exists because of a quirk of the CLI: `kimi acp` only accepts a **stored login token**, never a key handed to it at launch. So an API key can't simply be passed through — Codeg writes a **managed provider** into `~/.kimi-code/config.toml` and seeds a local gate token so sessions can open at all. Inference still runs on your key; the token only unlocks the door.

**Two ways to run it:**

- **API key** — pick the provider shape from six Kimi accepts (**Kimi / Moonshot**, **OpenAI** in either Chat Completions or Responses form, **Anthropic**, **Google Gemini**, or **Google Vertex AI**, which uses your GCP credentials and takes no key at all), then a base URL where one is needed. Moonshot's two regions — `api.moonshot.ai` and `api.moonshot.cn` — are one click apart.
- **Sign in with a Kimi account** — **Sign in to Kimi Code** runs `kimi login` in a terminal, and Codeg stores nothing.

**Model** — the model id written to `config.toml`, plus **Max context size**. That second field looks optional and isn't: Kimi's schema requires it, and without it Kimi discards the entire model block and every prompt comes back empty. It defaults to **262144**. **Test & list models** calls your key and reports what it can actually reach, so a typo shows up as *this model is not in the list* rather than as a *model not found* mid-conversation. Kimi Code 2.10.1 and later send an image only to a model that declares image input or that Kimi knows by name; since **0.56.0** Codeg declares it on the model it writes, so if you set your key up earlier and Kimi says it can't see your images, save this form once more.

**Reasoning** — Kimi only offers a **Thinking** picker in the composer when the model declares a reasoning capability, so this part of the form declares one for it. **Levels offered** become the picker's rows and are forwarded to the provider verbatim, so pick ones your model accepts; choose none and the composer falls back to a plain Off / On toggle. You can set a **default level** (or let Kimi choose), and for a model that always reasons, drop the *Off* row entirely. Changes take effect on new sessions.

**Credential placement** chooses between an inline `api_key` and the provider's env sub-table. The **Advanced** tab has a raw editor for `config.toml`, which overwrites the whole file verbatim, what the form wrote into it included.

**History reads the way it did live.** Since **0.35.2**, on Kimi Code **2.2.0**, a reopened conversation shows your prompts as you sent them: attachments as badges and thumbnails rather than raw `<resource>` text, a skill or command you invoked as `/name args`, and no internal prompt standing in for your message on a turn Kimi started itself. Titles leave attachment text out, name a mentioned file by its name, stop at 100 characters, and no longer flip between two versions.

::: warning A leftover environment variable wins
`kimi acp` reads the `KIMI_MODEL_*` family — `KIMI_MODEL_BASE_URL`, `KIMI_MODEL_API_KEY`, `KIMI_MODEL_NAME` — *before* `config.toml`, so one left in the agent's [Environment Variables](/guide/agents#configure-an-agent) silently overrides everything this form writes. It warns you while any is still set, and saving clears them — so what you can see is what's in force.
:::

**Plans, files and MCP sign-ins.** Since **0.41.2** Kimi Code's plan mode no longer ends the turn at its first tool call, and since **0.43.0** (Kimi Code 2.6.0) approving, dismissing or asking for changes to a plan no longer reads as a failed tool. Since **0.41.4** it can read text files up to 16 MiB through Codeg, where most other agents get 2 MiB per read. An MCP server waiting for you to authorize it shows its reconnection status, and since **0.43.0** the link to open in your browser. And since **0.42.1**, saving its MCP servers keeps Kimi's own `environment_id` and `deferred` fields.

**Retries, its own turns and a busy agent.** Since **0.52.0**, on Kimi Code **2.9.0** or later:

- **A retried model request** shows as the [retry line under the composer](/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure) — *retrying attempt 2*, say — the same strip other agents' retries use, and clears when the reply streams again. It used to be spliced into the reply's text and lost on reopen.
- **Turns Kimi starts on its own** — when a background task finishes, a scheduled job runs (one missed while it was closed included), or it's triggered by the system — stream live as turns of their own, where they used to be dropped. **Stop** ends only what's on screen: Kimi doesn't stop its own turn and finishes it.
- **A message Kimi turns away while busy** — while its own turn runs, or a turn you stopped hasn't wound down — isn't lost: your turn stays open, Kimi's output streams into it, and Codeg sends your message again once that turn ends, as often as it takes. Stopping or disconnecting drops it unsent.

If a Kimi Code conversation is active in another client, Codeg reports that it is in use. Finish or release it there before resuming here; Codeg no longer replaces it with a new empty session.

## Pi

A self-extensible coding agent. Codeg runs the `pi` CLI itself — yours, or a copy Codeg installs → [Which copy Codeg uses](/guide/supported-agents#own-cli) — with your own `~/.pi/agent`. It runs on Pi's own logins, on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider), or on a provider you've set up in Pi itself, whose form **Add connection** opens. Codeg adds its own tools to Pi, so Pi can lead a [delegation](/guide/multi-agent), ask you questions on a card and work on [to-dos](/guide/tasks) like the other agents.

The model picker follows Pi's **`enabledModels`** setting and lists only the models it allows. MCP servers for Pi go in Pi's own files, `~/.pi/agent/mcp.json` or a project's **`.pi/mcp.json`**; Pi starts a project's servers only once you trust the folder. A Pi selection question offers only its listed choices, with no **Other**.

**Extension notifications and mid-turn messages.** A message a Pi extension raises pops up as a notification and shows as a line in the conversation. [Insert into current turn](/guide/conversations#talk-to-an-agent-mid-turn) hands your message to Pi itself, which takes it as soon as the reply or tool call it's on has finished, without cutting either short.

### Commands {#pi-commands}

Pi's `/` menu lists these commands, followed by Pi's own: those of your extensions, your prompt templates and your skills (`/skill:name`, unless Pi's `enableSkillCommands` setting is off).

- **`/session`** shows the number of messages, the tokens, the cost and the session file.
- **`/export`** saves the session as an HTML file in the conversation's folder and links to it.
- **`/name`** with a name renames the session, and the conversation with it.
- **`/compact`** summarizes the conversation to free up context, following any instructions you add. **`/autocompact`** turns Pi's automatic compaction on or off.
- **`/steering`** and **`/follow-up`** show how Pi takes in messages that are waiting, or set it: `all` at once or `one-at-a-time`.
- **`/changelog`** shows what's new in the Pi you're running.

A command you send while Pi is working waits for its own turn.

### Project trust {#pi-project-trust}

Pi loads a repository's own `.pi/` files — settings, skills, prompts, and **`.pi/extensions`, which are JavaScript modules that run when Pi starts, with your permissions** — only for a folder you trust. When you open a Pi session in a folder that ships such files and you haven't decided about it, a card asks first, with Pi's own answers. The answer is saved in Pi's own trust file, applies to every folder inside, and counts when you run `pi` in a terminal too. The **Trust** tab lists what you've decided, with **Revoke** on each row. → [Workspace Trust](/guide/workspace-trust#pi)

### Reasoning on a custom provider {#pi-reasoning-on-a-custom-provider}

Pi sends a reasoning effort only for a model that **declares** it can think — and an undeclared model has every level clamped to *Off*, which is why the composer's reasoning picker used to snap straight back the moment you touched it on a custom provider.

**Reasoning**, in the form for Pi's own providers, is where you declare it: a switch, the **levels pi accepts** as chips — seven since **0.32.3**, when **Max** joined them — and, folded away, the value each level is sent as, which is what an endpoint expecting `LOW`/`HIGH` needs. The list isn't free-form because pi's isn't; Pi refuses a name outside its seven. The default-level select narrows to the levels you actually made available.

Since **0.31.0** a pi model's **context window** comes from pi's own `models.json`, resolved by provider and model id and honouring pi's 128K default for a listed model that declares none. A self-hosted or proxied model therefore shows a real percentage in the context ring, instead of a raw token count or a window pi isn't actually running with.

### What each model can think at, and the Pi it needs {#pi-thinking-levels-and-version}

Since **0.32.3** pi's thinking goes up to **Max** — on the models that offer it, and only those: the two top levels, *xhigh* and *max*, exist only for a model that names them. So the composer's thinking picker lists the levels the **current model** really has, and that form says, under the level you choose, what pi will do with the selected model — *"offers: off · low · …"*, or, in amber, that the model **doesn't offer** your level and pi will run it at the nearest one it has: the next higher, else the next lower. Models that do offer your level still get it.

Two requirements go with it:

- **Pi 1.5.1 or later**, the oldest Pi that Codeg runs. An older one shows as too old on Pi's page, with the button to fix it.
- **Folders that mean the same thing everywhere.** On the **Advanced** tab, the **Config directory** must be absolute or under `~/`. A relative one would point somewhere different in every workspace, so it's refused until it's fixed.

## Grok

xAI's coding agent, run through `npx`. It runs on SuperGrok or X Premium+ accounts (`grok login`), on an API key from xAI, on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider), or on **A model on your own endpoint**, which is written to Grok's `config.toml` and becomes its default model, in your terminal too. If your organization has set which service Grok uses, Codeg doesn't run it on another one. → [Use an API key](/guide/authentication#connect-with-an-api-key) Unlike most agents, it has a **reasoning effort** dropdown of its own on the **Defaults** tab, from low up to **Max**, written into Grok's own config.

Since **0.39.0**, a model on your own endpoint can declare its supported **reasoning-effort levels**, so those choices appear in the composer too. Codeg also detects a native Grok installation under `~/.grok/bin`, including on Windows. Since **0.42.1**, **Upgrade** really switches Grok to the new version — before, the old build kept running — and after **Uninstall** Grok no longer reads as installed; a copy that Codeg's own npm install left in `~/.grok/bin` isn't taken for a native one. Since **0.42.2** Grok's background sub-agents keep showing their progress after the turn that started them has ended, and since **0.46.0** (Grok 1.0.88 or later) a reopened conversation whose model you've since removed from Grok's config stays on it, and the composer shows that model rather than the first in the list.

Grok takes a message [in the middle of a turn](/guide/conversations#talk-to-an-agent-mid-turn), and you can fork from any of its replies and [edit and resend a message](/guide/conversations#edit-and-resend).

## Cursor

Anysphere's coding agent, downloaded as a native binary that carries its own Node runtime. It runs on Cursor accounts, which **Sign in** opens a browser for, or on a **Cursor API key** for headless machines. → [Use an API key](/guide/authentication#connect-with-an-api-key)

Since **0.51.0** Codeg also clears a `GROK_BUILD_API_KEY` inherited from the environment it starts in: Cursor's CLI from 2026.11.30 reads that variable ahead of `CURSOR_API_KEY`, so a key left there for something else quietly replaced your subscription or saved key. If you do want Cursor to use it, set it in Cursor's own **Environment Variables**.

**Trust a folder before Cursor opens it.** Since **0.55.0** (Cursor 2026.12.14 and later) Cursor won't open a session in a folder nobody has trusted. Codeg shows a notification naming the folder, with **Trust folder**: click it and Codeg records the trust the way Cursor's own prompt does, then reconnects. If your message wasn't sent, send it again. Trusting lets Cursor load the folder's own `.cursor` configuration — rules, MCP servers, CLI settings — so only trust folders whose contents you trust. A folder inside a trusted one counts as trusted too, except that trusting your home folder doesn't cover what's in it, and in **Run Everything** mode Cursor skips the check.

::: warning Cursor: a green light that wasn't
`cursor-agent status` reports itself signed in from the mere **presence** of a token, expiry unread — while the protocol path refuses to open a session on a token within five minutes of expiring, and the CLI has no refresh grant. An aged-out login therefore read **Logged in** forever while every single prompt failed.

Since **0.31.2** Codeg checks the credential against Cursor itself and says what it finds: **Signed in — credential not verified** when a stored login can't be used (usually an expired session — sign in again; the CLI can't refresh a browser login on its own), or the same state naming a **rejected API key** (revoked, expired or mistyped) when that's the method. On a **server**, where there is no browser to open, `cursor-agent` prints a URL for you to open on your own machine instead. For an unattended server, use an API key.
:::

### Families and knobs, not two hundred ids {#cursor-families-and-knobs-not-two-hundred-ids}

Cursor's catalog is one id per *combination* — around two hundred of them — so reaching a thinking level or the Fast flag meant knowing a string like `claude-opus-5-thinking-max-fast` by heart. Since **0.30.0** **Default model** on Cursor's **Defaults** tab — which sets the model a session starts on — groups that catalog into **families** and puts the variations beside the family name as knobs: **Thinking**, **Effort** and **Fast**, each shown only where that family actually varies on it.

Nothing is invented. Every value handed back is one Cursor's own CLI reported, because the suffix grammar is genuinely ambiguous — Cursor ships legacy aliases like `claude-4.5-opus-high` whose *name* ends in what looks like an effort token. Ask for a combination that doesn't exist and it clamps to the nearest sibling, holding the dimension you just moved. Once a session is running, Cursor reports the same knobs itself — context size among them — as settings of their own on the composer's settings button.

Cursor's **permission switch** shows the mode the session actually runs in, which it didn't before 0.30.0: *Run Everything* and *Ask* were written in a way that couldn't tell "the user chose Ask" from "never chose anything".

Since **0.31.2** Codeg also answers Cursor's **own protocol extensions**. The CLI sends `cursor/ask_question`, `cursor/create_plan`, `cursor/update_todos`, `cursor/task` and `cursor/generate_image` as requests of its own invention; unanswered, each came back "method not found" and a live turn painted a red banner on every Task it spawned. The two that need you now land in the cards you already know — the **question card** and the **plan approval**, the same path Grok's take — and the other three are answered so the agent isn't left waiting on them.

On **Linux**, Cursor also simply works again as of **0.31.2**: the compatibility patch Codeg applies to Cursor's bundle was written against the macOS build and mis-targeted on Linux, so every prompt died with a `TypeError`. Installs already carrying the bad patch are repaired in place. A `cursor-agent` you installed yourself under `/opt` is neither patched nor repaired — it's outside what Codeg manages.

**The MCP settings Cursor adds itself survive.** Since **0.37.0**, saving a Cursor server in [Harness Engineering](/guide/harness) → **MCP** keeps fields such as `envFile`, `auth` and `tls`; an SSE server stays SSE; and those Cursor-only fields no longer leak into the configs Codeg writes for other agents. → [MCP Servers](/guide/mcp)

## DeepSeek Harness

DeepSeek's own coding harness, which Codeg drives through the community `deepseek-acp` bridge rather than DeepSeek's automation-only transport — [why](/guide/supported-agents#deepseek-harness). Since **0.45.0** it needs Node.js **22.19.0** or later, and preflight's **Node.js version** row fails an earlier Node 22. Since **0.42.0**, history from DeepSeek Harness 0.2.x shows tool output, failures and cache-write usage, conversations migrated from earlier versions included, and since **0.43.0** its questions show their full text and each option's description. Since **0.48.0** an answer you type into one of its questions shows on the card, where it read *Not selected*; since **0.48.1** Codeg's tools that wait on you — the question card, a wait on a [delegation](/guide/multi-agent) — are no longer cut off after 60 seconds; and since **0.49.0** its `grep` and `glob` give up after 30 seconds, with a failed tool card.

### Endpoint and key {#deepseek-harness-endpoint-and-key}

The simplest way is **Add connection** → **Use an API key** → **DeepSeek**, with a key from DeepSeek. Any other [model provider](/guide/authentication#save-and-reuse-a-model-provider) works too if it serves **Anthropic Messages**: since **0.45.0** the harness speaks DeepSeek's Anthropic-compatible API, so an address that only serves OpenAI's Chat Completions doesn't.

If you've set the harness up in a terminal with `deepseek-acp --setup`, or have `DEEPSEEK_API_KEY` in your environment, that's already in the list as the connection shared with the terminal. A key you add in Codeg is used as you picked it, whatever is stored there.

Model and reasoning effort aren't part of this. The adapter advertises both as ordinary session options, so they live in the [composer](/guide/conversations#start-a-session-—-the-composer) and belong to a conversation rather than to the agent. The model a session starts on is set on the **Defaults** tab. *Which* models the composer offers is set there too — [below](#deepseek-harness-models).

### Choose the models it offers {#deepseek-harness-models}

Two cards on the **Defaults** tab shape the composer's model list. Both reach sessions started after you save. Both find `~/.dsh` through the `DSH_HOME` Codeg itself was started with: a `DSH_HOME` set only in DeepSeek's **Environment Variables** moves the harness, not the cards, so they'd edit a store the agent no longer reads.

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

Signing in is Qoder's own browser flow: **Sign in** runs `qoder login` in a terminal in Codeg, with the copy Codeg manages. That one lives in Codeg's cache rather than on your `PATH`, so a bare `qoder login` in your own terminal may just say *command not found*.

**It's always the CLI.** On macOS and Linux a `qoder` command can be the **Qoder IDE** — Linux packages link it to the IDE, and on macOS it's the IDE's shell command — so until 0.51.1 opening Codeg or its settings could open the IDE's window. Since **0.51.1** Codeg runs **`qodercli`** there — the CLI Qoder's own `qoder` command starts — looking for it where it looked for `qoder`, and also in the official installer's `~/.qoder/bin/qodercli/`. Windows is unchanged.

For a machine where no browser can open — a server, a container — add a connection with **Use an API key** instead and paste a **personal access token**. It's passed as `QODER_PERSONAL_ACCESS_TOKEN`.

Everything else Qoder reads lives in **one file**, `$QODER_CONFIG_DIR/settings.json` (default `~/.qoder`), shared with the `qoder` CLI — and the **Advanced** tab edits it verbatim. That's deliberate: writing the whole file back is also the only way to **delete** a key, which a field-by-field editor can't express.

Model and reasoning effort aren't here. Qoder reports them over ACP, so the composer's own selectors own them, per session — and since **0.35.2** a conversation's details show the model you switched to last, not the one it started on. → [Authentication & Models](/guide/authentication)

Since **0.42.1** Codeg starts Qoder with its MCP **lazy loading** turned off — Qoder 1.1.84 turned it on by default, which hid MCP tools behind generic ones — so MCP tool cards, Codeg's own tools and history keep working. On **Windows**, since **0.42.2** Codeg starts the real Qoder program behind its `qoder.cmd` launcher, which broke Qoder's startup, and **Diagnose** shows which program that is. Since **0.41.3**, stopping Qoder while it waits for an approval also closes that tool call.

**Sub-agents run in the foreground.** Qoder 1.1.94 and later run the sub-agents the model starts in the background by default and send their replies outside the turn, where Codeg can't show them. So since **0.49.0** Codeg starts Qoder with `QODER_ENABLE_AGENT_SESSIONS=0`: every sub-agent runs in the foreground and reports within the prompt that started it. That also takes away what depends on background agents — the model is no longer offered background runs or named teammates, and `/subtask` and background forks go with them. To get them back, set `QODER_ENABLE_AGENT_SESSIONS=1` in Qoder's **Environment Variables**, which win over Codeg's; a background sub-agent that finishes after Qoder has answered then doesn't show its reply live — click **Load background activity** when it appears at the bottom of the conversation, or reopen the conversation.

Since **0.35.2** Qoder can also ask you things with **its own question tool**, on the same question card the other agents use, where before it had to fall back to Codeg's. The answers you pick stay on the card afterwards — multi-select ones included — as they now do for Claude Code's own question tool too, instead of reading *No selection*.

## Google Antigravity

Google's agent-first coding tool. Since **0.50.0** Codeg runs the **Antigravity CLI** in its own ACP mode (`agy acp`, or `antigravity acp` for the copy Codeg installs), where it used to download Google's standalone ACP server; since **0.50.2** Codeg can install that CLI for you, and an `agy` you installed yourself still works. Your earlier Antigravity conversations still open.

### Install the CLI {#antigravity-install-the-cli}

- **Install it from Codeg.** In **Settings → Agents → Google Antigravity**, **Install** downloads the recommended release of Google's Antigravity CLI (**1.6.1** since 0.57.0) from [Google's GitHub releases](https://github.com/google-antigravity/antigravity-cli/releases) — for macOS, Linux and Windows, x64 and ARM64 — and checks it against a SHA-256 digest built into Codeg before unpacking it into Codeg's agent cache (`acp-binaries/antigravity-acp/<version>/`). The **Version** tab then shows the version like that of any other bundled binary. `codeg-cli agents install antigravity` does the same from a terminal.
- **Or keep your own `agy`.** A CLI you installed with [Google's installer](https://antigravity.google/download) is found on your `PATH`, then in `~/.local/bin`, and on Windows also in `%USERPROFILE%\AppData\Local\agy\bin` — but it's used **only while Codeg has no copy of its own**. Once you press **Install**, sessions and the browser-free sign-in run Codeg's copy, even if a newer `agy` is on your `PATH`. With only your `agy`, **Diagnose** passes with *Using the system-installed agy*.
- **Upgrade downloads Codeg's recommended version**, like OpenCode and Cursor — it no longer runs `agy update`. **Custom install** takes any version, and when Google publishes a release newer than the recommended one, **Upgrade to unreviewed latest …** offers it straight away; neither is checked against Codeg's digest. → [Install the newest release](/guide/supported-agents#unreviewed-latest)
- **No self-updates mid-session.** Codeg starts Antigravity with `AGY_CLI_DISABLE_AUTO_UPDATE=1`, whichever copy it runs, so a session never updates itself; an `agy` you run in a terminal still does. **Uninstall** removes only Codeg's copy, and refuses — naming its path — when the only copy is yours.
- **Where it keeps things.** Conversations are one SQLite file each under `~/.gemini/antigravity-cli/conversations/`, MCP servers are in `~/.gemini/config/mcp_config.json` — which [Harness Engineering](/guide/harness) manages — and global instructions in `~/.gemini/AGENTS.md`. A `GEMINI_HOME` you set moves the `.gemini` folder (not `AGENTS.md`); `agy` itself refuses that variable, so Codeg passes the folder as `--gemini-dir` instead.
- **Conversations from before 0.50.0** stay in the list, read from `antigravity-acp/conversations`. Opening one copies it into the CLI's folder so the CLI can resume it; the original is left where it was. With **Include conversation content** on, [backups](/reference/settings/system#backup) carry both folders, but not Antigravity's shared `conversation_summaries.db` — a restored conversation finds its project folder from its own record.

### Sign in {#antigravity-sign-in}

The CLI manages its own sign-in, cached in your system keyring or its own file. **Add connection** offers these ways to run it, besides a [model provider](#antigravity-model-provider):

| Way | What it needs |
| ------ | ------------- |
| **Sign in to Google Antigravity** | Your Google account, on any Antigravity plan: the free tier, a paid plan or a **Gemini Enterprise** business plan, which the CLI asks you to pick after you sign in. The CLI reuses its cached sign-in |
| **Gemini API key** | A Gemini Developer API key, passed as `GEMINI_API_KEY` |
| **Gemini Enterprise Agent Platform** | Formerly Vertex AI. Either a **Google API key**, or a project and location with Application Default Credentials (`gcloud auth application-default login`) |

The last two are together under **Gemini API key or Agent Platform**. **Gemini Enterprise** hasn't been a way of its own since **0.55.0**: it's a plan you pick after signing in, and it brings its own project.

Credentials the way you picked doesn't use are cleared at launch, so a `GEMINI_API_KEY` left in your shell can't take over a session that runs on a Google account.

- **No browser on this machine?** The CLI prints a Google link. Open it on any device — your phone, your laptop — approve access, and paste the **authorization code** back.
- **Signed in as the wrong account?** [Add the other one](/guide/connections#add-a-connection) as a second connection, or open the one you have and **Sign out**, then sign in again.

### Use a model provider {#antigravity-model-provider}

Since **0.50.1** Antigravity can run on a [model provider](/guide/authentication#save-and-reuse-a-model-provider) instead of a Google sign-in: **Add connection** → **Use an API key**. It needs an **OpenAI Chat Completions** or a **Gemini** endpoint; when the provider has both, **Message format** in the connection's details picks one, OpenAI Chat Completions by default — in the Gemini format Antigravity sends a Vertex-style `labels` object that most Gemini-compatible gateways reject. Sessions then send the model list and every turn to that endpoint, with the provider's key as a Bearer token, and no Google credential is passed.

**Reasoning levels.** A gateway lists bare model ids, but Antigravity offers a reasoning level only for a model listed as a level variant. So the connection's **Models** list the provider's models (add any with **Add**) and let you tick the levels each takes — **Low**, **Medium**, **High**, **Extra**, **Max** — and its **Default**. Once any model has a level, sessions use this list in place of the gateway's, and the composer offers those levels. For a model Codeg hasn't verified, a warning says that Antigravity may send it as *id-high* rather than as the id plus a level, which the gateway may reject.

### Permissions, sandbox and telemetry {#antigravity-permissions-sandbox-and-telemetry}

Three launch settings on the **Defaults** tab, each taking effect for new sessions:

- **Permission mode** — **Follow session mode (default)** leaves approvals to the composer's mode (*default*, *accept-edits*, *auto*, *plan*, as the CLI reports them) and your permission rules. **Turbo** launches `agy acp --dangerously-skip-permissions`: every tool permission request is approved without asking, though explicit deny rules and the system denylist still apply.
- **Terminal sandbox** (off) — launches with `--sandbox`, so the agent's terminal commands run under the CLI's sandbox restrictions.
- **Disable telemetry** (off) — launches with `--disable-telemetry`, so the CLI sends no usage telemetry.

**Use AI credits**, on the same tab, lets Antigravity go on with the credits your account already has once a personal plan's quota runs out. This spends credits, and applies to `agy` in your terminal too.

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

**Signing in** is Kiro's own business: **Sign in** runs `kiro-cli login` in a terminal, and a login you made yourself counts too. For a server or a container where no browser can open, [use an API key](/guide/authentication#connect-with-an-api-key); it's passed as `KIRO_API_KEY` and stored in Codeg's database. The **Defaults** tab holds **Permission mode**:

- **Ask before running tools (default)** — Kiro sends you each tool call that needs approval, shell commands and file writes among them; read-only tools run without asking.
- **Trust all tools (--trust-all-tools)** — sessions launch with that flag, and nothing asks. It applies to new sessions; an open one shows the *Reconnect to apply* bar.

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

Z.ai's ZCode. Codeg runs the program inside **your own ZCode app** — [how that works](/guide/supported-agents#zcode). You need two things Codeg doesn't install: the **official ZCode 4.2.1** or later, signed in or given a Coding Plan key, and **Node.js 22.16** or later with `node:sqlite` (Bun won't do). ZCode updates itself.

**Finding ZCode.** Codeg looks for the desktop app's own entry first — `%LOCALAPPDATA%\Programs\ZCode\resources\glm\zcode.cjs` on Windows (also `%ProgramFiles%\ZCode\resources\glm\zcode.cjs` for a ZCode installed for all users, then wherever Windows' uninstall registry says it is), inside `ZCode.app` on macOS, under `/opt/ZCode` or `/usr/share/zcode` on Linux, and `/usr/lib/zcode`, where Arch's `zcode-bin` package installs it — then for `zcode` on your `PATH`. For Node it tries each one it can find, your `PATH` and then the usual version managers, and takes the first that's 22.16 or later and loads `node:sqlite`, so an older Node at the front of your `PATH` doesn't hide a newer one. When detection fails, set **`ZCODE_BIN`** (ZCode's `zcode.cjs` entry) or **`ZCODE_NODE`** in ZCode's **Environment Variables** — an absolute path or a command name on your `PATH`; a relative path is refused, and a value you set is used as given rather than swapped for a guess. The **Official ZCode runtime** row in preflight shows what was found.

**What it runs on.** ZCode uses what's set up in its app: your sign-in there, or a **GLM Coding Plan API key** added in its model provider settings (**Use API key**). Or run it on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider): **Add connection** → **Use an API key**; your ZCode app stays as it is. On a server, where the app's sign-in may be out of reach, use a key.

**In a conversation**, the model, its thinking and the mode are those ZCode offers. You can [write to it while it works](/guide/conversations#talk-to-an-agent-mid-turn), fork from any reply, and [edit and resend a message](/guide/conversations#edit-and-resend), with the files put back if you like. Sub-agents and background commands show their progress. `/goal` with an objective has ZCode go on until it's reached; `/goal pause`, `/goal resume` and `/goal clear` control it, and stopping a turn pauses it too. A goal can't be set in plan mode. When a plan's limit is reached, the conversation says when it's over. → [When one runs out](/guide/connections#when-one-runs-out)

**Images and PDFs** can be pasted, dropped or uploaded.

**Skills** you create or enable for ZCode go to `~/.zcode/skills`, which ZCode reads before the shared `~/.agents/skills`, and a folder's to its `.zcode/skills`; ZCode is a column in Skill Packs and in the **Skills** section of [Harness Engineering](/guide/harness), whose **By agent** view also lists the folder skills ZCode loads from a folder's `.agents/skills` and, inside a Git repository, from both folders of each parent up to the repository root, and edits each where it lies. `ZCODE_HOME` moves none of them.

**History.** Conversations from the ZCode app and its terminal can be [imported](/guide/aggregation). Those you started in Codeg while it still used a community bridge stay readable, and go on. A ZCode you set up yourself as a [custom agent](/guide/custom-agents) stays a separate agent, with its own history.

**MCP servers.** ZCode takes **stdio** servers only. Codeg keeps them in a record of its own and hands them over when a session starts.

## TRAE CLI

ByteDance's TRAE CLI 2.0, new in **0.37.0**, which is available to customers on TRAE Enterprise's flagship plan. Like Kiro CLI, Codeg doesn't install it: you install `traecli` with [TRAE's own installer](https://docs.trae.cn/cli_get-started-with-trae-cli-2), and Codeg finds it on your `PATH` — where the Windows installer puts it — or in `~/.local/bin`, and launches `traecli acp serve`. The badge reads **official installer**, **Upgrade** runs `traecli update` and tells you when you were already up to date, and there's no Custom install or unreviewed-latest offer.

Two ways to run it:

- **Sign in** runs `traecli login` in a terminal, with your enterprise SSO. A login you made yourself counts too.
- **Use an API key** takes a **personal access token**, for a server or a Docker install where no browser can open. TRAE CLI doesn't read the token by itself, so Codeg signs in with it whenever a session starts; a `TRAECLI_PERSONAL_ACCESS_TOKEN` in Codeg's own environment works the same way. If that sign-in fails, Codeg still tries to open the session on whatever `traecli login` left behind, which works only if that login is still good.
  If your organization runs TRAE on its own domain, enter its address with the token; it's passed as `TRAECLI_HOST`.

Model, mode and reasoning effort aren't in the settings: TRAE CLI reports them, so they're on the composer's settings button.

**Max Mode.** Since **0.56.0** the composer's agent settings have a **Max mode** switch for a model with a long-context variant, which gives it a 1M-token window in place of 200K. If the variant doesn't take the reasoning effort you've chosen, the nearest one it does take is used. TRAE CLI 0.225.0 and later has a context-window setting of its own, which appears instead; a Max mode choice you'd saved carries over to it.

TRAE CLI does its own file reads, writes and commands. Its **MCP servers** go to `~/.trae/traecli.toml`, under `[mcp_servers]` — no SSE — and its skills to `~/.trae/skills`, a folder the TRAE IDE shares. `TRAE_HOME` moves both. Set in TRAE CLI's own Environment Variables, it also moves the file [Harness Engineering](/guide/harness) → **MCP** reads and writes, since **0.46.0**; the **Skills** and **Skill Packs** sections follow only a `TRAE_HOME` in Codeg's own environment. Codeg records its history itself, so only the conversations you run in Codeg are there, and sessions from TRAE CLI's own terminal can't be imported yet. So far it has been tested on macOS only, and the Docker image doesn't include `traecli`.

## Command Code {#command-code}

Command Code's terminal coding agent, new in **0.37.0**. It's an ordinary npm agent — **Install** in Settings → Agents puts it in place, and it needs **Node.js 22** or later — and a copy you installed yourself with `npm i -g command-code` is picked up too. Codeg always launches it as `command-code`, never by its short name `cmd`, which on Windows is the system shell.

Two ways to run it:

- **Sign in** runs `command-code login` in a terminal. A login you made yourself counts too.
- **Use an API key** is for a machine where no browser can open. It's passed as `COMMAND_CODE_API_KEY`. A key in Codeg's own environment works too.

Model, mode and effort come from Command Code and live on the composer's settings button — and the model list there is **Command Code's own catalog**: models you've added to Command Code yourself can't be picked in Codeg. Its questions arrive as permission cards, with one option per answer.

Its **MCP servers** go to `~/.commandcode/mcp.json` — no SSE — and its skills to `~/.commandcode/skills`. Codeg records its history itself, so sessions from Command Code's own terminal can't be imported yet, and Command Code doesn't advertise forking, so *Fork from here* isn't offered. So far it has been tested on macOS only.

**Ads in replies.** From version **1.100.4**, which Codeg **0.62.1** recommends, Command Code may send an ad after a reply. It comes from Command Code's own service, which has no setting to turn it off, and arrives as ordinary reply text, so Codeg can't tell it apart or leave it out.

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

## GitHub Copilot {#github-copilot}

GitHub's coding agent, the Copilot CLI, built in since **0.61.0**. It's an ordinary npm agent: **Install** in Settings → Agents puts it in place, and it needs **Node.js 20.6** or later. A copy you installed yourself with `npm i -g @github/copilot` is picked up too. Its own updater stays off in Codeg; **Upgrade** in Settings → Agents brings the new versions.

Two ways to run it:

- **Sign in** runs `copilot login` in a terminal, for your Copilot subscription. You can add more accounts, each with a folder of its own. An added account doesn't take `COPILOT_GITHUB_TOKEN`, `GH_TOKEN` or `GITHUB_TOKEN` from your environment, because Copilot would use that token instead of the account; `gh` in its sessions then uses its own sign-in.
- **Use an API key** runs it on any of your [model providers](/guide/authentication#save-and-reuse-a-model-provider), except one that only speaks Gemini. Choose a model there: Copilot doesn't ask the provider for its models.

Its modes are **Agent**, **Plan** and **Autopilot**. You can write to it [in the middle of a turn](/guide/conversations#talk-to-an-agent-mid-turn), and when work it left in the background is done, it goes on by itself. Forking works from its latest reply, and editing a message isn't possible.

Your Copilot conversations from the terminal can be [imported](/guide/aggregation), with their token usage. Its **MCP servers** are in `~/.copilot/mcp-config.json`, its instructions in `~/.copilot/copilot-instructions.md` and its skills in `~/.copilot/skills`, all shared with your terminal. `COPILOT_HOME` moves the folder.

If you had added the Copilot CLI as a [custom agent](/guide/custom-agents) before, that one stays as it is, and the built-in one starts switched off.

## Next steps

- [**Supported Agents**](/guide/supported-agents) — the roster, what each agent runs on, and where each keeps its sessions.
- [**Connections**](/guide/connections) — what an agent runs on, and what happens when it runs out.
- [**Authentication & Models**](/guide/authentication) — signing in, API keys, model providers, and picking a model.
- [**Working with Agents**](/guide/agents) — enable an agent, run its preflight, and start a session.
- [**Custom Agents**](/guide/custom-agents) — register an ACP agent that isn't on the roster.
