---
title: Upgrade Codeg
description: What's new in Codeg 0.62.1 and the releases since 0.43.0, compatibility notes, desktop and server updates, and how to back up and restore your data.
---

# Upgrade Codeg

The latest is **Codeg 0.62.1**. It lets you [choose the folder an added account signs in to](/guide/connections#login-folder) and [keep the whole conversation](/guide/connections#keep-all) when you switch accounts or providers. 0.62.0 opened [questions and sub-agents beside the conversation](/guide/side-panel#beside-the-conversation) and let you [change Codex's settings while it works](/guide/conversations#start-a-session-—-the-composer). 0.61.0 let a conversation [go on with another agent](/guide/conversations#switch-agent) and gave each agent a list of [connections](/guide/connections) to run on. Since 0.54.0, Codeg also gained [remote access through an encrypted relay](/guide/remote-access), a rebuilt [mobile app](/guide/mobile) and an islands layout for the workspace. For a first install, see [Download and install](/getting-started/installation).

::: warning Back up before you upgrade
A release that changes the database can't be undone by reinstalling an older one: the older version won't start on the changed data. The server's **Roll back** button has the same limit.

**If you may want to go back, quit Codeg and copy its complete data directory before the new version starts for the first time.** A `.codegbak` backup made after a database change can't be restored by a version from before it either.

Since 0.39.0, these releases changed the database: **0.62.1, 0.62.0, 0.61.0, 0.57.0, 0.56.0, 0.54.0, 0.52.0, 0.51.0, 0.50.1, 0.50.0, 0.49.0, 0.48.0, 0.46.0, 0.43.0, 0.42.1, 0.41.1, 0.40.0** and **0.39.0**. To go back across one of them, restore the copy you made before it.

Coming from **before 0.51.0**? That release also [clears the assistants' work records](#before-you-upgrade-to-0-51-0).
:::

## Before you upgrade to 0.51.0 {#before-you-upgrade-to-0-51-0}

::: warning 0.51.0 starts the assistants' work records afresh
0.51.0 redesigns how [personal assistants](/guide/assistants) hand out and track work. The old records never kept the messages each piece of work was based on, so they can't move into the new flow, and the first start of 0.51.0 clears them:

- **Cleared:** the conversation on each assistant's page and the assistants' own sessions, messages between assistants, handed-out work and its acceptance checks, open matters and **reminders**, plans, routine run history, morning briefs, **pull request watches**, the verdicts of [message checks](/guide/assistants#have-the-assistant-check-a-reply), every assistant card except the proposal cards you muted or dismissed, unread marks, the record of when you're active that teaches them your hours, and the assistants' history search. What the assistants learned from how you answer cards starts over.
- **Kept:** your assistants and their settings (preferences included), their working directories — persona, rules, memory, `USER.md` and process skills — your profile, your routines, and the proposal cards you muted or dismissed.
- **Board tasks stay**, with their conversations, but are no longer linked to an assistant: they're plain board tasks now, with no acceptance check or follow-up from an assistant. Pull request watches don't come back by themselves: one a board task delivered is watched again once that task changes, and one you'd asked an assistant to watch needs asking again.
- **Routines that run on an event are paused** — every event kind except a new issue or PR on a project's forge. Each shows *Paused on upgrade: the assistant's data was cleared. Resume it if it is still wanted.*; resume one from its row's **⋯** → **Resume** in the Activity tab's **Routines & reminders**, and it reacts only to events from then on. Scheduled routines keep running.

Nothing brings the cleared records back except a copy of the data directory made before 0.51.0 first started.
:::

## Agents run their own programs {#native-agents}

Codeg used to run Claude Code, Codex and Pi through separate npm packages (`claude-agent-acp`, `codex-acp` and `pi-acp`), and ZCode through a community bridge. Since **0.61.0** it runs the programs of their vendors, and OpenCode's as well. The same update gathers everything an agent can run on, its sign-ins, API keys and endpoints, in one list of [connections](/guide/connections). If you're coming from an older version, there's nothing to set up again:

- **Your conversations, sign-ins and settings stay.** Conversations open as before, and each agent keeps using its own folder.
- **What your agents ran on carries over.** Each becomes a connection: the subscription you're signed in to, a custom endpoint, a model provider, a key. The agent uses the same one as before, and its page says once what became of it. → [Where everything went](/guide/connections#coming-from-an-older-version)
- **Your own `claude`, `codex`, `pi` or `opencode` is used** when it's on this computer and recent enough: Claude Code 2.1.280, Codex 0.166.0, Pi 1.5.1 or OpenCode 2.6.6 and later. Otherwise the agent shows what it needs, with a button to install or update it. An OpenCode that Codeg had downloaded stays in use if it's recent enough. A copy that Codeg installs keeps itself up to date. → [Which copy Codeg uses](/guide/supported-agents#which-copy)
- **ZCode needs your ZCode app, version 4.2.1 or later.** The app updates itself. The bridge isn't used any more; conversations that went through it open as before and go on. → [ZCode](/guide/agent-setup#zcode)
- **Program paths you had set are kept.** `CLAUDE_CODE_EXECUTABLE`, `CODEX_PATH` and `PI_ACP_PI_COMMAND` in an agent's environment variables become the program chosen in its settings. If that program is no longer on this computer, Codeg looks for one by itself.
- **Saved choices are converted.** Codex's modes have new names — *Workspace access* is **Default**, *Auto review* is **Auto-review** — and what you had picked moves over, in conversations, to-dos, automations and assistants. The same goes for a backup or a synced configuration from an older version. → [Codex's modes](/guide/agent-setup#codex-modes)
- **You may be asked to trust a folder** the first time an agent opens it, if it has no answer for that folder yet. → [Workspace Trust](/guide/workspace-trust)
- **If an agent you were using can't start any more,** the workspace says *Some agents need attention*. **View** shows which one and has the button it needs. **Welcome and setup** opens the same page whenever you want it. → [When an agent needs attention](/guide/agents#needs-attention)
- **Agents you don't have and never used are turned off**, once, so your list is shorter. Turn on any of them again in **Settings → Agents**.

Adapter packages you installed globally yourself, the ZCode bridge included, aren't touched. Nothing in Codeg uses them any more, except a [custom agent](/guide/custom-agents) you set up to run one, so you can uninstall them.

0.61.0 changes the database, and 0.60.0 can't open it afterwards. If you may want to go back, [copy your data directory first](#before-you-update). Codeg also keeps copies of the settings it converted, in `before-sources/` in the data directory. They contain API keys. Once everything works, you can delete them.

If Codeg also runs on a server or on other computers, update it there too. Until then you won't find what's new here on them, such as [switching a conversation to another agent](/guide/conversations#switch-agent).

## What's new in 0.62.1 {#whats-new-in-0-62-1}

This release changes the database: 0.62.0 can't open it afterwards. [Copy your data directory first](#before-you-update) if you may want to go back.

- **Codex goes on with the same session** when you switch between accounts or providers that share a folder, instead of taking only the latest messages along. → [What goes along](/guide/connections#what-goes-along)
- **Keep the whole conversation** in Claude Code, Codex and Pi when the other account or provider has a folder of its own. → [Keep the whole conversation](/guide/connections#keep-all)
- **Choose the folder an added account signs in to**, and see it in the account's details. → [Where a login goes](/guide/connections#login-folder)
- **Sign-ins go on with their window closed**, and Antigravity signs in inside Codeg. Codeg can also tell for nearly every built-in agent whether you're signed in. → [Sign in from Codeg](/guide/authentication#sign-in-from-codeg)
- **Codex's automatic reviews are marked on their step** and no longer break a reply into pieces. → [Codex's modes](/guide/agent-setup#codex-modes)
- **Agents:** Antigravity 1.6.7, Cursor 2026.12.29, Qoder 1.2.9 and Command Code 1.100.4, which [may add ads to its replies](/guide/agent-setup#command-code).

[Full 0.62.1 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.62.1)

## What's new in 0.62.0 {#whats-new-in-0-62-0}

This release changes the database: 0.61.0 can't open it afterwards. [Copy your data directory first](#before-you-update) if you may want to go back.

- **Questions and sub-agents open beside the conversation**, in a panel you can resize, instead of on top of it. → [Read one beside the conversation](/guide/side-panel#beside-the-conversation)
- **Change Codex's settings while it works.** What you pick applies once the turn ends, before your next message goes out. → [Conversations](/guide/conversations#start-a-session-—-the-composer)
- **Turn off suggestions for your next message** for Codex and Claude Code, on the agent's **Defaults** tab. → [Let the agent suggest the next prompt](/guide/conversations#let-claude-code-suggest-the-next-prompt)
- **Full file diffs switch between inline and side by side**, too. → [Work with files](/guide/side-panel#work-with-files-—-editor-diffs-and-previews)
- **Custom agents:** choose which client capabilities Codeg tells one about, for instance when its questions are cancelled before you see them. → [What Codeg tells the agent it can do](/guide/custom-agents#client-capabilities)
- **Agents that aren't installed can be turned off**, and start off. After the update, the built-in agents you have neither installed nor used are turned off once; turn on any of them again in **Settings → Agents**. → [Enable an agent](/guide/agents#enable-an-agent)
- **On macOS, the system asks before an agent's tool controls another app.** → [When an agent's own tool controls an app](/guide/computer-use#apple-events)
- **Fixed:** signing in to an added account of Codex, Antigravity, Cursor or Pi, questions that showed no card, notifications in Chrome on Android, and crashes of the Linux desktop during background computer use.
- **Agents:** Kimi Code 2.12.0, whose questions come as one form and whose replies name the model, and Antigravity 1.6.6.

[Full 0.62.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.62.0)

## What's new in 0.61.0 {#whats-new-in-0-61-0}

This release changes the database: 0.60.0 can't open it afterwards. [Copy your data directory first](#before-you-update) if you may want to go back.

- **Switch to another agent in the middle of a conversation.** It takes over with your next message and knows what was said before. → [Switch to another agent](/guide/conversations#switch-agent)
- **Several accounts and providers for one agent.** Pick one for each conversation, and choose what happens when one reaches its limit. → [Connections](/guide/connections)
- **Find what was said.** Search every conversation with **⌘/Ctrl K**, or the open one with **⌘/Ctrl F**. → [Find what was said](/guide/conversations#find-what-was-said)
- **Continue after Codeg was closed or crashed.** A reply that was cut off offers **Continue**, and a message that didn't go out stays above the message box. → [Continue after Codeg was closed](/guide/conversations#cut-off-turn)
- **GitHub Copilot** is built in. → [GitHub Copilot](/guide/agent-setup#github-copilot)
- **Claude Code, Codex, Pi, OpenCode and ZCode run through their own programs.** → [What that means for you](#native-agents)
- **Upgrade agents together,** in **Settings → Agents** or from the status bar. → [Agents](/guide/agents)
- **Themes from extensions** can dress the whole interface, and the pages of other extensions with it (extension API 1.7). → [Themes from extensions](/reference/settings/appearance#themes-from-extensions)
- **Relays can use your network proxy or bypass it.** → [Relays and the network proxy](/reference/settings/remote-access#relay-proxy)
- **A failed reply is told as failed.** Webhooks get `error` for it and `codeg-cli` reports `turn_failed`, so check scripts that wait for a finished turn. → [Chat channels](/guide/chat-channels), [Command line](/guide/command-line)
- **Fixed:** accepting a side of a merge conflict no longer deletes the line next to it, files can be downloaded in Android browsers again, and conversations on iPhone and iPad no longer stop scrolling.
- **Agents:** DeepSeek ACP 0.15.0, Antigravity 1.6.5, CodeBuddy 2.192.0, Cursor 2026.12.23, Grok 1.0.122, Hermes Agent 1.1.2, Kimi Code 2.11.1 and Qoder 1.2.7.

::: tip Running your own relay?
Update it to **0.1.7** for the **Open in the Codeg app** button, and so that browser notifications say why a conversation stopped. → [Host Your Own Relay](/guide/relay-hosting)
:::

[Full 0.61.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.61.0)

## What's new in 0.60.0 {#whats-new-in-0-60-0}

- **Voice input.** Press the microphone in a message box and speak. Speech is recognized on your own computer, with a model you download once, or by a cloud provider. → [Voice Input](/reference/settings/voice)
- **Stopping and editing:** a message stopped right after sending can be edited at once, an edited one stopped too early comes back to the box, and a queued one waits while you edit it.
- **Your send and newline keys** also apply when you edit a sent message or write live feedback. → [Shortcuts](/reference/settings/shortcuts)
- **SpaceRing relay:** a Frankfurt region. → [Remote Access](/guide/remote-access#turn-on-the-spacering-relay)
- **Fixed:** opened pictures are no longer covered by the dark backdrop, and wide tables stay inside the message.
- **Agents:** a reply cut off at the model's output limit now says so. Codex ACP 2.18.0, Command Code 1.100.3, Antigravity 1.6.4, Hermes Agent 1.1.0 and Qoder 1.2.5.

::: tip Running your own relay?
Update it to **0.1.6** so that browsers connected through it can use the microphone. → [Host Your Own Relay](/guide/relay-hosting)
:::

[Full 0.60.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.60.0)

## What's new in 0.59.0 {#whats-new-in-0-59-0}

- **A dropped connection shows a small floating notice** on phones and in browsers instead of a full-screen message. You can keep reading and write your next message meanwhile. → [If it won't connect](/guide/mobile#if-it-won-t-connect)
- **Zoom in on a picture** in a conversation: pinch, scroll or double-tap, then drag. → [Conversations](/guide/conversations)
- **Extensions: keep pages open in the background**, chosen per extension. Off unless the extension asks for it, a page now closes as soon as you leave it (extension API 1.6). → [Manage extensions](/guide/extensions#manage-extensions)
- **Island spacing** has a **Medium** step, the new default, which looks like the old one. → [Appearance](/reference/settings/appearance#island-spacing)
- **macOS shows notification banners** while Codeg is the active app.
- **Agents:** a message to a working Kimi Code reaches the current turn. Kimi Code 2.11.0, Antigravity 1.6.3, CodeBuddy 2.191.6 and Qoder 1.2.4.

[Full 0.59.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.59.0)

## What's new in 0.58.0 {#whats-new-in-0-58-0}

- **Codeg Mobile 2.0** is available for iOS and Android. It connects directly or through a relay, and needs Codeg 0.57.0 or later on your computer. → [Codeg on Your Phone](/guide/mobile)
- **Pick the agent in the composer's agent settings** when you start a conversation, next to its model and options. → [Conversations](/guide/conversations)
- **Update checks run every two hours**, and whenever you open Settings → System. A new release opens a small notice in the status bar. → [Software Update](/reference/settings/system#software-update)
- **Delegated work is easier to follow**: checks on several tasks are grouped, and folded activity hides its steps completely.
- **Changes, Issues and Pull requests** say what to do when they're empty.
- **Agents:** Claude Code's adapter 0.119.0 shows narration as reply text. Token usage of Antigravity's subagents counts toward the turn that started them. Kimi Code 2.10.2.

[Full 0.58.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.58.0)

## What's new in 0.57.0 {#whats-new-in-0-57-0}

- **A touch interface at `/mobile`**, for the mobile app and for phone and tablet browsers, with push notifications in the app. → [Codeg on Your Phone](/guide/mobile)
- **Add a computer from your SpaceRing account**, without scanning a code. → [From your SpaceRing account](/guide/remote-access#from-your-spacering-account)
- **An islands layout** for the desktop workspace: its areas sit as separate panels over your background, with adjustable spacing. → [Appearance](/reference/settings/appearance)
- **The new-conversation page lost its mode cards** (Code Development, Office Work, Scientific Research), and Appearance the setting for them. The skills behind them are still in the composer's **+** menu.
- **Extensions** can open a popover from a status bar item (extension API 1.5). → [Extensions reference](/reference/extensions/)
- **Terminal:** characters split across reads stay intact, and Linux pastes the selection with a middle click.
- **Agents:** Antigravity 1.6.1, OpenCode 2.6.6, Cline 3.0.77, Hermes 1.0.8, CodeBuddy 2.191.3, Grok 1.0.116, Qoder 1.2.1, ZCode 0.118.3 and Command Code 1.100.1.

[Full 0.57.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.57.0)

## What's new in 0.56.0 {#whats-new-in-0-56-0}

- **Remote access through a relay.** Reach your Codeg from any network, end-to-end encrypted and without an open port, through SpaceRing's relay or [your own](/guide/relay-hosting). → [Remote Access](/guide/remote-access)
- **Settings → Web Service is now Remote access**, and the web service itself is called **Direct access**. Port, address and token carry over. The auto-start option is gone: direct access comes back on if it was on when you quit. Each browser now gets a token of its own, so you can remove one without changing the shared token. → [Remote access settings](/reference/settings/remote-access)
- **Custom agents follow Codeg's launch settings**, such as model and permissions, when they run a CLI that Codeg knows. → [Custom Agents](/guide/custom-agents)
- **TRAE CLI's Max Mode**, with a 1M context window, is a switch in the composer.
- **Fixed on macOS:** Chinese and other input methods no longer get stuck in English after a password dialog closes.

[Full 0.56.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.56.0)

## What's new in 0.55.0 {#whats-new-in-0-55-0}

- **A Files tab for chat conversations**, showing the chat's own working folder. → [The Side Panel](/guide/side-panel)
- **A Codeg server on Windows can update itself**, and roll back while it's running. → [Keep your server up to date](/getting-started/deployment#keep-your-server-up-to-date)
- **Edit message** and **Fork from here** are available as soon as a reply finishes.
- **Type `~` for your home folder** in the folder picker and the server file browser.
- **Up to five extension pages keep their state** when you switch between them.
- **Agents:** Codex's default model is GPT-6.3 Astra, and its quotas appear under [Subscription limits](/guide/token-usage#subscription-limits). Cursor offers **Trust folder** for a workspace it doesn't trust yet. Gemini Enterprise signs in to Antigravity with Google. Qoder needs Node.js 20.9.0 or later.

[Full 0.55.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.55.0)

## What's new in 0.54.0 {#whats-new-in-0-54-0}

- **Extensions are on by default.** Browse the official catalog in **Harness Engineering → Discover** or add an extension from npm, GitHub, a local folder, an archive URL or an index. Extensions can add themes, panels, commands and agent tools. Manage settings, permissions, logs and updates from each extension's detail page. Codeg backups include installed extensions, their settings and saved data. [Extensions guide](/guide/extensions)
- **Build your own extensions** with the bundled **Extension Authoring** skill, the `codeg-cli` templates and host API 1.4. The `frame` template starts with React and Codeg's UI kit. [Extensions reference](/reference/extensions/)
- **Antigravity CLI 1.5.28** can start a new session from a selected historical reply. [Fork from a reply](/guide/conversations#fork-from-a-reply)
- **Claude Code's adapter 0.117.0** sends updated five-hour, weekly and per-model usage for the signed-in subscription. [Subscription limits](/guide/token-usage#subscription-limits)
- **OpenCode 2.5.1** shows interrupted Code Mode calls, ties background image and video jobs to the calls that launched them, and improves context reporting for models with service tiers. [OpenCode](/guide/agent-setup#opencode)
- **Kimi Code 2.10.0** requires **Node.js 24.15.0 or later** on the machine running the agent. [Kimi Code](/guide/agent-setup#kimi-code)
- **MCP server details** fill the available width beside the list. [MCP Servers](/guide/mcp#where-mcp-servers-are-managed)

[Full 0.54.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.54.0)

## What's new in 0.53.0 {#whats-new-in-0-53-0}

- **Subscription limits** has its own page for plan usage, reset times and balances, with a summary in the status bar and the composer's context popover. [Subscription limits](/guide/token-usage#subscription-limits)
- **Live Feedback (Steering)** is on by default. An agent can send guidance to work it delegated while that work is running. Antigravity CLI, Devin and DeepSeek support mid-turn guidance. DeepSeek also supports editing and resending a message. [Talk to an agent mid-turn](/guide/conversations#talk-to-an-agent-mid-turn)
- **Antigravity resumes after brief upstream errors**, with up to three automatic attempts to continue a turn. [Google Antigravity](/guide/agent-setup#antigravity-in-a-session)

[Full 0.53.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.53.0)

## What's new in 0.52.0 {#whats-new-in-0-52-0}

- **Guide a board task while it runs.** **Guide** on a running task sends the agent more information or a correction — into its current turn on Claude Code and Codex, otherwise as its next turn in the same session — and the task keeps running. If the task moves on while you type, the box offers a follow-up, a retry or a requeue instead, and keeps your text. → [Guide it while it runs](/guide/tasks#guide-it-while-it-runs)
- **Assistants pass your corrections on to work that's running**, and words you add after handing work out reach it at once. → [Corrections while it runs](/guide/assistants#corrections-while-it-runs)
- **An agent can write a pull request's title and description** in the delivery dialog, from the task, its issues and their comments, its rounds, commits and diff, and your repository's template. It has its own settings; generating when the dialog opens is off by default. → [Let an agent write the title and description](/guide/tasks#let-an-agent-write-the-title-and-description)
- **Open pull request beside Merge** on a board card waiting for review, and a delivery dialog that walks you through a remote that can't take a pull request. → [Deliver as a pull request](/guide/tasks#deliver-as-a-pull-request)
- **Ask about this session…** in Session Details asks about the whole conversation in the side drawer. → [Ask and check conversations](/guide/side-panel#ask-and-check-conversations)
- **Redesigned cards on an assistant's page**: a coloured state line, a row of buttons and one **More** menu, which a right-click opens too; **Ignore** on every card that waits on you; replies that keep text and cards in the order they happened; one card per board task, with its follow-ups, checks and reports as lines under it. Some buttons were renamed: **Hand to the assistant**, **Chase it up**, **Mark done**, **Remind me later**, **Stop the work**. → [Keeping you up to date](/guide/assistants#keeping-you-up-to-date)
- **Kimi Code** shows its retries as a retry banner, streams the turns it starts on its own, and gets a message it turned away while busy sent again. → [Kimi Code](/guide/agent-setup#kimi-code)
- **Smoother and lighter:** replies fade in word by word, hidden conversations stop updating until you come back, Codeg skips the assistants' background work until the primary assistant is set up, and the installer is smaller.

Also fixed: a new conversation going back to the default agent after you'd picked another and switched away; on Windows, git calls failing with *os error 6*, which stopped assistant settings saving and tasks merging; copying or downloading a table holding a local image; and the commit message and pull request text settings opening on a folder's own settings for a folder that follows the global defaults. Also improved: editing a message in a compacted Claude Code conversation, and the skills listed for an OpenCode session in OpenCode's global config folder. Bundled agents: claude-agent-acp 0.115.0, Antigravity 1.5.25, OpenCode 2.4.5, CodeBuddy 2.189.0, Kimi Code 2.9.0, Grok 1.0.104, Qoder 1.1.106, ZCode bridge 0.105.0 and Command Code 1.95.0. See the [full 0.52.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.52.0).

### Coming from 0.51.0 {#whats-new-in-0-51-1}

**0.51.1** brought:

- **Files and web links in assistant messages open in a drawer** beside the conversation, and a linked file's right-click menu is the Output tab's. → [Talk to one](/guide/assistants#talk-to-one)
- **An assistant you write to mid-turn carries on** with the work it was handling after answering you, instead of dropping it.
- **Qoder** always runs the Qoder CLI on macOS and Linux, where opening Codeg or its settings could open the Qoder IDE. → [Qoder](/guide/agent-setup#qoder)
- **ZCode installed for all users** on Windows, under Program Files, is found. → [ZCode](/guide/agent-setup#zcode)

See the [full 0.51.1 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.51.1).

### Coming from 0.50.2 {#whats-new-in-0-51-0}

**0.51.0** brought:

- **Personal assistants are out of Beta.** → [Personal Assistants](/guide/assistants)
- **Work carries your own words.** When an assistant hands work out — a board task, a chat, a work session, or a message to another assistant — it passes the messages of yours the work rests on unchanged, attachments included, with its own understanding as **Notes**; the acceptance check judges the result against your words, and the work gets the assistant's persona and lessons. → [Work it hands out](/guide/assistants#work-it-hands-out)
- **One card per piece of work**, under the reply that handed it out, updated in place: its status, your request, the work report and **View the work session**. Its **Ignore** also clears the work from **Needs you** and the sidebar, and folds the card's buttons away behind a line you click to show them again. Work is named by its board task number or title.
- **Right-click a document in the Output tab** to open it in Codeg, in its default app, Finder / Explorer or VS Code, copy its path or the file, or download it. → [Personal Assistants](/guide/assistants)
- **Routine suggestions count different days** you asked on, not requests. → [Assistant Preferences](/guide/assistant-preferences)
- **Permission cards for MCP tools list each parameter on its own line**, and Codeg's own read-only collaboration tools no longer ask. → [Conversations](/guide/conversations)
- **Turns Codex starts on its own stream live** — `/goal` continuations, say — and stopping one answers the question it was waiting on. → [Codex](/guide/agent-setup#codex-when-it-stops-a-turn)
- **Claude Code explains a refused reopen** — an invalid `settings.json`, or a `CLAUDE_CODE_EXECUTABLE` too old for its adapter — instead of quietly starting a new session. → [Conversations](/guide/conversations)
- **Antigravity** folds several edits to one file into one card, shows `/compact` as a compaction and keeps the titles it gives sessions. → [Google Antigravity](/guide/agent-setup#antigravity-in-a-session)

Also fixed: Codeg on Windows sometimes slowing the whole computer down and then quitting when an agent session ended; blank windows after a WebView2 crash on Windows, which now reload; the *Session expired* dialog blocking the web login page; tool output squeezed beside a wide image; image cards showing base64 after a reload; and Cursor using another API key from your environment. Bundled agents: codex-acp 2.13.0, claude-agent-acp 0.114.0, Antigravity 1.5.22, OpenCode 2.4.3, Hermes 0.23.6, CodeBuddy 2.188.1, Grok 1.0.98, Cursor 2026.12.02, Qoder 1.1.104, ZCode bridge 0.101.0 and Command Code 1.94.0. See the [full 0.51.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.51.0).

### Coming from 0.50.1 {#whats-new-in-0-50-2}

**0.50.2** brought:

- **Codeg installs the Antigravity CLI for you**, from Google's official releases for macOS, Linux and Windows, with **Upgrade**, **Custom install** and new Google releases offered as they come out; an `agy` you installed still works. → [Install the CLI](/guide/agent-setup#antigravity-install-the-cli)
- **Antigravity's plans and sub-agents get their own cards**, and its file reads and edits show the file and diff. → [Google Antigravity](/guide/agent-setup#antigravity-in-a-session)
- **Drag the agents above the composer** to reorder them; the order is the one in Settings → Agents. → [Working with Agents](/guide/agents#start-a-session)
- **An open-tabs switcher on a phone**, in the title bar, and conversations you open there stay open. → [Tabs and multitasking](/guide/workspace#tabs-and-multitasking)
- **Delete the primary assistant** once no work assistant is left, and set up a new one. → [Manage them](/guide/assistants#manage-them)
- **Interrupted delegations resume** where they stopped instead of being handed out again. → [Multi-Agent Collaboration](/guide/multi-agent#a-sub-task-that-was-cut-off-can-be-picked-up)

Also: a macOS crash when the menu bar icon or Dock badge updated, and self-hosted CNB losing its port and path in pushes and links. See the [full 0.50.2 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.50.2).

### Coming from 0.50.0 {#whats-new-in-0-50-1}

**0.50.1** brought:

- **Model providers by API format.** A provider now holds one key and a base URL for each format it serves — **Anthropic Messages**, **OpenAI Chat Completions**, **OpenAI Responses**, **Gemini** — and any agent that speaks one can use it: Claude Code, Codex, Gemini, Google Antigravity and DeepSeek Harness. The dialog has 15 vendor templates, and model settings live on each agent. Existing providers and bindings are converted on upgrade. → [Save and reuse a Model Provider](/guide/authentication#save-and-reuse-a-model-provider)
- **Antigravity on your own model provider**, through its OpenAI Chat or Gemini endpoint instead of a Google sign-in, with the reasoning levels you declare for each model. → [Use a model provider](/guide/agent-setup#antigravity-model-provider)
- **Requeue continues the canceled session** by default, or starts over in a new one; retries, follow-ups and requeues no longer cut off a turn still running in the task's conversation, use the task's latest edits, and start a new conversation if the old one was deleted. → [To-dos](/guide/tasks)
- **Assistant conversations** load earlier messages as you scroll up, **Waiting for your approval** cards can be ignored, long lists on cards and in the morning brief show their first three, and the Activity panel's groups have icons. → [Personal Assistants](/guide/assistants)

See the [full 0.50.1 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.50.1).

### Coming from 0.49 {#whats-new-in-0-50-0}

**0.50.0** brought:

- **Antigravity runs on the Antigravity CLI** (`agy acp`) — one you installed, until 0.50.2 let Codeg install it — with a browser-free Google sign-in by pasting a code, **Turbo** to skip permission prompts, and switches for its terminal sandbox and telemetry. Your earlier Antigravity conversations still open. → [Google Antigravity](/guide/agent-setup#google-antigravity)
- **Open a file reference in its default app** (desktop), from its right-click menu. Programs and scripts are refused, so a link can't run code with one click. → [Conversations](/guide/conversations)
- **The assistants ask before acting on a forge.** By default they now ask you first before they merge, close, comment on or fix a pull request they're watching; settings you'd saved stay as they were. → [What the assistants do on their own](/guide/assistants)
- **An Activity panel grouped by who acts next** — **Needs you**, **In progress**, **Watching**, **Routines & reminders**, **Done today** — with retries, merges, permissions, questions and plans handled on the row, rows you can **ignore**, and pull request watches that report their health. → [Keeping you up to date](/guide/assistants#keeping-you-up-to-date)
- **Interrupting a turn leaves its delegated sub-agents running**, and the lead picks up their results later. → [Multi-Agent Collaboration](/guide/multi-agent)
- **Token stats count what they missed**: sub-agents, workflow agents, compactions and summaries across agents, without billing a fork again for the history it copied. History is recounted on the next sync. → [Token Usage](/guide/token-usage)

Also: the assistant's composer keeps its draft, one scan's suggestions come as one card, the Workspace tab shows just work cards, conversation cards are see-through over a workspace background (the **Assistant accent colour** setting is gone), Markdown images open at full size, wide tables scroll inside their card, and OpenCode 2.4.2, Cline 3.0.76, Kimi Code 2.8.1, Qoder 1.1.100, ZCode 0.96.4 and Command Code 1.93.5. See the [full 0.50.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.50.0).

### Coming from 0.48 or earlier {#whats-new-in-0-49-0}

**0.49.0** brought:

- **Personal assistants (Beta).** A primary assistant and work assistants of your own, in an **Assistants** section at the top of the sidebar. Each has an agent to think and one to work, a face and a persona; chat with one, @-mention it anywhere (unless it's hidden or its work agent is turned off), and let it hand work out, follow it up, check it and keep you briefed. Once the primary is set up, assistants act on their own by default — since 0.50.0 merges and other forge actions wait for your approval — so read what they do before you start. → [Personal Assistants](/guide/assistants)
- **Your old assistants became work assistants.** The delegation presets that lived under **Settings → Collaboration** before 0.49.0 were converted, and the Assistants tab there is gone. → [Upgrading from 0.48 or earlier](/guide/assistants#upgrading-from-0-48-or-earlier)
- **Edit and resend a message** in Claude Code and Codex: the conversation picks up again from that point. → [Edit and resend](/guide/conversations#edit-and-resend)
- **Ask about a passage on the side.** Select text and choose **Ask** to write a question about it; sending it opens a drawer beside the conversation, filed under it in the sidebar. → [Ask about a passage](/guide/conversations#ask-conversations)
- **See which sessions wait on you.** A violet hand marks a conversation waiting for your permission, answer or plan approval, its sub-agents included. → [The sidebar](/guide/workspace#folders-and-the-sidebar)
- **A flatter Session Details**, with a properties tile, message rows that open without jumping, and lists of the Ask and check conversations. → [Session details](/guide/side-panel#session-details)
- **Agent settings panes** are a stack of option cards with a Save that stays in view, and Codex can hide its under-development warning. → [Per-Agent Setup](/guide/agent-setup)

See the [full 0.49.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.49.0).

### Coming from 0.43.0 {#coming-from-0-43-0}

- **Harness Engineering** (0.46.0) replaces the **MCP**, **Skills** and **Skill Packs** screens of Settings with a page in the workspace: every agent's MCP servers in one list, your skills and the curated packs, and **Discover**, the SRN Harness catalog to install from. Since 0.48.0 it installs **plugins** such as superpowers into Claude Code, Codex and OpenCode. Settings is down to fourteen screens on the desktop (thirteen in a browser, which has no Web Service), and the old addresses don't redirect. → [Harness Engineering](/guide/harness)
- **The SRN account** (0.46.0) sits at the bottom-left of the status bar, and its menu now holds the quick actions. Signing in is optional. → [Your SRN account](/guide/workspace#your-srn-account-and-the-menu-beside-it)
- **Each conversation keeps its own model, reasoning effort and mode** (0.48.0), and to-dos keep the agent and settings they were created with, rerunning in the same conversation. → [Start a session](/guide/conversations#start-a-session-—-the-composer)
- **To-dos wait for background work** (0.45.0): a run stays open, with **Stop waiting** and up to an hour by default, while Claude Code, Grok or native Antigravity still has commands or sub-agents going, or any agent has a permission request or Codeg delegation outstanding. → [When the agent leaves work running](/guide/tasks#when-the-agent-leaves-work-running)
- **Deliver uncommitted changes with the pull request** (0.44.0), from a file list and an editable commit message. → [To-dos](/guide/tasks)
- **Configuration sync carries Appearance** (0.45.0) and no longer replaces a snapshot it doesn't recognise, such as a newer one from another machine. → [Configuration sync](/reference/settings/system#configuration-sync)
- **Recent is grouped by time** (0.48.1), to-dos can be filtered by when they were last updated (0.46.0), and Token Usage opens on the last 24 hours, with hourly charts (0.46.0). → [The Workspace](/guide/workspace), [Token Usage](/guide/token-usage)
- **A lightbulb next to Send** fills in the agent's suggested reply (0.46.0), for touch screens. → [Let the agent suggest the next prompt](/guide/conversations#let-claude-code-suggest-the-next-prompt)

Also: Claude Code's one-hour prompt-cache switches, DeepSeek Harness on its Anthropic-compatible endpoint with pi-ai provider routes, Codex's GPT-6.2 models, Antigravity's background commands, and less memory held after you close conversations, across several releases. See the release notes for [0.44.0](https://github.com/spacering-net/codeg/releases/tag/v0.44.0) through [0.48.1](https://github.com/spacering-net/codeg/releases/tag/v0.48.1).

### Compatibility checks {#compatibility-checks}

- **Antigravity runs the Antigravity CLI** since 0.50.0. In 0.50.0 and 0.50.1 you had to install `agy` with Google's installer; since **0.50.2** **Install** in Settings → Agents downloads it, **Upgrade** downloads Codeg's recommended version rather than running `agy update`, and **Custom install** works. An `agy` you installed is used only while Codeg has no copy of its own. Codeg no longer writes Antigravity's `settings.json` — sign-in is the CLI's, cached once and reused. → [Google Antigravity](/guide/agent-setup#google-antigravity)
- **Configuration sync writes format 2** since 0.50.1. 0.50.0 and earlier refuse those snapshots, so update every machine that shares one; older snapshots still import. → [Configuration sync](/reference/settings/system#configuration-sync)
- **The assistants ask before forge actions** since 0.50.0 — merging, closing issues, commenting, and fixing a watched PR's failed checks or conflicts — unless you'd saved those settings. To let green pull requests merge on their own again, set **Merging pull requests** to **Merge when its checks pass**. → [Assistant Preferences](/guide/assistant-preferences#dispatch-automation)
- **Stop no longer stops delegated sub-agents** since 0.50.0: interrupting the lead leaves them running. The lead cancels one with `cancel_delegation`. → [Multi-Agent Collaboration](/guide/multi-agent)
- **Claude Code starts new sessions in Auto** since 0.42.1, unless you've picked another mode or set `permissions.defaultMode`. Behind an API gateway that can't answer Auto's checks, the commands Auto would review are refused without a permission card; switch to **Manual**. Command-line reviews that shouldn't edit files need `--mode default`. → [Claude Code](/guide/agent-setup#claude-code)
- **OpenCode requires 2.0 or later**; Codeg recommends **2.4.3**. OpenCode 2 cannot use **SSE** MCP servers — switch a server to streamable HTTP or leave OpenCode out of its assignments. Its `/goal`, `/init` and `/review` commands still show no progress. → [OpenCode](/guide/agent-setup#opencode)
- **Hermes 0.23** can't connect the MCP servers in its own `config.yaml` while Codeg's are attached, and on some systems disconnecting one Hermes conversation can interrupt the others. → [Hermes](/guide/agent-setup#hermes)
- **ZCode 3.18 and later** store encrypted credentials, which only bridge 0.84.2 or later (Codeg 0.43.0 and later) can read; on an older bridge, turns that rely on those migrated credentials fail. → [ZCode](/guide/agent-setup#zcode)
- **DeepSeek Harness speaks the Anthropic Messages API** since 0.45.0, so a custom `DEEPSEEK_BASE_URL` gateway that serves only OpenAI-style chat completions stops working. Point it at an endpoint that serves DeepSeek's Anthropic-compatible API, or use the official one; if `DEEPSEEK_BASE_URL` is set in the environment Codeg starts with, unset it there (a variable set to an empty value doesn't fall back). → [Endpoint and key](/guide/agent-setup#deepseek-harness-endpoint-and-key)
- **Qoder's sub-agents run in the foreground** since 0.49.0, so they report back within the turn that started them; `/subtask` and background forks are off unless you set `QODER_ENABLE_AGENT_SESSIONS=1` in Qoder's Environment Variables. → [Qoder](/guide/agent-setup#qoder)

### Coming from 0.42 or earlier {#whats-new-in-0-43-0}

**0.43.0** brought:

- **Move conversations between folders.** Right-click a conversation and choose **Move to**, or move several from **Manage conversations**. History, tags and open tabs come along; a conversation that belongs to a to-do, or that an agent is busy with, stays put. → [Move a conversation](/guide/workspace#move-a-conversation-to-another-folder)
- **See what's still running.** The row above the composer counts background tasks, sub-agents and delegations, including work that outlives the reply; click it to open, follow or stop them. It replaces the strip above the transcript. → [Background work](/guide/conversations#activity-timeline)
- **A redesigned Session Details.** The running message comes first in Message navigation, with a live clock, and each message's sub-agents and changed files are grouped with their own diffs. *Extension ID* is now **Session Index**. → [Session details](/guide/side-panel#session-details)
- **Start and stop the desktop app's Web Service from the status bar**, and choose **This computer only** to keep it off your network, behind a reverse proxy or Tailscale Serve. → [Direct access](/reference/settings/remote-access#direct-access)
- **CI status on pull requests.** Rows show whether checks passed, with counts on GitHub and Gitea, and a GitHub pull request from a fork can have its held workflows approved in the panel. → [CI at a glance](/guide/repository#ci-at-a-glance)
- **The agent drafts the reply to the issue.** With commenting on, the comment posted back can include a reply the agent drafted, which you review and edit when you accept the task, plus an optional Codeg footer. → [The comment that goes back](/guide/repository#the-comment-that-goes-back)
- **Agents attach files to the to-dos they create**, such as screenshots and logs. → [Let an agent write one](/guide/automations#let-an-agent-write-one)

Codex's sub-agent steps open as timeline rows with a link to the child conversation, Codex MCP screenshots preview in chat, and question cards show full question text and option descriptions. File search keeps open projects' results current with less memory, and long sessions retain less memory overall. See the [full 0.43.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.43.0).

### Coming from 0.41 or earlier {#coming-from-0-41-1}

- **CNB joins the forges** (0.42.0): issues, merge requests, auto-processing on a schedule, and delivery as a merge request, through a new **CNB accounts** card. → [Repository Panel](/guide/repository)
- **Handle several issues as one task** (0.42.1), delivered as one pull request that closes the issues you choose. → [Several issues](/guide/repository#handle-several-issues-as-one-task)
- **Edit an agent's global instructions** in its settings pane (0.42.0) — `CLAUDE.md`, `AGENTS.md` and their equivalents, for sixteen agents. → [System instructions](/guide/agents#system-instructions)
- **Respond to a waiting task** (0.42.0): a task waiting for a permission, an answer or a plan approval leads with **Respond**, and carries on once you've answered. → [When a task needs you](/guide/tasks#when-a-task-needs-you)
- **Codex takes mid-turn messages and suggests the next prompt** (0.41.3), as Claude Code does. → [Talk to an agent mid-turn](/guide/conversations#talk-to-an-agent-mid-turn)
- **Quieter notifications** (0.42.0): **Top-level sessions only** keeps delegated sub-sessions' completions and errors out of chat channels and webhooks, and webhook payloads name the conversation and agent. → [Chat Channels](/guide/chat-channels#approve-and-follow-along)
- **Background work survives closing a tab** (0.42.1): closing or switching panes, or refreshing the web page, no longer stops background commands, Remote Control or running sub-agents.

Also: Claude Code's thinking-summary switch and Fable 5.2, inline `$…$` math, pasting copied files by path on the desktop, ZCode's Coding Plan API keys and `/rename`, OpenCode's percentage compaction reserve, workspace backgrounds up to 64 MB, and PowerShell terminals that load your profile. See the release notes for [0.41.2](https://github.com/spacering-net/codeg/releases/tag/v0.41.2) through [0.42.3](https://github.com/spacering-net/codeg/releases/tag/v0.42.3).

### Coming from 0.40 or earlier {#whats-new-in-0-41-1}

The [0.41.1 release](https://github.com/spacering-net/codeg/releases/tag/v0.41.1) added [Tabs follow folder](/guide/workspace#tabs-follow-folder), [HTML previews in replies](/guide/conversations#html-previews-in-replies), [MiniMax Code](/guide/agent-setup#minimax-code), [models fetched from your provider](/guide/authentication#fetch-models-from-your-provider), delivery of [any reviewed task as a pull request](/guide/tasks#deliver-as-a-pull-request), and ZCode skills in Settings. It also moved OpenCode to 2.0, and a **macOS standalone server** updating from an older build needs Full Disk Access and other privacy permissions granted again once.

### Coming from 0.39 or earlier {#whats-new-in-0-40-0}

- **Follow the agent's work on one timeline.** Thoughts, commands, file lookups, edits, plans and sub-agent tasks appear as steps. The **Activity** header shows the step count, elapsed time and failures; click it to fold the intermediate work, or click an unresolved failure to jump to its step. → [Activity timeline](/guide/conversations#activity-timeline)
- **Review commands and edits in place.** Command details show the complete command or script and its output, with separate copy buttons. File edits offer inline and side-by-side comparison, synchronized horizontal scrolling, and a file header that opens the file in the workspace.
- **Keep permission decisions with the conversation.** Tool rows retain **approved once**, **always allowed** or **declined** after you reopen the session. These records describe earlier decisions; the agent's permission settings still govern later calls.
- **Keep track of sub-agents.** Task rows show the assignment, completed steps, current work and latest result. Running tasks remain visible when the parent reply is folded. → [Watch the team work](/guide/multi-agent#watch-the-team-work)

Long conversations and streaming replies also scroll more smoothly. Expanded thoughts keep their line breaks and lists, command exit codes are read more reliably, and Codex shows context compaction while it is running. See the [full 0.40.0 release notes](https://github.com/spacering-net/codeg/releases/tag/v0.40.0).

### Coming from 0.38 or earlier {#coming-from-0-38-or-earlier}

The [0.39.0 release](https://github.com/spacering-net/codeg/releases/tag/v0.39.0) also added [agent-written commit messages](/guide/git#generate-a-commit-message), saved commands that [run on your own computer from a remote folder](/guide/workspace#run-a-saved-command), and optional [proxy sign-in](/getting-started/configuration#sign-in-through-an-identity-aware-proxy) for `codeg-server`. The sidebar's **Recent** section now sorts by last activity, ten conversations at a time.

## Before you update {#before-you-update}

1. **Finish active work.** Let agent turns, CLI runs, automations and to-do tasks reach a stopping point. Restarting Codeg ends its running agents and terminals.
2. **Find the data directory of the instance you are updating.** Use `CODEG_DATA_DIR` if you set it; otherwise use the defaults below. On Docker, back up the host directory or named volume mounted at `/data`, and if nothing is mounted at `/root`, [copy the agents' files out of the container](/getting-started/deployment#keep-the-agents-files) before you recreate it. For a remote workspace, back up the server's data on that server.
3. **Stop Codeg before copying its data.** Quit the desktop app fully, or stop the server/container and its supervisor or service manager. Copy the **whole data directory** to a separate location, retaining `codeg.db` and all the files beside it. Keep the copy outside the live directory and container. Copying only an open SQLite database can miss recent writes.
4. **Keep project files and agent history separately.** The data directory does not contain your repositories or every agent CLI's own transcript store. If you need those too, back them up separately. You can also export a [`.codegbak` archive](/reference/settings/system#backup) before stopping Codeg, with **Include conversation content** enabled when needed; for a version downgrade, retain the stopped data-directory copy as well.

| Platform | Desktop app | Standalone server |
| --- | --- | --- |
| macOS | `~/Library/Application Support/app.codeg` | `~/Library/Application Support/codeg` |
| Linux | `~/.local/share/app.codeg` | `~/.local/share/codeg` |
| Windows | `%APPDATA%\app.codeg` | `%APPDATA%\codeg` |

These are the default platform paths; custom OS data locations and `CODEG_DATA_DIR` take precedence. `~/.codeg/preferences.json` is a desktop preferences file, **not** the main database. A backup can contain credentials, so store it privately. → [Data locations](/getting-started/configuration#where-codeg-stores-its-data)

## Update your installation {#update-your-installation}

| Installation | How to update |
| --- | --- |
| Desktop app | Open **Settings → System → Software Update**, download the update, then choose **Restart to update**. You can also install the matching package from [Downloads](/getting-started/installation). |
| Standalone server | With your backup ready, start your existing server and use **Settings → Software Update**, or replace the installation with the matching [server archive](/getting-started/deployment#prebuilt-binaries). Keep the same data directory and environment settings. |
| Standalone server on Windows, 0.54.0 or earlier | Stop the server, replace the binaries and bundled web files from the Windows server archive, then start it with the same data directory and environment settings. From **0.55.0** it updates itself like the others. |
| Docker | Stop the old container, back up its persistent data, pull or build the new image, and recreate the container with the same mounts and environment. An in-place update alone is lost when a container is recreated. → [Docker](/getting-started/deployment#docker) |

Since **0.39.0**, Windows also waits for **Restart to update** after downloading. An update **from 0.38.0** still closes the app and installs immediately after the download, because the installed version controls that step.

After the restart, check the version in Settings and reopen a conversation to confirm its history is present. Reload an already-open browser tab if Codeg reports that the client and server versions differ.

## If you need to go back {#if-you-need-to-go-back}

1. Stop the new version and its supervisor or service manager.
2. Preserve its current data directory separately, so work done since the upgrade is not overwritten.
3. Restore the **complete pre-upgrade copy** to the instance's configured data location.
4. Install or select the matching older program or Docker image, then start it against that restored copy.

Work recorded only after the upgrade will not appear in the older snapshot. Without a pre-upgrade copy, keep the new version on the migrated data; switching the binary back to an earlier version will not make that database compatible. Do not edit SQLite migration records to force an older version to start.

## Next steps {#next-steps}

- [**Conversations**](/guide/conversations) — use the activity timeline, inspect edits and answer permission prompts.
- [**Deployment**](/getting-started/deployment#keep-your-server-up-to-date) — server updates, supervision and container persistence.
- [**Data & sync**](/reference/settings/system#backup-restore) — export backups and restore data.
