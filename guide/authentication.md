---
title: Authentication & Models
description: Sign an agent in with its own subscription or give it an API key, keep your keys in one place under Model Providers, pick the model it runs, and know where every credential lives.
---

# Authentication & Models

Codeg ships no model of its own. Every agent brings its own credentials — a subscription you already pay for, or an API key — and talks to its own models. This page is about signing an agent in or giving it a key, and choosing which model it uses once it can run.

You do this per agent, in **Settings → Agents**: click an agent, and its **Connections** tab shows what it runs on. An agent you already use in a terminal is listed there from the start. Having several for one agent, and what happens when one runs out, is on its own page: [Connections](/guide/connections). Enabling an agent and confirming it's healthy come first — see [Working with Agents](/guide/agents) — and [Supported Agents](/guide/supported-agents) is the roster this all applies to.

## How agents authenticate

What an agent can run on comes in three shapes. **Add connection** offers the ones that apply to it:

- **The agent's own account** — the subscription or plan you already have (Anthropic, ChatGPT, Google, and so on). You sign in with it; there's no key to handle.
- **An API key** — from one of your [model providers](#save-and-reuse-a-model-provider), or, for agents that only talk to their maker's service, that maker's own key.
- **Something set up in the agent itself** — whatever its config files or your environment variables already say, and a few ways only one agent has, such as Vertex AI for Gemini.

An agent can have several of these at the same time. → [Decide which one is used](/guide/connections#rules)

## Sign in with a subscription

The simplest path is to use the agent's own subscription — the plan you'd use from its CLI. An agent you've already signed in to in a terminal is signed in here too: Codeg uses the agent's own login and stores nothing extra. Otherwise, sign in from Codeg.

### Sign in from Codeg {#sign-in-from-codeg}

Wherever an agent says it **needs sign-in** — in the list in **Settings → Agents**, on a [connection](/guide/connections), on the welcome page, above the composer — there's a **Sign in** button. It opens a small window, and what you see there depends on the agent and on where you are:

| Agent | At the computer running Codeg | From a browser or phone |
| --- | --- | --- |
| **Claude Code** | Your browser opens; finish there and the window updates by itself | Open the page on any device, sign in, and paste the code it shows |
| **Codex** | The same | Open the page on any device and enter the code Codeg shows |
| **Antigravity** (since **0.62.1**) | The same | Open the page on any device, sign in, and paste the code or the address it ends on |
| Other agents with a login of their own | A terminal inside the window runs the agent's own sign-in. Where it prints a link or a code, Codeg shows them to open or copy | The same terminal |

**Use a terminal instead** switches Claude Code to the terminal way. For Codex, **Use a code instead** gives you a code to enter on any device; the first time, turn on device code sign-in in ChatGPT's security settings. When you've finished in a terminal, Codeg notices by itself for most agents; where it can't tell, it asks, and you click **I'm signed in**.

Since **0.62.1** you can close the window: the sign-in goes on, and you're told when it's done. **Cancel sign-in** ends it. One that isn't finished within 15 minutes is given up, and nothing half-added stays in your list; start it again whenever you like. Sessions already running on that account pick up the new sign-in once they're idle.

It's the agent's own sign-in. The first one is kept where the agent keeps it, so it counts in your terminal as well. Another account you add leaves the first alone; you can choose [the folder it goes into](/guide/connections#login-folder).

### Agent by agent

- **Claude Code**, **Codex** — a Claude or ChatGPT account, in the browser as above.
- **Gemini** — a Google account. A terminal in the window runs `gemini`, which asks you to sign in.
- **Google Antigravity** — a Google account on any Antigravity plan; since **0.55.0** that includes Gemini Enterprise, which you pick as your plan after signing in. → [Google Antigravity](/guide/agent-setup#antigravity-sign-in)
- **Pi** — its own login, where you choose the provider. → [Pi](/guide/agent-setup#pi)
- **Cursor** — `cursor-agent login`, which opens a browser window. Since **0.31.2** Codeg also checks that a stored login still works rather than trusting the CLI's word. → [Cursor](/guide/agent-setup#cursor)
- **Grok** — SuperGrok or X Premium+, through `grok login`.
- **Kimi Code**, **CodeBuddy**, **Qoder**, **Kiro CLI**, **TRAE CLI** (your enterprise SSO), **Command Code**, **Cline**, **GitHub Copilot** and **OpenCode** — the agent's own login command, already running in the window's terminal.
- **DeepSeek Harness**, **Hermes** and **OpenClaw** — the agent's own setup, in the same terminal.
- **MiniMax Code** — run `mcode login`, or `mcode login --region global` for a global account, on the backend machine. Providers with a key of your own are set up in MiniMax Code itself and need no MiniMax login. → [MiniMax Code](/guide/agent-setup#minimax-code)
- **ZCode** — sign in to the ZCode app, or save a Coding Plan **API key** there; Codeg uses what the app has and copies nothing. For a Z.ai account the window can also run ZCode's own `zcode login`; for a BigModel account, sign in in the app or run `zcode login bigmodel`. → [ZCode](/guide/agent-setup#zcode)

The integrated terminal (**⌘J**) is right there for the logins you run yourself.

## Use an API key {#connect-with-an-api-key}

Prefer to pay per API call, or go through a relay that speaks an OpenAI, Anthropic or Gemini format?

1. In **Settings → Agents**, click the agent and then **Add connection** → **Use an API key**.
2. Choose the **Provider**: one you've already added, a service from the list, or **Custom** for an address of your own.
3. Enter the key, and choose a model where the agent needs one.
4. Tick other agents under **Also use it for** if they should have it too.
5. Click **Test**, then **Add**. Some services can't be tested this way; you can add them anyway.

The address and key are saved as a model provider, so you enter them once, however many agents use them. This works for **Claude Code, Codex, Gemini, Google Antigravity, DeepSeek Harness, OpenCode, Pi, Kimi Code, Cline, Grok, GitHub Copilot and ZCode**. Kimi Code, Cline, Grok, GitHub Copilot and ZCode need a model chosen: they don't ask the provider for one.

**Agents that take only their own maker's key** ask for that key, and for what goes with it:

| Agent | Key | Goes with it |
| ----- | --- | ------------ |
| **Cursor** | From the Cursor dashboard. It's a *Cursor account* key: `cursor-agent` only talks to Cursor's own service | — |
| **Grok**, for xAI's own service | From the xAI console | A service address, if you need another |
| **Kiro CLI**, **Command Code** | An API key from your account there | — |
| **Qoder** | A personal access token | — |
| **CodeBuddy** | An API key from your account there | A region — International, China or iOA — and a service address |
| **TRAE CLI** | A personal access token | Your organization's own TRAE address |

These are the way to go on a server or in a container, where nobody can sign in through a browser.

**Hermes** keeps its providers in its own settings, and Codeg opens the form for them from **Add connection**. **Cline**, **Kimi Code** and **Grok** have such a form as well, for a provider that should also be there in the terminal. → [Per-Agent Setup](/guide/agent-setup)

## Save and reuse a Model Provider

**Settings → Model Providers** is the one place for addresses and API keys. What you enter while adding a connection shows up here too. A provider is described by the **message formats** it serves rather than by the agent it's for, so one provider — a relay that speaks both Anthropic's and OpenAI's formats, say — can serve several agents at once.

| Format | Agents that can use it |
| ------ | ---------------------- |
| **Anthropic Messages** | Claude Code, DeepSeek Harness, OpenCode, Pi, Kimi Code, Cline, Grok, GitHub Copilot, ZCode |
| **OpenAI Chat Completions** | Google Antigravity, OpenCode, Pi, Kimi Code, Cline, Grok, GitHub Copilot, ZCode |
| **OpenAI Responses** | Codex, OpenCode, Pi, Cline, Grok, GitHub Copilot, ZCode |
| **Gemini** | Gemini, Google Antigravity, OpenCode, Pi, Cline |

**To add one here:**

1. Click **New** and choose the **Provider**: one of the more than 30 known services — Anthropic, OpenAI, Google Gemini, xAI, Mistral, DeepSeek, OpenRouter, Groq, Together AI and Fireworks AI among them, the China and Global sites of Kimi, Zhipu GLM / Z.ai, Alibaba's Qwen, MiniMax and SiliconFlow, Volcengine Ark, Xiaomi MiMo and ModelScope, the **coding plans** of several of these, and **Ollama** and **LM Studio** on your own computer — or **Custom** for any other address. For a known service, Codeg fills in the name, the addresses and the billing, and **Get API key** opens its key page.
2. Fill in the **Name** and the **API Key**. One key covers the whole provider. For a server of your own without one, tick **This service takes no key**.
3. For a custom one, give one **Base URL** per **Message format** it serves under **API endpoints**, at least one in all. Each row says which agents can use it.
4. If you like, list its **Models**, typed or fetched from the provider. They're offered wherever you choose a model for it.
5. For a custom one, **Billing** says whether you pay as you go or have a plan. Codeg only shows it, for instance before a conversation moves to something you pay for by the token.
6. Under **Use for**, tick the agents that should have it. Each gets a connection to it.

**The list** shows which agents use each provider, the end of its key, and its balance where the service reports one. You can filter it by format. **Use for…** gives a provider to more agents.

**Change the address or key** at any time, for a known service too. Every agent that uses the provider takes the new one with its next message. If your terminal was using exactly the old address and key, it gets the new ones too, and Codeg says so. A format that an agent uses can't be removed, but its address can change. The saved key isn't shown until you click the eye; leave the field empty to keep it.

**Delete it** and the connections that use it go as well. Codeg first shows which agents and how many conversations that concerns. The conversations stay, and you pick another connection to go on with one.

**Which models an agent uses** is set on its connection, not on the provider: open the connection in **Settings → Agents** and click **Edit** beside **Models**. For Claude Code that's a main and a reasoning model, a default for each tier (**Haiku**, **Sonnet**, **Opus**, **Fable**), a custom entry and extra models for `/model`; for Codex its model list; for Antigravity the models and their [reasoning levels](/guide/agent-setup#antigravity-model-provider). A field you leave empty is the agent's own choice.

**Antigravity takes two formats.** When its provider serves both, it uses **OpenAI Chat Completions** unless you choose otherwise; most Gemini-compatible services reject the Gemini requests Antigravity sends.

## Fetch models from your provider {#fetch-models-from-your-provider}

Since **0.41.1**, Codeg can ask a provider which models it has. You get the list wherever you choose one: while you add a connection, in a connection's **Models**, on the **Model Providers** page, and in the forms for the own providers of OpenCode, Cline, Pi and Grok. Search it, refresh it, or type a model ID yourself.

For **Claude Code**, **Extra models in /model** adds entries to the picker for sessions Codeg starts. Organization-managed model lists and Claude's `availableModels` still take precedence.

For **Codex**, use **Model list source** in the connection's **Models**: **Codex built-in** or **From the provider**. The provider route supports a native Codex catalog or an OpenAI-style model list, with an optional **List URL**. Check the displayed destination host before fetching: the provider key is sent there. Choose the models to offer, then save.

A native catalog picks up new models on refresh, except models you explicitly removed; if the provider later omits a model, the native catalog drops it. An OpenAI-style list is an allowlist: new IDs wait for you to select them in **Choose models**, while a selected ID stays available when a later response omits it, using its last-seen details. Background refresh retains the last working list on failure and shows the error alongside **Refresh now**. → [Codex model management](/guide/agent-setup#codex-model-management)

## Choose a model

Which models you can pick comes from the **agent**, not Codeg. Once an agent connects, the model list on the composer's [settings button](/guide/conversations#start-a-session-—-the-composer) shows exactly what that agent offers for the way you signed in — so the choices differ from one agent to the next. A long list gets a search box, and the model the agent recommends is marked. Pick one there and it takes effect for the conversation.

- **Each conversation keeps its own model.** Since **0.48.0** a model you pick in a conversation stays with that conversation, across reconnects, and doesn't change any other conversation's. A pick made in a **new conversation, before its first message**, is also what Codeg preselects the next time you start a session with that agent on this device. → [Start a session](/guide/conversations#start-a-session-—-the-composer)
- **Codex lists each model's reasoning-effort range.** Since **0.48.0**, where an agent's models support different effort levels, the model list shows each one's range beside it — *Low–Xhigh*, *Low–Ultra* — and leaves it out when they're all the same, as Claude Code's are.
- **A connection can have a default model of its own.** Set it under **New conversations start with** on that connection. There's no per-folder model default; a folder default sets the *agent*, not the model.
- **Reopened Claude Code history reads a 1M window where the model has one.** Since **0.35.0** the context ring of a Claude Code conversation you reopen measures against **1M** for the models that have it natively — Opus 4.7 and later, Sonnet 5 and later, Haiku 5.5, Fable and Mythos — instead of 200K. The window isn't stored, so older conversations pick it up the next time they're read. The same release made **Claude Haiku 5.5** the suggested Haiku model.
- **A Claude Code conversation saved on a *(1M context)* entry keeps working.** Since Claude Code **2.1.285**, a gateway behind a custom API address lists the plain models only — they use their 1M window by default — and some accounts lost the separate *Opus (1M context)* entry earlier. A conversation set to such an entry carries on with its plain twin rather than falling back to the default model. If your gateway stops at 200K, Claude Code's own advice is `/autocompact 200k`.
- **A saved Fable pick survives Claude Code 2.1.287.** That version renamed its Fable entry from `claude-fable-5-1` to `fable`, so the Fable pick Codeg had saved matched nothing and every connect fell back to the default model. Codeg now carries the pick over to the one entry that names the same model — by its name, *Fable 5.1*, by the start of its description, or by the id a **Default Fable Model** slot pins — for as long as an entry still names that version; a *(1M context)* Fable pick follows the same way. If no entry names it, or more than one does, nothing is carried over this way — see the next point for a newer Fable — and failing that the session runs on Claude Code's default. The saved pick itself isn't rewritten — choosing Fable again saves the new id.
- **Fable 5.1 becomes Fable 5.2.** Since **0.42.2** (Claude Code 2.1.321) the Fable entry is Fable 5.2. Through an API gateway, where no entry names 5.1 any more, a saved Fable 5.1 pick moves to that entry instead of falling back to the default model — but only to the one Fable entry naming a newer version, and never to a model you've pinned in a **Default Fable Model** slot. With a claude.ai login that still lists Fable 5.1, the pick stays on 5.1.
- **A model is captioned the way its own agent names it.** Since **0.31.0** Codeg records the id/name pairs an agent's model picker advertises, so the reply footer, the session details and the sidebar's hover chip read `Qwen3.8-Flash` where the transcript itself only records an account-internal id like `qfmodel`.

**Reasoning effort** is set in the composer, per session — with a few agents' settings adding something the composer can't express:

- **Grok** has a dropdown on its **Defaults** tab, from low up to **Max**, written into Grok's own config.
- **Claude Code** and **Codex** had one until **0.30.0**, when both were deleted. They read as the knob that decides how hard a turn thinks while the composer's per-session picker is what actually governs it, so the two could disagree with nothing on screen to say which won. An `effortLevel` already written into a config file is **left alone** rather than cleaned up.
- **Pi** works like Kimi Code rather than like Grok: because pi only sends an effort for a model that *declares* one, the form for its own providers is where you declare it — a switch, which of pi's seven levels your model accepts, and the value each is sent as. Since **0.32.3** those levels run up to **Max**, and the form says what pi will actually run the selected model at. → [Pi: reasoning on a custom provider](/guide/agent-setup#pi-reasoning-on-a-custom-provider) · [What each model can think at](/guide/agent-setup#pi-thinking-levels-and-version)
- **Kimi Code** works the other way round: the form for its own provider declares which levels *exist* and the composer's Thinking picker offers them. → [Kimi Code](/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Cursor** treats effort as one of its model's knobs — on its **Defaults** tab for the model a session starts on, and as a setting of its own once a session is running. → [Cursor's families and knobs](/guide/agent-setup#cursor-families-and-knobs-not-two-hundred-ids)
- **Kiro CLI** offers **Thinking** and **Reasoning effort** only for a model that supports them, as settings Codeg builds from what Kiro reports. → [Kiro CLI](/guide/agent-setup#kiro-cli)

## Where credentials are stored

Codeg keeps agent credentials on the computer it runs on — nothing is uploaded to Codeg:

- **The agent's own files.** A sign-in stays where the agent's own tool keeps it: `~/.codex/auth.json`, `~/.hermes/.env`, `~/.grok/auth.json`, Kiro's `~/.kiro`, TRAE CLI's `~/.trae`, Command Code's `~/.commandcode/auth.json`, and so on. The same goes for keys in the agent's own settings. An account you've added has a folder of its own and keeps them there instead. ZCode's sign-in stays where the ZCode app or `zcode login` keeps it.
- **Codeg's local database.** Keys you type into Codeg — those of your model providers, and an agent's own key for Cursor, Kiro and the like — are stored locally by Codeg and passed to the agent when it launches. They're written into an agent's own files only when you ask for it, with [**Use in the terminal too**](/guide/connections#terminal). Like the agents' files, they aren't encrypted at rest, and showing only the end of a key is no protection — so treat access to your machine as the boundary.

This is separate from **git account** tokens, which *are* kept in your OS keyring. → [git accounts](/guide/git#git-accounts)

## Next steps

- [**Connections**](/guide/connections) — several accounts or keys for one agent, and what happens when one runs out.
- [**Working with Agents**](/guide/agents) — enable an agent and check that it's ready.
- [**Supported Agents**](/guide/supported-agents) — the full roster and what each agent is.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — once your agents are signed in, let them work together.
