---
title: Supported Agents
description: The twenty-one coding agents Codeg drives — what each one is, how it gets onto your machine and what it needs there, which copy of Claude Code, Codex, Pi and OpenCode Codeg runs, and where each agent keeps its sessions on disk — plus how to register one that isn't on the list.
---

# Supported Agents

Codeg drives **twenty-one coding agents**, and once one is running they all feel the same — same composer, same diffs, same git and terminal — because Codeg shows them all in one workspace. **Claude Code**, **Codex**, **Pi**, **OpenCode** and **ZCode** run through their vendors' own programs; the other sixteen talk to Codeg over the **Agent Client Protocol (ACP)**. What differs is underneath: who builds the agent, what runtime it needs on your machine, and where it keeps its own history. This page is the map.

Enabling an agent, its preflight health check, and starting a session are covered in [Working with Agents](/guide/agents); signing in and choosing a model are in [Authentication & Models](/guide/authentication); and each agent's own settings and quirks are in [Per-Agent Setup](/guide/agent-setup). Here we stick to the roster itself — and, at the end, [how to add to it](#beyond-the-built-in-roster).

## The roster

Codeg can install seventeen of these for you. For **Claude Code**, **Codex**, **Pi** and **OpenCode** it uses the copy you already have, or installs one of its own. **Kiro CLI**, **ZCode**, **TRAE CLI** and **MiniMax Code** only use the copy you installed from the vendor. What you need on the machine running Codeg depends on the agent:

| Agent | What it is | Runs on |
| ----- | ---------- | ------- |
| **Claude Code** | Anthropic's Claude coding agent | Your own `claude`, or a copy Codeg installs |
| **Codex** | OpenAI's coding-assistant CLI | Your own `codex`, or a copy Codeg installs |
| **Gemini** | Google's official Gemini CLI | Node.js |
| **OpenClaw** | A personal AI assistant you self-host | Node.js **24.16+** |
| **OpenCode** | An open-source coding agent | Your own `opencode`, or a copy Codeg installs |
| **Cline** | An autonomous coding-agent CLI | Node.js |
| **Hermes** | Nous Research's self-improving agent | Node.js |
| **CodeBuddy** | Tencent Cloud's AI coding assistant | Node.js |
| **Kimi Code** | Moonshot AI's CLI coding assistant | Node.js **24.15.0+** |
| **Pi** | A self-extensible coding agent | Your own `pi`, or a copy Codeg installs |
| **Grok** | xAI's coding agent and CLI | Node.js |
| **Cursor** | Anysphere's Cursor coding agent | Bundled binary |
| **DeepSeek Harness** | DeepSeek's own coding harness | Node.js **22.19+** |
| **Qoder** | Alibaba's Qoder coding-agent CLI | Node.js **20.9+** |
| **Google Antigravity** | Google's agent-first coding tool | Bundled binary (Google's Antigravity CLI), or your own `agy` |
| **Kiro CLI** | Amazon's Kiro agent in the terminal | Your own `kiro-cli`, from Kiro's installer |
| **ZCode** | Z.ai's desktop coding agent | Your own ZCode app **4.2.1+**, signed in or with a Coding Plan key, and Node.js **22.16+** |
| **TRAE CLI** | ByteDance's TRAE CLI 2.0, for TRAE Enterprise's flagship plan | Your own `traecli`, from TRAE's installer |
| **Command Code** | Command Code's terminal coding agent | Node.js **22+** |
| **MiniMax Code** | MiniMax's native coding agent | Your own `mcode`, from MiniMax's installer |
| **GitHub Copilot** | GitHub's coding agent, the Copilot CLI | Node.js **20.6+** |

Four delivery routes sit behind that last column:

- **The vendor's own CLI, yours or Codeg's.** **Claude Code**, **Codex**, **Pi** and **OpenCode**. If you already use one of them in a terminal, Codeg runs that copy; if not, it downloads one from the vendor, and no Node.js is needed. → [Four agents run their own CLI](#own-cli)
- **Node.js (npm).** Eleven of the twenty-one ship as npm packages that Codeg runs with `npx`, so they need Node.js installed. Codeg pins a known-good version of each and upgrades it for you. Codeg records the minimum Node version for each package — from the package's own declaration, or a tested floor where it declares none — and preflight checks yours against it — several want **Node 22**, Command Code among them; DeepSeek Harness needs **22.19.0** since **0.45.0**, Kimi Code needs **24.15.0** since **0.54.0**, OpenClaw needs **24.16.0**, and Qoder needs **20.9.0** since **0.55.0**. A floor can sit inside a major version like that, so **Diagnose** compares the full version too.
- **Bundled binary.** **Cursor** and, since **0.50.2**, **Google Antigravity** are native binaries Codeg downloads for your exact platform — nothing else to install. Cursor's download is larger because it carries its own Node runtime and tools, so it doesn't need Node.js on your machine either. For Antigravity it's Google's own Antigravity CLI release, for macOS, Linux and Windows on x64 and ARM64, checked against SHA-256 digests built into Codeg; an `agy` you installed with Google's installer is still used, but only while Codeg has no copy of its own. → [Google Antigravity](/guide/agent-setup#google-antigravity)
- **Your own install.** **Kiro CLI**, **ZCode**, **TRAE CLI** and **MiniMax Code** are installed through their vendors. Codeg launches `kiro-cli`, the program inside the ZCode app, `traecli` or `mcode` without installing or pinning a second copy. Kiro and TRAE are found on `PATH` or in `~/.local/bin`, and **Upgrade** runs their own updater. ZCode updates itself. For MiniMax, Codeg also checks its installer's directory and leaves updates to the official installer. Antigravity took this route in **0.50.0** and **0.50.1** only, between Codeg downloading Google's standalone ACP server and, since 0.50.2, downloading the Antigravity CLI itself. → [MiniMax Code setup](/guide/agent-setup#minimax-code)

The newest are young: so far ZCode has been tested on Windows only, and TRAE CLI and Command Code on macOS only — Codeg doesn't refuse any of them elsewhere. What's particular to each agent, from Cline on macOS 27 to Antigravity's sign-in without a browser, is in [Per-Agent Setup](/guide/agent-setup).

::: info A pin can sit behind latest, and can be lifted again
"Codeg pins a known-good version" occasionally means *not the newest one*. **Kimi Code** spent three releases held back at 0.36.1: from 0.37 through 0.38 it rejected any ACP session carrying a stdio MCP server, which for Kimi always includes Codeg's own companion — taking [multi-agent delegation](/guide/multi-agent) **and** every MCP server you'd added down with it. 0.39.0 restored stdio handling, so the pin is **lifted** and Kimi Code now tracks a current release again.
:::

The order above is the **default Agent List order** in Settings → Agents. It's a preference, not a ranking — drag agents to reorder them, and the first enabled one becomes Codeg's fallback when nothing else has picked the agent for a conversation. → [Working with Agents](/guide/agents#start-a-session)

<a id="acp-adapters"></a>

## Four agents run their own CLI {#own-cli}

Codeg starts **Claude Code**, **Codex**, **Pi** and **OpenCode** the way your terminal does: it runs the vendor's own program — `claude`, `codex`, `pi` or `opencode` — and talks to it directly. There's no adapter package in between and nothing extra to install, so **a copy you already have is used as it is**, with the sign-in, settings and history it already has. The copies Codeg installs don't need Node.js either — except Pi's on Alpine and other musl-based Linux, which comes through npm and needs Node.js **22.19.0** or later.

| Agent | Program | Oldest version Codeg runs |
| ----- | ------- | ------------------------- |
| **Claude Code** | `claude` | 2.1.280 |
| **Codex** | `codex` | 0.166.0 |
| **Pi** | `pi` | 1.5.1 |
| **OpenCode** | `opencode` | 2.6.6 |

There's no upper limit: a copy newer than the version Codeg recommends is used too. The only versions Codeg skips are ones that are too old and ones known not to work with it, from a signed list Codeg refreshes every six hours.

### Which copy Codeg uses {#which-copy}

Codeg looks in this order and takes the first copy that runs, is new enough and isn't known to be broken:

1. **The program you chose** with **Choose an installed binary…** — see below. The variables `CODEG_CLAUDE_PATH`, `CODEG_CODEX_PATH`, `CODEG_PI_PATH` and `CODEG_OPENCODE_PATH`, set in the environment Codeg itself starts with, do the same (`CLAUDE_CODE_EXECUTABLE`, `CODEX_PATH` and `PI_ACP_PI_COMMAND` are read there too). A program named this way is the only one considered: if it's missing or too old, Codeg says so rather than quietly running another.
2. **Your `PATH`**, then the `PATH` your **login shell** sets up — so a desktop app started from the dock finds what your terminal finds.
3. **The vendor's install folders** — `~/.local/bin`, Claude Code's versions folder, Codex's standalone install and the Codex inside the ChatGPT or Codex desktop app, Pi's own folder, OpenCode's `~/.opencode/bin`, Homebrew and WinGet.
4. **Version and package managers** — nvm, fnm, volta, mise, asdf, pnpm, bun, yarn, Nix and npm's global folder.
5. **Codeg's own copy**, if you've installed one.

To see which kind is in use, open the agent in **Settings → Agents**: its **Version** tab says *Your own install*, and where that is, when it's your copy, and nothing when it's Codeg's. **Diagnose**, on the same tab, lists every copy found, with its version and why it was used or skipped.

To decide it yourself, use the buttons there:

- **Choose an installed binary…** points Codeg at one particular program. Codeg runs it once to check the version before accepting it.
- **Use Codeg's copy** switches from your own copy to one Codeg installs and looks after, downloading it if it isn't there yet. Your copy stays where it is, for your terminal.
- **Detect automatically** appears once you've made either choice. It undoes the choice, and Codeg goes by the order above again.

Your choice holds until you make another. It applies to every [connection](/guide/connections) of that agent.

### Update, replace or remove it {#update-cli}

**A copy you installed is never changed by Codeg.** When a newer release is out, the panel says *Update available: …*, and **Update mine** shows the command that updates it the way it was installed — `claude update`, Homebrew, WinGet, npm, `codex update`, `pi update`, `opencode upgrade` and so on — with a copy button and **Run in terminal**. Codeg checks the agent again once it's done. The same button appears when your copy is too old to use, next to **Use Codeg's copy**.

**Codeg's copy** is downloaded from the vendor — Claude Code from `downloads.claude.ai`, Codex from `releases.openai.com` (or its GitHub releases), Pi and OpenCode from their GitHub releases — and checked against the vendor's checksum. Claude Code is installed only if Anthropic's signature on the release is there and right. It's kept in Codeg's data folder, apart from anything your terminal uses.

- **Install** opens a window that says what will be downloaded, from where, into which folder and how big it is. You can close it; the install carries on and the agent's row shows the progress. If it fails you get **Retry**, **Copy log** and **Choose an installed binary…**.
- **Updates arrive by themselves.** About two minutes after it starts, and every six hours from then on, Codeg looks for a newer release of each of its copies that's in use, and installs it once it has been out for a day. Sessions that are running keep the version they started with; new ones use the new version.
- **Upgrade** installs the version Codeg recommends without waiting for that. **Custom install** takes a version number of your choosing, as long as it isn't too old or known not to work. If you go back to an older one, automatic updates don't return to the version you left; they continue with the release after it.
- **If a new version won't start** the first time, Codeg goes back to the one before it and says *Rolled back from … to …*. *Update to … held back* means a newer release exists that Codeg doesn't take: it's known not to work, Codeg isn't ready for it yet, or it already failed here.
- **Uninstall** removes only Codeg's copies. Older versions nothing uses are cleaned up after a week.

::: tip Coming from an earlier version of Codeg?
Codeg used to run Claude Code, Codex and Pi through separate npm packages, and OpenCode as a bundled binary; the OpenCode it downloaded then is taken over when it's 2.6.6 or newer. Your settings, conversations and program paths carry over. → [What happens on update](/getting-started/upgrading#native-agents)
:::

## Install the newest release instead of the recommended one {#unreviewed-latest}

The Kimi story above cuts both ways: a reviewed pin is what keeps a bad release out, and it's also what stands between you and a model that shipped this morning. Since **0.32.4** that trade is a button rather than a setting. When an agent's newest release is **ahead of the version Codeg recommends**, its **Version** tab in **Settings → Agents** shows an amber **Upgrade to unreviewed latest …**. It asks before installing anything, and the dialog says what you're taking on: the release hasn't been reviewed by Codeg, it can break the agent in Codeg — occasionally a release is known broken — and going back means a **Custom install** of the recommended version, which it names. Confirm, and Codeg installs exactly that release, with no fallback to the recommended one if it fails.

- **Where "latest" comes from.** For Codeg's copy of Claude Code, Codex, Pi or OpenCode, the vendor's own release feed. For an npx agent, the package's `latest` tag on npm. For a downloaded binary — Cursor, or a custom agent added from the registry — the ACP registry's current archive for your platform, as long as it still fits the download pattern Codeg knows. For Google Antigravity (since **0.50.2**), Google's own latest release of the Antigravity CLI on GitHub — never a draft or prerelease, and only once it carries an archive for your platform — so a new release is offered as soon as Google publishes it. Agents installed through `uvx` get no offer, and neither do custom agents you wrote out by hand, nor Kiro CLI, ZCode, TRAE CLI and MiniMax Code, whose own installers and updaters keep them current.
- **No checksum beyond the recommended version.** The SHA-256 digests Codeg carries for Antigravity's archives belong to the recommended version, so an unreviewed latest or a **Custom install** of Antigravity is installed without that check.
- **When it looks.** Once each time you open the agent's page. Nothing polls in the background, and while the lookup runs, or after it fails, nothing is offered.
- **After you take it**, the local version is ahead of the recommended one and the row reads *Already latest*, with no warning and no button back. **Install** and **Upgrade** always mean the recommended version, so returning to it is **Custom install** with that version number — as the dialog says.
- **It replaced a setting.** From **0.30.3** until **0.32.4** each npx agent had an **Adapter version** dropdown — *Pinned* or *Latest (unreviewed)* — read at install time. It's gone: an agent you'd set to *Latest* went back to installing and upgrading to the recommended version, and this button is how you reach for the newest one now.

The version on the same tab is the number to trust — it reports what a local probe found, with the version Codeg recommends beside it when that's another one. For Claude Code, Codex, Pi and OpenCode it's the version of the copy Codeg really runs, and when that's your own, its path. On an npx agent that probe is `npm list`, which can fail for reasons of its own, and a failed one falls back to the last version recorded rather than claiming nothing is installed; so a reading that survives a failed upgrade is worth re-checking.

## One agent runs through a bridge {#bridges}

The agents on ACP mostly speak it themselves: what Codeg runs is the vendor's own CLI, so a copy you installed by hand is generally picked up straight away. **Hermes** is a near-miss — since upstream stopped publishing to PyPI, the managed package is a thin pinned wrapper whose `hermes` command runs the real upstream binary it installed. Since **0.50.0** Antigravity runs as the CLI's own ACP server (`agy acp`). One agent needs a community bridge instead.

### DeepSeek Harness {#deepseek-harness}

**DeepSeek Harness** came in **0.26**. DeepSeek publishes an ACP transport of its own — `@deepseek-ai/dsh-acp` — but it's built for automation: no streaming, no tool presentation, and it refuses MCP servers outright, so a session run through it would arrive as a finished block of text with none of the workspace around it. Codeg drives the **community `deepseek-acp` bridge** instead, pinned to an exact version like every other managed install.

What you get in exchange for the extra hop is a full-fidelity session: streaming replies, tool cards, and MCP.

| What | Where it lands |
| ---- | -------------- |
| **What it runs on** | A [connection](/guide/connections) with an API key from DeepSeek, or a [model provider](/guide/authentication#save-and-reuse-a-model-provider) that serves Anthropic Messages. Since **0.45.0** the harness speaks DeepSeek's Anthropic-compatible Messages API |
| **Model and reasoning effort** | The **composer**, not settings — the adapter advertises them as ordinary session options, so they're per conversation. *Which* models the picker offers is set on its **Defaults** tab: its **Model list** and, since **0.47.0**, extra **Model providers** → [DeepSeek Harness setup](/guide/agent-setup#deepseek-harness-models) |
| **Skills** | The upstream skills chain, including `$DSH_HOME/skills` → [Skills](/guide/skills) |
| **MCP servers** | Delivered over the protocol itself → [MCP Servers](/guide/mcp) |

If you've already set it up in the terminal with `deepseek-acp --setup`, that key is used as it is: it's the connection shared with the terminal. → [Endpoint and key](/guide/agent-setup#deepseek-harness-endpoint-and-key)

## ZCode runs from its own app {#zcode}

**ZCode** comes with Z.ai's desktop app, and that app is what Codeg drives. You install it yourself, sign in there or give it a Coding Plan API key, and Codeg finds it: version **4.2.1** or later, together with a Node.js **22.16** or later on the machine. It updates itself. Conversations you had in the ZCode app or its terminal can be [imported](/guide/aggregation).

Codeg used to go through a community bridge, `zcode-acp-server`. It's no longer needed, and conversations started through it stay readable and go on. A [custom agent](/guide/custom-agents) that starts the bridge keeps working as it is. Where Codeg looks for the app, and how to point it at another one, is in [Per-Agent Setup](/guide/agent-setup#zcode).

## Where each agent keeps its sessions

Every agent stores its own conversation history in its own place and format, long before Codeg is in the picture. That's exactly what [Conversation Aggregation](/guide/aggregation) reads when it imports your past work: Codeg looks in each agent's native store for sessions you ran in the folder you're importing, and lists what it finds.

Here's where "each agent's native store" actually lives:

| Agent | Default location | Format | Relocate with |
| ----- | ---------------- | ------ | ------------- |
| **Claude Code** | `~/.claude/projects/` | JSONL | `CLAUDE_CONFIG_DIR` |
| **Codex** | `~/.codex/sessions/` | JSONL | `CODEX_HOME` |
| **Gemini** | `~/.gemini/` | JSON files | `GEMINI_CLI_HOME` |
| **OpenClaw** | `~/.openclaw/agents/` | JSONL | — |
| **OpenCode** | `~/.local/share/opencode/opencode.db` | SQLite | `XDG_DATA_HOME`, `OPENCODE_DB` |
| **Cline** | `~/.cline/data/` | JSON files | `CLINE_DIR` |
| **Hermes** | `~/.hermes/state.db` | SQLite | `HERMES_HOME` |
| **CodeBuddy** | `~/.codebuddy/projects/` | JSONL | `CODEBUDDY_CONFIG_DIR` |
| **Kimi Code** | `~/.kimi-code/sessions/` | JSONL | `KIMI_CODE_HOME` |
| **Pi** | `~/.pi/agent/sessions/` | JSONL | `PI_CODING_AGENT_SESSION_DIR` |
| **Grok** | `~/.grok/sessions/` | JSONL | `GROK_HOME` |
| **Cursor** | `~/.cursor/chats/` | SQLite (blob store) | `CURSOR_CONFIG_DIR` |
| **DeepSeek Harness** | `~/.dsh/sessions/` | Compressed JSONL | `DSH_HOME` |
| **Qoder** | `~/.qoder/projects/` | JSONL | `QODER_CONFIG_DIR` |
| **Google Antigravity** | `~/.gemini/antigravity-cli/conversations/` (before 0.50.0, `antigravity-acp/conversations/`) | SQLite (one file per session) | `GEMINI_HOME` |
| **Kiro CLI** | `~/.kiro/sessions/cli/` | JSONL event log plus a JSON metadata file per session | `KIRO_HOME` |
| **ZCode** | `~/.zcode/cli/db/db.sqlite` | SQLite | `ZCODE_DATA_BASE_DIR` |
| **GitHub Copilot** | `~/.copilot/session-state/` | JSONL (one folder per session) | `COPILOT_HOME` |

**OpenCode 2** also honors `OPENCODE_DB`: an absolute path selects that database, and a relative name is resolved under its data directory. `:memory:` has no on-disk history to import. Codeg follows the same setting when opening saved sessions.

Most agents write a **JSONL transcript** — a plain-text log, one event per line — while OpenCode, Hermes and ZCode keep everything in a single **SQLite** database, Cursor and Antigravity store each conversation as its own SQLite file, Gemini and Cline use their own JSON files, and Kiro pairs an event log with a metadata file it rewrites after every turn. Codeg reads each format natively; you never convert anything.

::: warning `GEMINI_HOME` and `GEMINI_CLI_HOME` are not the same variable
They sit a few rows apart in that table and mean different things. **`GEMINI_CLI_HOME`** (Gemini CLI) names the *parent* directory, and `.gemini` is joined onto it. **`GEMINI_HOME`** (Antigravity) names the `.gemini` directory **itself** — as **`KIRO_HOME`** names `.kiro` itself, taken verbatim with no `~` expansion. Setting the one you meant to set the other way relocates the store somewhere neither tool looks.
:::

DeepSeek is the one that's compressed: its session log — `session.v4.jsonl.zstd` on current versions, with earlier generations still read — isn't a single Zstandard archive but a **run of frames appended batch by batch**, which is what lets the harness keep writing to it. Codeg decodes the frames in sequence and keeps everything up to the last complete one, so a session **still being written** lists and opens rather than reading as corrupt.

::: tip Moved a store? Codeg follows the same variable.
Point an agent at a non-default location with one of the environment variables above and Codeg honors it too, so a relocated history still opens and imports. Since **0.35.2** that's true whether the variable is in Codeg's own environment or in the agent's **Environment Variables** under Settings → Agents — where it wins, and where an empty value unsets it, back to the agent's default. Before, a variable set only on the agent left its conversations opening empty. A `HOME` set there isn't followed. OpenClaw is the exception: its store isn't relocatable.
:::

Three built-ins have no row in that table: **TRAE CLI**, **Command Code** and **MiniMax Code**. Codeg records their conversation history itself; sessions from their own terminals cannot be imported. TRAE's native records are read separately to enrich usage for its Codeg conversations. → [Token Usage](/guide/token-usage)

For a [custom agent](/guide/custom-agents) and those three built-ins, Codeg writes an append-only JSONL transcript under `acp-transcripts/<registry-id>/` in its [data directory](/getting-started/configuration#where-codeg-stores-its-data). The built-in IDs are `codeg-trae-cli`, `codeg-command-code` and `codeg-minimax-code`; ZCode conversations from before Codeg ran the app itself are under `codeg-zcode-acp`. These records move with `CODEG_DATA_DIR`; `CODEG_HOME`, when set, takes precedence.

## How agents differ

The surface is identical, but a few things vary by agent — worth knowing so nothing catches you off guard:

- **Models and modes come from the agent, not Codeg.** The model, the mode (plan-first, accept-edits, and the like) and the other options on the composer's [settings button](/guide/conversations#start-a-session-—-the-composer) list whatever the connected agent reports. Two agents will offer different models and different modes — that's the agent talking, not a Codeg setting. → [Authentication & Models](/guide/authentication)
- **What they can run on differs too.** Some agents sign in with their own subscription, others take an API key of a model provider, and many take both. **Add connection** shows only what applies to that agent. → [What each agent takes](/guide/connections#what-each-agent-takes)
- **OpenClaw opts out of MCP over ACP.** It refuses Model Context Protocol servers handed to a session over ACP, so an MCP server you've added won't reach an OpenClaw session — Codeg forwards none to it. Pi reads the servers in its own `mcp.json` itself, and Codeg leaves that file to you. So [Harness Engineering](/guide/harness) → **MCP** lists OpenClaw's and Pi's servers read-only and changes neither file, leaving nineteen of the twenty-one agents you can assign servers to. Those receive your MCP servers normally, with two limits on the transport: ZCode takes **stdio** servers only, and OpenCode 2, Codex, DeepSeek Harness, Kiro CLI, TRAE CLI and Command Code take no **SSE** server. For Hermes, Codeg writes the servers to its `config.yaml`; they need Hermes **1.0.8**, the version Codeg pins since **0.57.0**, because on the versions before it every call to them failed in a session that also had Codeg's own companion attached. → [MCP Servers](/guide/mcp)
- **Two never get Codeg's own tools.** Delegation, live feedback, the question card, the browser and computer-use tools all reach an agent through Codeg's companion MCP server. **OpenClaw** refuses it, and **Cline** never connects MCP servers handed to it that way — so since **0.36.0** Codeg stops offering it to Cline, while the servers in Cline's own settings keep working. **Pi** gets the tools through a small extension Codeg loads when it starts Pi. → [Multi-Agent Collaboration](/guide/multi-agent#how-delegation-works)
- **Changing the connection works differently from agent to agent.** Some go on with the same session on another account or key; others start a new one that knows only the latest messages. → [What goes along](/guide/connections#what-goes-along)

## Beyond the built-in roster

The roster above is the set Codeg **adapts by hand** — each of those agents got its own settings, a parser for its session files wherever Codeg can read them, and whatever small accommodations its quirks demand. That work is what earns a slot in the table.

It isn't the boundary of what Codeg can drive, though. ACP is an open standard, so since **0.22** you can register any other agent that speaks it: pick one from the protocol's public registry, or paste its distribution JSON. Codeg installs it, runs the same preflight, records its history for it, and treats it like a built-in everywhere else — the picker, the status bar, search, and delegation. → [Custom Agents](/guide/custom-agents)

## Next steps

- [**Working with Agents**](/guide/agents) — enable one of these, run its preflight, and start a session.
- [**Custom Agents**](/guide/custom-agents) — add an ACP-compatible agent that isn't on this roster.
- [**Authentication & Models**](/guide/authentication) — sign in and pick a model for the agent you chose.
- [**Conversation Aggregation**](/guide/aggregation) — import the sessions from the stores listed above.
