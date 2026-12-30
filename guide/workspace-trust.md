---
title: Workspace Trust
description: What Claude Code, Codex and Pi ask before they run what a project folder brings along — hooks, MCP servers, extensions — where your answer is kept, and how to take it back.
---

# Workspace Trust

A project can bring settings for the agent that works in it: hooks that run commands, MCP servers to start, extensions, permission rules. That's handy in your own project and risky in one you've just cloned, because some of it runs as soon as the agent starts, before you've sent a message.

So **Claude Code**, **Codex** and **Pi** each ask before they use what a new folder brings. Since **0.61.0** you get the same question in Codeg as in their terminal, as a card in the conversation. Codeg makes no decision for you and keeps no list of its own: your answer is saved in the agent's own files, so a folder you trusted in the terminal is trusted in Codeg, and the other way round.

## What you're asked

The card lists what the folder would run or change, such as the commands of its hooks. Your first message waits while a card is open, and goes out once you've answered.

### Claude Code

**Trust this folder?** comes up once for each folder. The card lists the project's hooks, commands, environment variables, tools it approves in advance and extra directories.

- **Yes, I trust this folder** starts the session and is remembered. In a repository the answer covers all of it, including its worktrees.
- **No, exit** doesn't start the session, and nothing is saved. The line above the composer then has **Ask again**.

For your home folder, Claude Code asks every time and never remembers the answer. If its `~/.claude.json` already says the home folder is trusted (`hasTrustDialogAccepted: true`), that counts and nothing is asked, since **0.62.0** in Codeg too.

Two more questions can follow:

- **MCP servers in the project's `.mcp.json`**, one at a time: use this one, use this and all future ones in the project, or continue without it. A server you haven't answered for stays off.
- **Files from outside the folder** that the project's `CLAUDE.md` imports, with Claude Code 2.1.342 or newer.

A [temporary chat](/guide/conversations) in a folder Codeg made for it isn't asked about.

### Codex

**Trust this folder?** comes up when Codex has no decision for the folder yet.

- **Trust and continue** is remembered for the whole repository.
- **Open restricted** starts the session without the folder's Codex settings, hooks and rules. Nothing is saved, so you're asked again next time.

If a trusted folder has hooks you haven't reviewed, or hooks that changed since you did, a second card lists them: **Trust all and continue**, or **Continue without trusting (hooks won't run)**.

### Pi

Pi asks only when the folder has something to load — settings, extensions, skills or prompts in `.pi/`, or `.agents/skills` — and Pi's own `defaultProjectTrust` setting is `ask`, which it is unless you changed it.

- **Trust** and **Do not trust** are remembered for the folder and the folders inside it.
- **Trust parent folder** is remembered for the folder above.
- The two **(this session only)** answers aren't saved.

If you don't trust the folder, Pi still works there, without what the folder brings.

::: warning Trusting a folder lets its code run
Hooks, MCP servers and Pi extensions are programs that run with your permissions. Look at what the card lists before you trust a project you didn't write.
:::

## Where your answer is kept {#where-kept}

| Agent | File |
| ----- | ---- |
| **Claude Code** | `~/.claude.json` for folders and imported files; `.claude/settings.local.json` in the project for its MCP servers |
| **Codex** | `~/.codex/config.toml` |
| **Pi** | `~/.pi/agent/trust.json` |

An account you [added in Codeg](/guide/connections#add-a-connection) has a folder of its own and keeps its answers there, so each one asks once. Codex accounts that share history also share these answers.

## See and revoke saved trust {#revoke}

Open the agent in **Settings → Agents** and go to its **Trust** tab. It lists, for each account, the folders, hooks, MCP servers and external imports you've agreed to — in Codeg or in the terminal. **Revoke** makes the agent forget one of them, and it asks again the next time it needs an answer. Sessions that are already running aren't affected.

## When nobody is there to ask

[Automations](/guide/automations), [to-dos](/guide/tasks) and [personal assistants](/guide/assistants) work without you, along with any sub-agents they start. They never ask, and never save an answer. In a folder without a decision:

- **Claude Code** works, and the project's MCP servers you haven't agreed to stay off.
- **Codex** works without the folder's settings, hooks and rules.
- **Pi** works without what the folder brings, and the conversation says so.

If a run needs a project's hooks or servers, open a conversation in that folder once and answer the questions.

## Other agents

**Cursor** has a trust question of its own; answer it with **Trust folder** when its line above the composer asks. The other agents keep no trust records, so they have no **Trust** tab.

## Next steps

- [**Privacy & Security**](/reference/privacy#code-a-repository-can-run-on-your-machine) — what else a repository can run on your machine.
- [**Connections**](/guide/connections) — several sign-ins for one agent, each with its own answers.
- [**Per-Agent Setup**](/guide/agent-setup) — sandbox and approval settings, agent by agent.
