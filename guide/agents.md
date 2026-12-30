---
title: Working with Agents
description: Set up a coding agent, see at a glance whether it's ready, and start your first session — the same workspace whichever agent you run.
---

# Working with Agents

Codeg doesn't ship its own model. It's a workspace *for* agents — it connects to the coding-agent CLIs you already run, like Claude Code, Codex, and Gemini, and gives every one of them the same surface: the same composer, the same files and diffs, the same git and terminal. You choose which agent handles a conversation, and everything around it stays the same.

This page covers the essentials — setting agents up, making sure they're ready to run, and starting a session. Its neighbours go deeper: [Supported Agents](/guide/supported-agents) is the full roster, [Per-Agent Setup](/guide/agent-setup) goes through each agent's own settings, [Authentication & Models](/guide/authentication) covers signing in and picking a model, [Connections](/guide/connections) is what an agent runs on and what happens when that runs out, [Workspace Trust](/guide/workspace-trust) is what an agent asks before it works in a new folder, and [Custom Agents](/guide/custom-agents) is how to add one that isn't on the roster.

## How agents work

Each agent is a separate command-line program. When you start a session, Codeg launches that program as a background process and shows what it does in the workspace. **Claude Code**, **Codex**, **Pi**, **OpenCode** and **ZCode** run through their vendors' own programs; the others speak the **Agent Client Protocol (ACP)**, an open standard for driving coding agents. Either way you get the same workspace, whichever one you pick.

Codeg supports **twenty-one agents** out of the box, delivered four ways:

- **Claude Code**, **Codex**, **Pi** and **OpenCode** use the `claude`, `codex`, `pi` or `opencode` you already have, or a copy Codeg installs. → [Which copy Codeg uses](/guide/supported-agents#own-cli)
- Most others run through **npx** (an npm package), so they need Node.js on your machine. Codeg installs and updates them for you.
- **Cursor** and **Google Antigravity** are native **binaries** Codeg downloads for your platform (Cursor bundles its own runtime, so it needs no Node.js either). A copy you installed yourself — an Antigravity `agy`, say — is used while Codeg has no copy of its own.
- **Kiro CLI**, **ZCode**, **TRAE CLI** and **MiniMax Code** use the copy you installed from the vendor. Kiro and TRAE offer their native updater through **Upgrade**; ZCode's app updates itself, and MiniMax stays with its official installer. → [ZCode](/guide/agent-setup#zcode), [MiniMax Code](/guide/agent-setup#minimax-code)

Because ACP is an open protocol, the twenty-one aren't a limit: you can **register any other ACP-compatible agent** yourself, from the protocol's public registry or from its distribution JSON, and Codeg drives it the same way. → [Custom Agents](/guide/custom-agents)

Two things are tracked separately for each agent: whether it's **enabled** (allowed to appear in Codeg) and whether it's **installed** (actually present on your machine). They're independent — you can enable an agent before installing it, and Codeg will help you install it when the time comes.

## Set up your agents the first time {#first-run}

The first time you open Codeg, a **Welcome** page takes you from an empty app to your first conversation. It goes one step at a time, with the steps listed along the top and the buttons to go on or back at the bottom:

1. **Welcome to Codeg.** Pick your language and click **Get started**.
2. **Set up your agents.** Codeg looks for the agents on this computer and shows a row for each: **Claude Code**, **Codex**, **Pi**, **OpenCode** and **Gemini** first, then any others it found, with the rest folded under **More agents**. A row that isn't ready says what it still needs and has a button for exactly that — **Install**, **Sign in**, **Install Node.js** and so on. One that's already signed in or has a key in the terminal needs nothing. **Set up all** does this for **Claude Code**, **Codex**, **Pi** and **OpenCode** in one go: they install side by side and sign in one after another. **Re-detect** looks again. Once one agent is ready, **Continue** takes you on.
3. **Bring in your history** (optional). **Find my projects** reads the history your agents already keep and lets you choose which folders and conversations to bring in; **Skip** leaves it for later. → [Conversation Aggregation](/guide/aggregation)
4. **You're all set.** Codeg tells you which agent new conversations start with. Pick a project folder if you like, and **Start** opens a conversation in it; without one it opens the workspace.

Codeg remembers where you were if you close the window halfway. You can leave at any time: **Skip setup**, or **Start without an agent** while none is ready, skips the rest — without a ready agent, a new conversation then shows the same list, headed *Set up an agent to start*. To see the page again, choose **Welcome and setup** in the workspace, or click **Set up agents** in **Settings → Agents** to go straight to the agents. If you've used Codeg before, it doesn't open by itself. The phone interface has no welcome page: set agents up on the computer, or in the phone's **Settings** tab.

## Enable an agent

Agents are managed in **Settings → Agents**. The list shows each agent you use with its version — and **Upgrade to …** under it when there's a newer one — and the [connection](/guide/connections) it runs on with what's left of it. An agent that's all right says nothing else. Agents that are off or not installed are folded under **Not in use**. Click an agent to open its settings in a panel on the right; on a phone they're a page of their own. Since **0.61.0**, **Upgrade all** in the top-right corner upgrades every agent in use that has a newer version, one after another. It goes on when you close the window. When Codeg starts and finds newer versions, it also lists them above the status bar, where you can upgrade one or all of them. If you put it off, a small icon in the status bar opens the list again. A CLI you installed yourself stays yours to update. The switch in an agent's row turns it on or off, and the row's **⋯** menu has the rest: detect it again, move it to the top, uninstall it. On a new install, Codeg turns on the agents it finds on your computer and leaves the others off; turn on any other when you want it. Since **0.62.0** an agent that isn't installed has the switch too, and one that a later release brings starts off unless you have it. An **Add custom agent** button in the top-right corner is how you extend the list beyond the built-in twenty-one. → [Custom Agents](/guide/custom-agents)

Only **enabled** agents appear in the composer's agent picker. Disable the ones you'll never touch to keep that list short; if you ever disable everything, the composer just prompts you to *Open Agents settings* and turn one back on. The switch reaches past the picker, too: an agent you've switched off is also dropped from the targets another agent can [delegate](/guide/multi-agent) to.

## Check it's ready — preflight

When an agent can't start, the list says why, with the button that fixes it: next to its version if it's the program, next to its connection if it has nothing to run on. The welcome page and, in short, the message box of a new conversation say the same. For the details, open the agent: its **Version** tab comes first.

### When an agent needs attention {#needs-attention}

| What it says | What to do |
| ------------ | ---------- |
| **Not installed** | **Install**. For Claude Code, Codex, Pi and OpenCode you can also **Choose an installed binary…** |
| **Install failed** | **Retry**, or **Copy log** to see why |
| **Not connected** | **Connect**: sign in, or use an API key → [Connections](/guide/connections#first-steps) |
| **Needs sign-in** | **Sign in**, right there → [Sign in from Codeg](/guide/authentication#sign-in-from-codeg) |
| **Used up** | Wait for the reset, or add a connection → [When one runs out](/guide/connections#when-one-runs-out) |
| **All connections off**, **None used automatically** | Open the agent and turn one on → [The list](/guide/connections#the-list) |
| **Version … is too old** | **Use Codeg's copy**, or **Update mine** to update your own |
| **This version is known not to work** | **Use Codeg's copy**, or choose another program |
| **Needs Node.js** | **Install Node.js** |
| **Its shared folder needs a repair** | **Repair shared folder** → [Connections](/guide/connections#repair) |
| **Turned off** | **Turn on** |

**Downloads** show how far they are, and the **Installation log** on the agent's **Version** tab has every line of an install or upgrade; it stays when it's over. If the connection breaks, Codeg tries again and goes on where it stopped; **Cancel install** stops the install of Claude Code, Codex, Pi or OpenCode. **Use Codeg's copy** switches to it once it's installed, so if the download fails or you cancel it, the agent keeps the program it had. Installing an agent that wasn't there also turns it on.

An agent that's **Ready** can still carry a note: *Update available*, *Update to … held back*, *Rolled back from … to …*, or *Sign-in expires …* in the last three days before a sign-in runs out. None of them stops you. Neither does *couldn't confirm the sign-in*: some agents can't say whether they're signed in, so Codeg lets you start and find out. And if a sign-in is refused in the middle of a session, the agent changes to **Needs sign-in** by itself.

After an upgrade, the status bar's **Alerts** list may say *Some agents need attention*, with their names: agents you were already using can't start any more. **View** opens the welcome page at the first of them, with the button it needs. The entry goes away once they are ready, or when you dismiss it.

### The checks behind it {#preflight-checks}

Behind that status is a **preflight check** that Codeg runs on each agent — a quick health report, so you know it'll actually run before you rely on it. It's on the agent's **Version** tab, under the switch that turns the agent on or off. There's a row for the program — *Version …*, or *Not installed*, where it is if it's a copy you installed yourself, and *Recommended: …* when that's another version — followed by whatever else the agent needs that isn't there. What passes isn't listed.

What it checks depends on how the agent is delivered:

- **Claude Code**, **Codex**, **Pi** and **OpenCode** — that Codeg finds a copy that runs and is new enough. **Diagnose** lists every copy it found, with why each one was used or skipped. → [Which copy Codeg uses](/guide/supported-agents#which-copy)
- **npx agents** — that **Node.js** and **npm** are installed and new enough (each agent sets a minimum Node version).
- **Cursor** and **Google Antigravity** — that the platform is supported and the binary is downloaded. With only a copy you installed yourself the check passes too — for Antigravity it reads *Using the system-installed agy*.
- **Kiro CLI** and **TRAE CLI** — one row: that the CLI is on your `PATH` or in `~/.local/bin`. The version row then reads *Official install; Upgrade runs its own updater.*, or *Not found on this machine* with an **Install guide** link.
- **MiniMax Code** — that `mcode` is on the backend's `PATH` or in its official installer directory. Missing installations link to the **Install guide**; updates stay with MiniMax's installer.
- **ZCode** — that your ZCode app is there and is **4.2.1** or later, along with a Node.js **22.16** or later to run it on.

Every failing check comes with a **fix button** right beside it — *Install Node.js*, for example — and the version row offers **Install**, **Upgrade**, or **Uninstall** as needed, plus **Custom install** for a version of your choosing where the agent supports one — Kiro CLI and TRAE CLI offer only **Upgrade**, or **Install guide** while they're missing. When the agent's newest release is ahead of the one Codeg recommends, an amber **Upgrade to unreviewed latest …** joins them. → [Supported Agents](/guide/supported-agents#unreviewed-latest) Changed something outside Codeg? **Re-detect**, on the **Version** tab and in the agent's **⋯** menu, re-runs the preflight, and **Re-detect all** above the list does it for every agent.

**Installed an agent's CLI yourself?** Codeg counts that. Where it has no managed install of its own, it probes your system for the command — an `npx` package via `npm list -g`, a binary on your `PATH`, or the plain `--version` convention — and reports the real version instead of *Not installed*. Since **0.35.0** an `npx` agent's command is also looked for in **`~/.local/bin`**, after your `PATH` and before npm's own folder, which is where official installers such as Hermes's put it and where a desktop app launched from the dock wouldn't otherwise look. Since a session already preferred whatever was on your `PATH`, this just means the version row agrees with what actually runs. Claude Code, Codex, Pi and OpenCode look in more places still. → [Which copy Codeg uses](/guide/supported-agents#which-copy)

::: tip The checks are about the plumbing, not the login
They confirm the runtime, version and install. Whether you're signed in is on the **Connections** tab. → [Authentication & Models](/guide/authentication)
:::

### When Codeg and your terminal disagree

Sometimes an agent runs fine in your terminal but Codeg insists it isn't installed. That's almost always a **PATH gap**: a desktop app launched from the dock doesn't inherit the shell setup that a terminal does, so a Node installed by `nvm`, `fnm`, or Homebrew can be invisible to it.

**Diagnose** — on the same tab as the checks — runs **Environment diagnostics** to find out. It probes how *the app* resolves things, not your shell: the Node and npm it sees, the npm global prefix, where it looked for the agent's executable, any version-manager directories, and — the useful part — a **comparison against your login shell**, listing the PATH entries your terminal has that the app doesn't. It finishes with a plain verdict, like *"The command resolves in your terminal but not in the app — a GUI PATH gap"*, and often a concrete fix such as fully restarting the app. Since **0.35.0** that verdict also comes when your terminal finds the command and nothing else does, rather than a flat *not installed*, and the Node.js check compares the **full** version an agent needs, so a Node 20.2 no longer passes for an agent that wants 20.3. **Copy all** puts the whole report on your clipboard for a bug report.

Preflight runs on its own every time you open the screen; Diagnose is the deeper probe you run yourself when preflight and reality disagree.

## Configure an agent

Most agents work the moment they're installed, but each one's page has plenty you can tune — and there are two ways to do it: **visual controls** for the everyday settings, or the agent's **raw config file** for anything the UI doesn't expose.

- **Visual settings.** The common options are ordinary form controls — what the agent runs on, its models, and its own switches — so you rarely need to hand-edit anything. Signing in and choosing models are covered in [Authentication & Models](/guide/authentication), and what's particular to each agent in [Per-Agent Setup](/guide/agent-setup).
- **The raw config file.** Under **Advanced**, the agent's **Environment Variables** (`KEY=value` pairs passed to it when it launches) and, where it has one, its own native config file (its *Native JSON Config*, say), for the settings the visual controls don't reach.

Every agent has the same tabs, in the same order; one that doesn't apply to an agent is left out:

| Tab | What's in it |
| ------- | ------------ |
| **Connections** | The accounts and API keys it runs on, which is used first, and what happens when one runs out → [Connections](/guide/connections) |
| **Defaults** | What a new session starts with, such as models, sandbox and approvals |
| **Instructions** | The agent's global instructions file → [below](#system-instructions) |
| **MCP & tools** | Whether the agent handles files and commands itself, and its other tool settings |
| **Trust** | The folders, hooks and servers you've trusted → [Workspace Trust](/guide/workspace-trust#revoke) |
| **Advanced** | Environment variables, raw config and rarely needed switches |

**Drag to reorder.** The order of the list doubles as a preference — the first enabled agent is the one Codeg reaches for when nothing else is specified (more on that below). The composer's agent list follows it. You can also drag the agents sideways in the agent row of the [automation](/guide/automations) and [to-do](/guide/tasks) editors; it's the same single order, so the list here changes with it.

**Saving.** Switches and choices apply as soon as you change them. Text, such as instructions or a config file, has a **Save** button beside it. If you leave with text you haven't saved, Codeg asks first.

Change a setting while a session is open and that session keeps running on its old configuration — Codeg won't interrupt you mid-task. Instead, a bar appears at the **top of the conversation** noting it's still on the previous config; click **Reconnect to apply** and the session reloads with the new settings while **keeping its full history**. No need to close and reopen anything.

### System instructions

Since **0.42.0**, the page of an agent that keeps a **global instructions file** shows it on its **Instructions** tab: the file's path with a copy button, and its contents in an editor. Write the preferences and working rules you want in every session — role, conventions, what to avoid — in Markdown, and click **Save**. The file is the agent's own, so its CLI and IDE sessions read the same instructions.

| Agent | File |
| --- | --- |
| Claude Code | `~/.claude/CLAUDE.md` |
| Codex | `~/.codex/AGENTS.override.md` if it has content, else `~/.codex/AGENTS.md` |
| Gemini CLI | `~/.gemini/GEMINI.md` |
| Google Antigravity | `~/.gemini/AGENTS.md` |
| OpenCode | `~/.config/opencode/AGENTS.md` |
| Cline | `~/.agents/AGENTS.md` |
| CodeBuddy | `~/.codebuddy/CODEBUDDY.md` (or `CODEBUDDY.mdc`, if that's the one that exists) |
| Kimi Code | `~/.kimi-code/AGENTS.md` |
| Pi | the first of `AGENTS.override.md`, `AGENTS.md`, `AGENTS.MD`, `CLAUDE.md` or `CLAUDE.MD` that exists in `~/.pi/agent` (a new one is `AGENTS.override.md`) |
| Grok | `~/.grok/AGENTS.md` |
| DeepSeek Harness | `~/.dsh/AGENTS.md` |
| Qoder | `~/.qoder/AGENTS.md` |
| Kiro CLI | `~/.kiro/steering/AGENTS.md` |
| TRAE CLI | `~/.trae/AGENTS.override.md` if it has content, else `~/.trae/AGENTS.md` |
| Command Code | `~/.commandcode/AGENTS.md` |
| ZCode | `~/.zcode/AGENTS.md` |
| GitHub Copilot | `~/.copilot/copilot-instructions.md` |

Hermes, Cursor, MiniMax Code, OpenClaw and custom agents don't have this tab. Where an agent lets an environment variable move its home — `CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `OPENCODE_CONFIG_DIR` and the like — the tab follows the variable as Codeg itself was started with it; setting it only in the agent's own **Environment Variables** doesn't change which file it shows. With a server or a remote workspace, the file is on the machine Codeg's backend runs on.

A few details about saving:

- **It saves to the file you were shown.** Clearing Codex's override file saves an empty override rather than switching to `AGENTS.md`.
- **A missing file is created only when you write something.** On macOS and Linux it's created readable by you alone; an existing file keeps its permissions, and a symlinked one stays a link.
- **A file Codeg can't read as text is never overwritten** — the save is refused instead.
- **Sessions you open or reopen afterwards** pick the change up; one that's running keeps what it started with.

::: tip When the agent turns a setting down
Some of what the composer offers is a *request*, not a command — the agent answers with the options it actually adopted. Pick a model or a mode an agent won't take and it used to look like the setting springing back for no reason. Now Codeg says what was adopted instead, naming it, and **keeps your preference for next time**: a refusal is often about *this* session rather than the choice itself, and a model switch an agent declines mid-conversation frequently succeeds in a fresh one.
:::

### Let the agent handle its own files and commands

Codeg normally serves an agent's file reads, file writes and terminal commands itself, over the protocol. That's convenient — but it means those operations run in **Codeg's** process, outside whatever sandbox the agent applies to *itself*. An agent configured to deny reads of `**/.env` can't enforce it against a read it delegated: its own audit log records the profile as applied, with no violation, because nothing it controls ever saw the access.

A switch under **MCP & tools** on each agent's page — **Let the agent handle files and commands** — hands all three back. Codeg then advertises neither channel and refuses both if called anyway, and the agent does its own I/O under its own rules. (Claude Code, Codex, Pi, OpenCode and ZCode always do their own; for them the switch only withholds Codeg's delegation and extension tools, which would run outside the agent's sandbox.)

It's **off by default**, and the reason is on the switch: *File and terminal operations use the agent's own permissions. codeg adds no sandbox and disables delegation. Enable only with an agent sandbox configured.* Most agents ship none, so for most of them this trades a working file channel for nothing.

::: warning It also withholds delegation
Turning it on drops the **delegation** tools for that agent, because `delegate_to_agent` is a third door into the same room — it has Codeg spawn a second agent under Codeg's policy and relay the output back, which is exactly the containment leak the switch exists to close. The [Multi-Agent Collaboration](/guide/multi-agent) panel **names the agents this applies to** rather than reading "enabled" while the tools quietly aren't there. Setting `CODEG_ACP_HOST_TOOLS=agent` in the agent's environment does the same thing. → [Configuration](/getting-started/configuration)
:::

## Start a session

Start a new conversation and click the composer's [**Agent settings** button](/guide/conversations#start-a-session-—-the-composer), next to Send: it carries the current agent's icon. Since **0.58.0** your enabled agents run down the left side of the panel it opens, in your Settings → Agents order; they used to be a row above the message box. Click one and Codeg connects to it, while the panel stays open and shows that agent's settings: the **model**, the **mode** and its other options. An amber dot marks an agent that isn't installed. When the one you picked can't start, a line above the message box says why — *Needs sign-in*, say — with the button that fixes it and **Set up**, which opens the welcome page at that agent. If the agent has more than one connection, the one in use is shown below the message box, on the right, and you can pick another there. → [Choose one in a conversation](/guide/connections#choose) The settings come from the **agent itself**, not Codeg, so what's on offer depends on which agent you're running. You aren't tied to your first choice: pick another agent in the same list later, and it takes the conversation over with your next message. → [Switch to another agent](/guide/conversations#switch-agent) The first time an agent works in a folder it may ask whether you trust it. → [Workspace Trust](/guide/workspace-trust)

**Which agent by default?** Codeg picks in this order:

1. The folder's **default agent**, if you've set one (folder menu → *Set default agent*). Which of the agent's connections it runs on follows [your rules](/guide/connections#rules); a folder can be [limited to some of them](/guide/connections#folders).
2. Otherwise, the **first agent** in your Settings → Agents order.

So a per-folder default always wins, and the list order is the fallback. → [The Workspace](/guide/workspace#folders-and-the-sidebar) covers setting a folder's default.

The first time you use an agent in a session, you'll see **Connecting…** while Codeg launches the CLI and completes its handshake. Since **0.35.2** you can still change your mind then: pick another agent and the one that was starting is stopped at once, and the last one you pick is the one that connects. If it can't connect — the agent's disabled, not installed, unsupported on your platform, or slow to respond — Codeg raises an **alert**: a toast that says what went wrong, with **Retry** and, when the fix lives there, **Open Agents settings**. The alert stays in the status bar's **Alerts** list afterwards, without the Retry. The connection heart below the composer turns red and says why too.

## Connection status

While you work, the **connection heart** below the composer shows the agent's state — connected, connecting, error, or disconnected — with *Responding…* told apart from a resting *Connected* in its popover. Click it for the details and a **Reconnect** that tries to resume the session. Where the agent can't load one, or the load fails, Codeg usually starts a new agent session on the same conversation instead: the transcript stays, but the agent no longer has the earlier context. A few known causes — the session open in another client, or on Codex saved permissions it no longer offers — get a banner instead, and the conversation is left as it was. → [When the connection looks wrong](/guide/conversations#when-the-connection-looks-wrong)

Sessions you're not looking at may disconnect after a few idle minutes to free up resources — not while a delegated sub-agent is still running, nor while background work is, up to an hour after its last activity by default (`CODEG_ACP_BACKGROUND_KEEPALIVE_MAX_SECS` changes that, [Configuration](/getting-started/configuration#advanced-tuning)), and not a Claude Code session where you've turned [Remote Control](/guide/conversations#continue-on-your-phone-—-remote-control) on with `/remote-control` (Remote Control that Claude Code starts by itself with the session doesn't hold it up). Since **0.42.1** the same holds when you close a conversation's tab, switch panes or refresh the web page: that work keeps going. **Reconnect** on the connection that runs the work stops it, and its popover warns you first; reconnecting a window that only attached as a viewer, such as a [canvas](/guide/canvas) card for a conversation open in a tab, just re-attaches and leaves the work running. The tab you're actively in stays connected, and Codeg **reconnects automatically** when you come back to a session. Since **0.58.0** opening the composer's **Agent settings** also reconnects a session that has dropped.

## Next steps

- [**Supported Agents**](/guide/supported-agents) — the full roster, and where each agent keeps its sessions.
- [**Per-Agent Setup**](/guide/agent-setup) — what's particular to each agent: its sign-in, its settings, its quirks.
- [**Connections**](/guide/connections) — several accounts or API keys for one agent, and what happens when one runs out.
- [**Custom Agents**](/guide/custom-agents) — register an ACP-compatible agent that isn't on that roster.
- [**Authentication & Models**](/guide/authentication) — sign in with a subscription, use an API key, and choose your model.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — let one agent delegate parts of a task to others.
