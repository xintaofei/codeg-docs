---
title: Authentication & Models
description: Sign an agent in with its own subscription, a provider API key, or a custom endpoint — then pick the model it runs, and know where every credential lives.
---

# Authentication & Models

Codeg ships no model of its own. Every agent brings its own credentials — a subscription you already pay for, a provider API key, or a compatible endpoint — and talks to its own models. This page is about getting an agent authenticated so it can run, and choosing which model it uses once it can.

You do this per agent, in **Settings → Agents**: open an agent and its page shows the sign-in options that apply to it — [Per-Agent Setup](/guide/agent-setup) goes through every pane. A separate **Model Providers** pane holds reusable credentials for the agents that support them. Enabling an agent and confirming it's healthy come first — see [Working with Agents](/guide/agents) — and [Supported Agents](/guide/supported-agents) is the roster this all applies to.

## How agents authenticate

Because each agent authenticates its own way, its page offers only the options that make sense for it — usually a single **Auth Mode** dropdown under **Model provider**. Across the roster, those options come in three shapes:

- **The agent's own account** — sign in with the subscription or plan you already have (Anthropic, ChatGPT, Google, and so on). Codeg reuses the agent's own login; you don't hand it a key.
- **A provider API key and endpoint** — type an API URL and key straight into the agent's card to bill against an API account or a compatible gateway. This is the **Custom Endpoint** option.
- **A saved Model Provider** — point the agent at a provider you've stored once, with its endpoints and one key. Since **0.50.1** any agent that speaks one of the provider's API formats can use it: **Claude Code, Codex, Gemini, Google Antigravity and DeepSeek Harness**.

These are mutually exclusive: an agent uses one at a time, and switching the auth mode swaps between them. The next three sections take each in turn.

Several agents use their native sign-in rather than Codeg's auth-mode picker: **Kiro CLI**, **TRAE CLI**, **Command Code**, **ZCode** and **MiniMax Code**. Their setup instructions are below.

## Sign in with a subscription

The simplest path is to use the agent's own subscription — the plan you'd use from its CLI. An agent you've already signed in to in a terminal is signed in here too: Codeg uses the agent's own login and stores nothing extra. Otherwise, sign in from Codeg.

### Sign in from Codeg {#sign-in-from-codeg}

Wherever an agent says it **needs sign-in** — on its page in **Settings → Agents**, on the welcome page, above the composer, on an [account](/guide/accounts) — there's a **Sign in** button. It opens a small window, and what you see there depends on the agent and on where you are:

| Agent | At the computer running Codeg | From a browser or phone |
| --- | --- | --- |
| **Claude Code** | Your browser opens; finish there and the window updates by itself | Open the page on any device, sign in, and paste the code it shows |
| **Codex** | The same | Open the page on any device and enter the code Codeg shows |
| **Pi** and other agents with a login of their own | A terminal inside the window runs the agent's own sign-in | The same terminal |

**Use a terminal instead** switches Claude Code to the terminal way. For Codex, **Use a code instead** gives you a code to enter on any device; the first time, turn on device code sign-in in ChatGPT's security settings. When you've finished in a terminal, click **I'm done** and Codeg checks. A sign-in that isn't finished within 15 minutes is given up; start it again whenever you like. Sessions already running on that account pick up the new sign-in once they're idle.

It's the agent's own sign-in, kept where the agent keeps it, so it counts in your terminal as well.

### Agent by agent

- **Claude Code** — **Sign in**, or choose **Official Subscription** and Codeg uses your existing `claude` login. No key required.
- **Codex** — **Sign in**, or pick **Official Subscription** and click **Log in with ChatGPT**, which shows a code and a link to approve in your browser, and then **Account logged in**. Click it again anytime to sign in afresh or with another ChatGPT account.
- **Pi** — **Sign in** runs Pi's own login, where you choose the provider. Or enter a provider's API key in **Pi Configuration**. → [Pi](/guide/agent-setup#pi)
- **Gemini** — choose **Google Login** and complete Google's sign-in by running `gemini` in a terminal first.
- **Google Antigravity** — choose **Sign in with Google**, on any Antigravity plan; since **0.55.0** that includes Gemini Enterprise, which you pick as your plan after signing in. → [Google Antigravity](/guide/agent-setup#antigravity-sign-in)
- **Kimi Code**, **CodeBuddy** — run the agent's own login in a terminal (`kimi login`, `codebuddy`) and Codeg picks it up. Kimi Code has a pane of its own for the API-key route. → [Kimi Code](/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Kiro CLI**, **TRAE CLI**, **Command Code** — run the agent's own login once in a terminal: `kiro-cli login`, `traecli login` (your enterprise SSO) or `command-code login`; TRAE CLI's and Command Code's panes show the command with a copy button. For a server or a container, each takes a credential instead: Kiro's **API key** (`KIRO_API_KEY`), TRAE CLI's **Personal access token**, which Codeg signs in with whenever a session starts, and Command Code's **API key** (`COMMAND_CODE_API_KEY`), which outranks the login. → [Per-Agent Setup](/guide/agent-setup#kiro-cli)
- **MiniMax Code** — run `mcode login`, or `mcode login --region global` for a global account, on the backend machine. Existing bring-your-own-key providers need no separate MiniMax login. Configure endpoints and keys in MiniMax Code itself. → [MiniMax Code](/guide/agent-setup#minimax-code)
- **ZCode** — sign in to the official ZCode itself; the bridge Codeg runs reuses that login, and Codeg copies nothing. GLM Coding Plan accounts work, and since **0.41.2** so does a Coding Plan **API key**, saved in the desktop app or given to the bridge with its `setup` command. **Start Plan** models needed a captcha only the desktop app can solve, so bridges before Codeg **0.42.3** declined them. → [ZCode](/guide/agent-setup#zcode)
- **Grok** and **Cursor** each have an **Authentication method** picker of their own:
  - **Grok** — **Official Subscription** (SuperGrok or X Premium+ via `grok login`; nothing stored), **XAI API key** (a key from the xAI console, for headless runs), or **Custom endpoint** (a custom model with its own base URL and key, which becomes Grok's default).
  - **Cursor** — **official subscription**, where Codeg shows you the `cursor-agent login` command to run (a browser window opens) and reports **Logged in** once you refresh, or a **Cursor API key** from the Cursor dashboard for headless and server machines. Note that key is a *Cursor account* key — `cursor-agent` only talks to Cursor's own backend, so it isn't a route to a third-party endpoint. Codeg writes both into `~/.cursor/cli-config.json`, shared with the CLI. Since **0.31.2** Codeg also checks that a stored login still works rather than trusting the CLI's word. → [Cursor](/guide/agent-setup#cursor)

The integrated terminal (**⌘J**) is right there for the logins you run yourself.

## Connect with an API key or custom endpoint

Prefer to pay per API call, or route through an OpenAI/Anthropic/Gemini-compatible gateway? Choose **Custom Endpoint** in the agent's auth mode and fill in:

- **API URL** — the base URL of your provider or gateway.
- **API Key** — your key, masked with a show/hide toggle.
- **Model** — the model id to request, where the agent expects one.

Codeg hands these to the agent when it launches. Most agents accept this route, and the exact fields shown follow whatever that agent understands. Kiro CLI, ZCode, TRAE CLI, Command Code and MiniMax Code don't offer it: the first four talk to their own service (TRAE CLI's pane can point it at your organization's own TRAE deployment instead), while MiniMax Code keeps provider setup in its own CLI.

## Save and reuse a Model Provider

If you switch between endpoints, or want one credential shared across agents, save it as a **Model Provider** instead of retyping it. Since **0.50.1** a provider is described by the **API formats** it serves rather than by the agent it's for, so one provider — a gateway that speaks both Anthropic's and OpenAI's APIs, say — can serve several agents at once.

| Format | Agents that can use it |
| ------ | ---------------------- |
| **Anthropic Messages** | Claude Code, DeepSeek Harness |
| **OpenAI Chat Completions** | Google Antigravity |
| **OpenAI Responses** | Codex |
| **Gemini** | Gemini, Google Antigravity |

Other agents don't bind a provider; they keep their own sign-in or endpoint settings.

1. Go to **Settings → Model Providers → Add Provider**.
2. Pick a **Template**, or leave it on **Custom**. The 15 vendor templates fill in the name and the endpoints each vendor serves — Anthropic, OpenAI, Google Gemini, DeepSeek, OpenRouter, and the China and Global sites of Kimi, Zhipu GLM / Z.ai, Alibaba's Qwen, MiniMax and SiliconFlow — and add a **Get API key** button that opens the vendor's key page.
3. Fill in a **Name** and the **API Key**. One key covers the whole provider.
4. Under **API endpoints**, give one **Base URL** per **Message format** the provider serves — up to one each of the four, at least one in all. Each row says which agents can use it (**Usable by: …**). A row's format can be changed later.
5. Optionally list the provider's **Models**, typed or picked with **Choose models…**, which fetches the list through the first endpoint with a URL. These are offered as suggestions on each agent's settings page.
6. Open the agent in **Settings → Agents** and pick **Model Provider** — under **Auth Mode** for Claude Code, Codex and Gemini, **Model source** for Antigravity, **Connection** for DeepSeek Harness — then the provider under **Select Model Provider**. Only providers serving a format that agent speaks are listed.

**The models are set on the agent, not the provider.** Claude Code's model slots — a main and a reasoning model, a default for each tier (**Haiku**, **Sonnet**, **Opus**, **Fable**), a custom entry and **Extra models in /model** — are on its own pane and saved with the binding, as are Codex's model list, the model id of Gemini and DeepSeek Harness, and Antigravity's [reasoning levels](/guide/agent-setup#antigravity-model-provider). Once bound, the agent's URL and key show read-only, filled from the provider. For Claude Code the binding speaks for every model slot: one it fills is set on the agent, one it leaves empty is cleared, so nothing from an earlier setup lingers underneath.

**Antigravity is the one agent with two formats.** When its provider serves both, a **Message format** choice appears, set to **OpenAI Chat Completions** by default; most Gemini-compatible gateways reject the Gemini requests Antigravity sends.

**Editing a provider.** Change its key or an endpoint and Codeg updates every agent bound to it, then flags running sessions that need to **reconnect** to pick up the change. Since **0.50.1** clearing a provider's key also clears it from the agents bound to it, which used to keep the old key. An edit that would leave a bound agent with **no** format it speaks is refused — bind that agent elsewhere first — while an agent that still has another format on the provider moves to it, keeping its model settings. A provider still in use can't be deleted until you unlink it. The list can be filtered by format, and **Used by** shows which agents each provider serves.

::: tip Custom Endpoint vs. Model Provider
They configure the same thing — a base URL and a key — but differ in reach. **Custom Endpoint** is typed inline on one agent; a **Model Provider** is a named record you set up once and reuse across agents. If you only ever use one endpoint for one agent, Custom Endpoint is simpler; if you juggle several, or several agents share a gateway, save it as a provider.
:::

::: info Providers saved before 0.50.1
Upgrading converts each provider one for one: its old URL becomes the endpoint for the format its agent type spoke — Claude Code's as **Anthropic Messages**, Codex's as **OpenAI Responses**, Gemini's as **Gemini** — its models move into the provider's **Models** list, and every binding keeps its agent launching as before. Providers you'd saved twice for two agents aren't merged; to share one, add the second endpoint to one of them and rebind the other agent. [Configuration sync](/reference/settings/system#configuration-sync) converts older snapshots the same way, but a snapshot written by 0.50.1 can't be imported by an earlier version.
:::

## Fetch models from your provider {#fetch-models-from-your-provider}

Since **0.41.1**, supported model fields offer **Fetch models** after you enter an API URL and key. Choose from the returned list, search it, refresh it, or retry a failed request. This is available in Claude Code and Gemini endpoint/provider settings, OpenCode's provider editor, and supported model lists such as Cline, Pi and Grok. Model IDs can still be entered manually where the field allows it.

For **Claude Code**, **Extra models in /model** adds entries to the picker for sessions Codeg starts. Organization-managed model lists and Claude's `availableModels` still take precedence.

For **Codex**, use **Model list source** in its model section: **Codex built-in** or **From the provider**. The provider route supports a native Codex catalog or an OpenAI-style model list, with an optional **List URL**. Check the displayed destination host before fetching: the provider key is sent there. Choose the models to expose, apply the selection, then save the settings.

A native catalog picks up new models on refresh, except models you explicitly removed; if the provider later omits a model, the native catalog drops it. An OpenAI-style list is an allowlist: new IDs wait for you to select them in **Choose models**, while a selected ID stays available when a later response omits it, using its last-seen details. Background refresh retains the last working list on failure and shows the error alongside **Refresh now**. → [Codex model management](/guide/agent-setup#codex-model-management)

## Choose a model

Which models you can pick comes from the **agent**, not Codeg. Once an agent connects, the model list on the composer's [settings button](/guide/conversations#start-a-session-—-the-composer) shows exactly what that agent offers for the way you signed in — so the choices differ from one agent to the next. A long list gets a search box, and the model the agent recommends is marked. Pick one there and it takes effect for the conversation.

- **Each conversation keeps its own model.** Since **0.48.0** a model you pick in a conversation stays with that conversation, across reconnects, and doesn't change any other conversation's. A pick made in a **new conversation, before its first message**, is also what Codeg preselects the next time you start a session with that agent on this device. → [Start a session](/guide/conversations#start-a-session-—-the-composer)
- **Codex lists each model's reasoning-effort range.** Since **0.48.0**, where an agent's models support different effort levels, the model list shows each one's range beside it — *Low–Xhigh*, *Low–Ultra* — and leaves it out when they're all the same, as Claude Code's are.
- There's **no per-folder model default** — the model is chosen at the session level. (A folder default sets the *agent*, not the model.)
- **Reopened Claude Code history reads a 1M window where the model has one.** Since **0.35.0** the context ring of a Claude Code conversation you reopen measures against **1M** for the models that have it natively — Opus 4.7 and later, Sonnet 5 and later, Haiku 5.5, Fable and Mythos — instead of 200K. The window isn't stored, so older conversations pick it up the next time they're read. The same release made **Claude Haiku 5.5** the suggested Haiku model, on Claude Code's pane and in the model provider dialogs.
- **A Claude Code conversation saved on a *(1M context)* entry keeps working.** Since Claude Code **2.1.285**, a gateway behind a custom API address lists the plain models only — they use their 1M window by default — and some accounts lost the separate *Opus (1M context)* entry earlier. A conversation set to such an entry carries on with its plain twin rather than falling back to the default model. If your gateway stops at 200K, Claude Code's own advice is `/autocompact 200k`.
- **A saved Fable pick survives Claude Code 2.1.287.** That version renamed its Fable entry from `claude-fable-5-1` to `fable`, so the Fable pick Codeg had saved matched nothing and every connect fell back to the default model. Codeg now carries the pick over to the one entry that names the same model — by its name, *Fable 5.1*, by the start of its description, or by the id a **Default Fable Model** slot pins — for as long as an entry still names that version; a *(1M context)* Fable pick follows the same way. If no entry names it, or more than one does, nothing is carried over this way — see the next point for a newer Fable — and failing that the session runs on Claude Code's default. The saved pick itself isn't rewritten — choosing Fable again saves the new id.
- **Fable 5.1 becomes Fable 5.2.** Since **0.42.2** (Claude Code 2.1.321) the Fable entry is Fable 5.2. Through an API gateway, where no entry names 5.1 any more, a saved Fable 5.1 pick moves to that entry instead of falling back to the default model — but only to the one Fable entry naming a newer version, and never to a model you've pinned in a **Default Fable Model** slot. With a claude.ai login that still lists Fable 5.1, the pick stays on 5.1.
- **A model is captioned the way its own agent names it.** Since **0.31.0** Codeg records the id/name pairs an agent's model picker advertises, so the reply footer, the session details and the sidebar's hover chip read `Qwen3.8-Flash` where the transcript itself only records an account-internal id like `qfmodel`.

**Reasoning effort** is set in the composer, per session — with a few agent panes adding something the composer can't express:

- **Grok** keeps a settings-pane dropdown, from low up to **Max**, written into Grok's own config.
- **Claude Code** and **Codex** had one until **0.30.0**, when both were deleted. They read as the knob that decides how hard a turn thinks while the composer's per-session picker is what actually governs it, so the two could disagree with nothing on screen to say which won. An `effortLevel` already written into a config file is **left alone** rather than cleaned up.
- **Pi** works like Kimi Code rather than like Grok: because pi only sends an effort for a model that *declares* one, its pane is where you declare it — a switch, which of pi's seven levels your model accepts, and the value each is sent as. Since **0.32.3** those levels run up to **Max**, and the pane says what pi will actually run the selected model at. → [Pi: reasoning on a custom provider](/guide/agent-setup#pi-reasoning-on-a-custom-provider) · [What each model can think at](/guide/agent-setup#pi-thinking-levels-and-version)
- **Kimi Code** works the other way round: its pane declares which levels *exist* and the composer's Thinking picker offers them. → [Kimi Code](/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Cursor** treats effort as one of its model's knobs — on its settings pane for the model a session starts on, and as a setting of its own once a session is running. → [Cursor's families and knobs](/guide/agent-setup#cursor-families-and-knobs-not-two-hundred-ids)
- **Kiro CLI** offers **Thinking** and **Reasoning effort** only for a model that supports them, as settings Codeg builds from what Kiro reports. → [Kiro CLI](/guide/agent-setup#kiro-cli)

## Where credentials are stored

Codeg keeps agent credentials where the agents themselves do — nothing is uploaded to Codeg:

- **The agent's own native config.** A subscription login or key handled by the agent's CLI stays in that agent's files — `~/.codex/auth.json`, `~/.hermes/.env`, `~/.grok/auth.json`, Kiro's `~/.kiro`, TRAE CLI's `~/.trae`, Command Code's `~/.commandcode/auth.json`, and so on — exactly where the agent's own tool keeps it. An [account](/guide/accounts) you've added with its own folder keeps them there instead. ZCode's sign-in stays inside the ZCode app, and a key given to its bridge's `setup` command in `~/.zcode/v2/acp-accounts.json`.
- **Codeg's local database.** Keys you type into Codeg's UI — Custom Endpoint keys, saved Model Providers, and the key or token on Kiro CLI's, TRAE CLI's or Command Code's pane — are stored locally by Codeg and injected as environment variables when the agent launches. Like the agents' own config files, they aren't encrypted at rest, and the masked display is only cosmetic — so treat access to your machine as the boundary.

This is separate from **git account** tokens, which *are* kept in your OS keyring. → [git accounts](/guide/git#git-accounts)

## Next steps

- [**Working with Agents**](/guide/agents) — enable an agent and run its preflight before you sign in.
- [**Accounts**](/guide/accounts) — more than one sign-in for the same agent, and what happens at a usage limit.
- [**Supported Agents**](/guide/supported-agents) — the full roster and what each agent is.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — once your agents are signed in, let them work together.
