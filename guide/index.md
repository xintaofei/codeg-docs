---
title: Guide
description: How to use Codeg — the workspace, conversations and agents; collaboration, tools and skills; remote access and the mobile app; the command line, chat channels, automations and to-dos; and office, research and project workflows.
---

# Guide

You've [installed Codeg](/getting-started/installation) and run your first session. This guide is everything after that — how to get real work done, from the window you live in to the agents, the tools you give them, and the work they take on without you. *(New to the project? The [Introduction](/getting-started/) covers what Codeg is and the thinking behind it.)*

The pages are ordered **core-outward**: start with the Essentials, bring in agents and let them collaborate, then reach for whatever the job needs. Each page stands on its own, so feel free to jump straight to what you're after.

::: tip Not sure where to begin?
Read **[The Workspace](/guide/workspace)** and **[Conversations](/guide/conversations)** to learn the surface every session runs on, then **[Working with Agents](/guide/agents)** to put an agent to work in it. Curious about the headline feature? Jump to **[Multi-Agent Collaboration](/guide/multi-agent)**.
:::

## Essentials

The surface every Codeg session runs on — learn these first.

- [**The Workspace**](/guide/workspace) — the window itself: the sidebar of folders and conversations, tags, tabs, splits and tiles, the terminal and the status bar — and [several folders at once](/guide/workspace#work-across-several-folders) when one project isn't the whole picture.
- [**Conversations**](/guide/conversations) — the composer and the transcript: setting the agent's model, mode and options, following a reply, forking from it, editing and resending a message, asking about a passage on the side, talking to an agent mid-turn, and picking a Claude Code session up on your phone.
- [**The Side Panel**](/guide/side-panel) — the tabs along the right: the session's details, plan and message navigation, the files and diffs, your git changes, and the project's automations, to-dos, issues and pull requests.
- [**Git & Worktrees**](/guide/git) — review diffs, commit and push, branch and merge, and run work in parallel with built-in git worktrees.
- [**Infinite Canvas**](/guide/canvas) — boards that lay your work out in space, as many as you like: regions bound to folders, Collections you curate, pinned files and terminals, and cards that expand into working conversations.
- [**Conversation Aggregation**](/guide/aggregation) — pull your existing sessions from your agents' own histories into one searchable workspace, and pick any of them up where you left off.
- [**Token Usage**](/guide/token-usage) — what your agents actually spent, by day, folder, agent and model, what it would cost at API list prices, with a cache-hit reading and a card you can share.

## Agents

Codeg is agent-agnostic — one consistent interface over twenty coding CLIs, and any other that speaks ACP.

- [**Working with Agents**](/guide/agents) — enable an agent, run its preflight check, and start a session.
- [**Supported Agents**](/guide/supported-agents) — the full roster, how each one gets onto your machine, and where each keeps its sessions on disk.
- [**Per-Agent Setup**](/guide/agent-setup) — agent by agent, what's particular to each: its sign-in, the switches on its settings pane, and the quirks worth knowing.
- [**Authentication & Models**](/guide/authentication) — sign in with an agent's own plan, point it at a custom endpoint or a saved model provider, and choose your model.
- [**Accounts**](/guide/accounts) — several sign-ins or model providers for one agent: choose one for a conversation, move a conversation to another, and switch when one reaches its usage limit.
- [**Workspace Trust**](/guide/workspace-trust) — what Claude Code, Codex and Pi ask before they use what a project folder brings along, and how to take an answer back.
- [**Custom Agents**](/guide/custom-agents) — register any other ACP-compatible agent: pick one from the public registry or paste its distribution JSON.

## Collaboration

Agents that work as a team.

- [**Multi-Agent Collaboration**](/guide/multi-agent) — let the main agent delegate to sub-agents of other types within a single task, each running as its own session.
- [**Personal Assistants**](/guide/assistants) — A primary assistant and work assistants of your own, each with an agent to think and one to work: chat with them, @-mention them anywhere, and let them hand work out, follow it up, check it, and keep you briefed.

## Tools & Extensions

Give your agents more to work with.

- [**Built-in Browser**](/guide/browser) — web pages open as tabs beside your files: links from conversations and the terminal, dev servers, a locked-down view for local HTML — and a page you can hand to the conversation, mark up, or share with an agent.
- [**Computer Use**](/guide/computer-use) — share a desktop window, a whole app or the screen with your agents, read only or read and act, and stop it all with one click. A preview.
- [**Harness Engineering**](/guide/harness) — one page for what your agents are equipped with: browse the SRN Harness catalog, and install, update or remove MCP servers, skills and plugins for each agent.
- [**MCP Servers**](/guide/mcp) — every agent's Model Context Protocol servers in one list: add, edit and assign them without losing each config file's own format.
- [**Skills**](/guide/skills) — install reusable skill packs into a shared store and enable them for the agents you choose, at global or project scope.
- [**Extensions**](/guide/extensions) — add panels, commands, themes, hooks and tools for your agents to Codeg itself, from the official extension center, npm, GitHub, a folder or an index of your own. Experimental.

## Remote & Mobile

Your Codeg, from wherever you are.

- [**Remote Access**](/guide/remote-access) — reach your computer's Codeg from another device: SpaceRing's encrypted relay, a relay of your own, or directly over your network.
- [**Codeg on Your Phone**](/guide/mobile) — the iOS and Android app and the touch interface: add a computer, answer agents, get notifications.
- [**Host Your Own Relay**](/guide/relay-hosting) — run `codeg-relay` with Docker or as a single binary.

## Channels & Automation

Drive Codeg without sitting in front of it.

- [**Command Line**](/guide/command-line) — run agents from a terminal with `codeg-cli`, pipe context, collect JSON results, and use Codeg in CI.
- [**Chat Channels**](/guide/chat-channels) — connect Telegram, Lark (Feishu), and iLink (Weixin) to create tasks, approve permissions, and get live updates — all from your chat app.
- [**Automations**](/guide/automations) — save a fully-configured composer as a reusable automation and run it headlessly, on a cron schedule or on demand.
- [**To-dos**](/guide/tasks) — write down what needs doing and let agents work through the list, each in its own git worktree, waiting for your review before anything merges.
- [**Repository Panel**](/guide/repository) — hand a GitHub, GitLab, Gitea or CNB issue or pull request straight to an agent, or let the panel pick them up on a schedule or, except on CNB, a webhook, then send the result back as a pull request or a comment.

## Domain Workflows

Purpose-built modes for specific kinds of work.

- [**Office Documents**](/guide/office) — create, analyze, proofread, and edit `.docx`, `.xlsx`, and `.pptx` files through the bundled officecli, with live in-tab preview.
- [**Scientific Research**](/guide/research) — a curated set of research skills, from hypothesis and experimental design to analysis and write-up, that any agent can invoke.
- [**Project Boot**](/guide/project-boot) — scaffold a new project visually, configuring it on the left while a live preview updates on the right.

Running Codeg on a server instead of the desktop? Everything here works the same in the browser — see [Deployment](/getting-started/deployment) and [Configuration](/getting-started/configuration).
