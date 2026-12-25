---
title: Accounts
description: Use one agent with several accounts — a work and a personal login, say, or two model providers. Add an account, choose which one a conversation uses, move a conversation to another, and let Codeg switch when one reaches its usage limit.
---

# Accounts

Every agent starts with one account: the one you already use, in the agent's own folder. If you have a second subscription, a separate login for work, or another model provider you'd like to keep beside the first, add it as another account of the same agent. Each one signs in on its own, and you choose which account a conversation runs on.

Accounts live on the agent's page in **Settings → Agents**, in the **Accounts** section. On your phone they're in the same place, under the **Settings** tab. Changes here apply at once; there's nothing to save at the bottom of the page.

## Add an account

1. Open the agent in **Settings → Agents**, go to **Accounts** and click **Add account**.
2. Give it a **Name**, such as *Work*, and a color if you like. Codeg makes its **ID** from the name. The ID can't be changed later and is never reused, even after you delete the account.
3. Under **Sign-in and history**, choose what the account keeps to itself — see below.
4. Click **Save and sign in**, and [sign in](/guide/authentication#sign-in-from-codeg) with the other account. **Save** alone leaves the sign-in for later.

Two optional fields go further. **Folder** puts the account in a folder you name, with an absolute path on the computer running Codeg; a folder that already exists keeps what's in it, so you can add one you've set up yourself. **Environment variables** are added to the agent's own, one `KEY=VALUE` per line.

### What an account keeps to itself {#modes}

| Choice | Sign-in | Settings and history | Good for |
| ------ | ------- | -------------------- | -------- |
| **Separate folder** | Its own | Its own | Keeping two accounts entirely apart |
| **Shares history** | Its own | Shared with another account of the agent | Two subscriptions for the same work |
| **Preset** | The other account's | The other account's | The same login with different variables, such as another model provider |

Which choices you see depends on the agent:

| Agents | Choices |
| ------ | ------- |
| **Codex**, **Pi** | All three; **Shares history** is preselected |
| **Claude Code**, **Gemini**, **Cursor**, **Google Antigravity**, **Hermes**, **Kimi Code**, **Cline**, **Grok**, **DeepSeek Harness**, **Qoder**, **Kiro CLI** | **Separate folder** and **Preset** |
| **OpenCode**, **OpenClaw**, **CodeBuddy**, **ZCode**, **TRAE CLI**, **Command Code**, **MiniMax Code** and custom agents | **Preset** |

**What "shared" covers:**

- **Codex** accounts share conversations, `config.toml`, the `AGENTS` files, skills, plugins, prompts, rules, hooks and themes, along with folder trust and the sign-ins of MCP servers. The Codex sign-in, memories and logs stay with each account.
- **Pi** accounts share conversations only. Sign-in, settings and folder trust stay with each account.

Shared items are links to the other account's folder, so a change made through one account is there for the other. On Windows, **Shares history** isn't offered.

::: info What accounts don't separate
An account decides which sign-in and settings folder the agent uses. Files in your project apply to every account: `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/` and `.pi/`. Claude Code also reads `.claude` folders above the project, so for a project somewhere in your home folder, the skills in `~/.claude/skills` reach every account.
:::

### Repair a shared folder {#repair}

If a real file ends up where a link belongs — another program rewrote it, say — the account shows *Its shared folder needs a repair*, and it can't start until that's fixed. **Repair shared folder** puts the link back. Whatever was in the way is kept beside it, renamed with `.codeg-conflict` in the name.

## Change, turn off or delete an account

Select an account to change its name, color or variables, to sign in again, or to turn it off. An account that's turned off isn't offered for new conversations and isn't used as a backup.

**Delete account** removes one you've added. Its conversations stay: they move to the agent's default account, and any that can't move can still be opened. If Codeg made the account's folder, its sign-in is removed, and the folder goes to Codeg's trash if no conversation used it; a folder you chose yourself is left as it is. An account can't be deleted while one of its sessions is running, or while another account shares its history or is a preset of it.

The **default account** is the agent's own folder, so it can't be deleted or turned off here. Its settings are the rest of the agent's page.

## Choose an account for a conversation {#choose}

Once an agent has two accounts, a chip with the account's name appears beside the **Agent settings** button in the composer. Pick another before you send the first message; after that the conversation stays on its account until you [move it](#move).

A new conversation starts on:

1. the account you pick in the composer;
2. otherwise the folder's default, set with folder menu → **Set default agent**;
3. otherwise the agent's default account.

You can also pick an account wherever you pick an agent for later work: in a [to-do](/guide/tasks) and a folder's to-do settings, an [automation](/guide/automations), a [personal assistant](/guide/assistants), the **Ask** box, and the agents that write commit messages and pull request text. If the account you chose for a draft has been turned off or deleted, Codeg says so and waits for you to pick another.

## Move a conversation to another account {#move}

Choose **Move to account…** in the conversation's menu — it's there once the agent has two accounts, on your phone too. The dialog says what happens with each account before you decide:

- **The whole history goes along.** The accounts share their history, or the history is copied to the other one. This is what happens between accounts of Claude Code, of Codex and of Pi. The original is never changed.
- **A new session starts with a summary of this conversation.** This is what happens when the other account uses a different provider, already has a different copy of the history, or can't read it — and for most other agents, whose accounts have separate folders. The summary holds the recent messages and the results of finished work, so in a long conversation the agent may not know the early details. The move takes effect with your next message; until then you can move back without losing anything.

What you see in Codeg stays complete either way. Messages waiting in the queue go along.

**To keep a conversation where it is,** turn on **Stay on this account** in the same dialog. A usage limit then never switches it to another account. You can still move it yourself, which turns the switch off again.

**When it isn't possible:**

- While the agent is working or waiting for your answer. Stop it or answer first.
- While something runs in the background, unless you choose **Stop background work and move**. Requests that are still open are withdrawn.
- For a conversation that another one started. It stays with the conversation it belongs to.
- When the other account isn't ready — it needs a sign-in, for example.
- Between agents. A Claude Code conversation can move only to another Claude Code account.
- For ZCode, TRAE CLI, Command Code, MiniMax Code and custom agents. Codeg records their history itself, and it can't be handed to another account.

## Switch automatically at a usage limit {#auto-switch}

When an account runs out in the middle of a job, Codeg can carry on with another account of the same agent. It's **off by default**. Turn on **Switch accounts automatically on usage limits** in any agent's **Accounts** section; the switch applies to every agent.

Then decide who stands in:

- **Use as backup**, on each account, says whether conversations may continue on it. It's on unless you turn it off.
- **Backup order** is the order Codeg tries them in. Drag to change it. Accounts whose remaining allowance Codeg can see come first, then the rest in your order.

Codeg only switches to an account that is turned on and signed in, uses a different login, isn't at its own limit, and offers **the same model** with at least as much context. It never changes the model to make a switch possible.

The switch works for chats, delegated work, assistants, to-dos and automations. In the conversation you'll see a line such as:

> Claude Code reached its 5-hour limit (resets 3:00 PM). This conversation continues on Claude Code · Work with Opus 5.6.

**When it stops:**

- After three switches without a finished turn. Each account is tried once.
- When no account fits. The conversation says why: there's no backup, every account is at its limit (with the earliest reset), the other account needs signing in, or none offers the model.
- When you chose **Stay on this account** for the conversation.
- When it isn't certain that the agent received your last message. Codeg never sends a message twice; check the conversation, then send it again yourself.

Codeg doesn't switch back on its own when the first account resets. Move the conversation back if you'd like to. Claude Code can also wait for a reset by itself; with the switch on and a backup available, Codeg moves the conversation instead, and otherwise you see *Waiting for the reset* with the time.

An automation, a to-do or a delegated task that would start on an account already at its limit goes to a backup, or — when none fits — fails right away and says why, instead of waiting for hours.

### When the limit resets soon {#wait-for-the-reset}

If no other account can take over and the limit resets **within six hours**, the turn waits for it and goes on by itself. This needs no setting. The conversation shows which limit it was and when it resets, and it still counts as running: an automation, a to-do or a delegated task finishes later instead of failing.

- **Don't wait** ends the turn, as **Cancel** does. You can go on whenever you like.
- Codeg has to be running when the limit resets. If the computer was asleep, the turn goes on once it wakes up. If you quit Codeg, the wait is over.
- Codeg waits at most twice in a row. A weekly limit that is still days away ends the turn right away and says when it resets.
- The wait also ends when you move the conversation, or turn off, delete or sign out of the account.
- In a chat, if another account could take over, you're asked first → [Switch by hand](#switch-by-hand).

### Switch by hand {#switch-by-hand}

With automatic switching off, or when it couldn't help, a card appears under the message that hit the limit, as long as the agent has another account:

- **Switch to … and continue** goes on with the same task on the account Codeg suggests.
- **Other accounts…** lists the rest, with what each move would mean.
- **Stay on this account** closes the card and keeps the conversation here: a usage limit won't switch it from then on. To undo that, move the conversation by hand, or turn the switch off in **Move to account…**.

The card works while that message is the last thing in the conversation. If the new account turns out not to be able to read the history, Codeg says so and offers **Start a new session here**, with a summary.

## Good to know

- **Limits are shown for each login.** Two accounts with their own sign-in each have their own figures; a preset shares those of the account it uses. → [Subscription limits](/guide/token-usage#subscription-limits)
- **Everything stays on your computer.** An added account's folder is in Codeg's data folder unless you chose another, and holds its sign-in just as the agent's own folder does. → [Privacy & Security](/reference/privacy#where-secrets-are-kept)

## Next steps

- [**Authentication & Models**](/guide/authentication) — the ways each agent signs in.
- [**Workspace Trust**](/guide/workspace-trust) — what an agent asks before it works in a folder, and per account where that's kept.
- [**Working with Agents**](/guide/agents) — readiness, settings and starting a session.
