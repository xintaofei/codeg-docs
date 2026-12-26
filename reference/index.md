---
title: Reference
description: The reference desk — a screen-by-screen map of Codeg's Settings, how the app is built, how it handles your data, and how to build it from source.
---

# Reference

The [Guide](/guide/) is the *how* — how to run an agent, wire up a channel, build a document. This section is the *what*: a screen-by-screen tour of Codeg's **Settings**, how the app is **built**, how it treats your **data**, and how to build it **from source**. Reach for it when you're staring at a specific toggle and want to know exactly what it does.

Some of Codeg's settings screens are big enough to have their own how-to in the Guide — Agents, Model Providers, Chat Channels. The rest are configuration you set once and forget. The map below covers **all** of them, so you can always find where a screen is documented, then jump to it. MCP servers, skills, plugins and skill packs aren't in Settings: since **0.46.0** they live on the workspace's [Harness Engineering](/guide/harness) page.

Writing an extension? The [extensions reference](/reference/extensions/) covers its manifest, the process protocol and the host API.

## The Settings surface

Codeg gathers every preference into one **Settings** window (its sidebar is headed *Preferences*). Here's the whole surface, in the order the app lists it, and where each screen is documented:

| Settings screen | What it controls | Documented in |
| --------------- | ---------------- | ------------- |
| **Appearance** | Theme mode & color, custom style, window zoom, fonts, background, chat animations & width, desktop pet | [Appearance](/reference/settings/appearance) |
| **General** | Default terminal, command-output colour, rendering, the @ mention panel, what the close button does, desktop notifications, taskbar & Dock alerts, and sounds | [General](/reference/settings/general) |
| **Collaboration** | Delegation between agents — its general switches and per-agent defaults — and the in-conversation tools each agent is given | [Collaboration](/reference/settings/collaboration) |
| **Agents** | The agent CLIs — connect, configure, run preflight, and [register your own](/guide/custom-agents) | [Guide → Working with Agents](/guide/agents), [Per-Agent Setup](/guide/agent-setup) |
| **Model Providers** | Addresses and API keys that agents can share | [Guide → Authentication & Models](/guide/authentication#save-and-reuse-a-model-provider) |
| **Quick Messages** | Reusable message snippets for the composer | [Quick Messages](/reference/settings/quick-messages) |
| **Browser Use** | The built-in browser — where links open, site rules, what agents may see and do on a page | [Browser Use](/reference/settings/browser) |
| **Computer Use** | Letting agents see and operate the desktop windows you share — the driver, macOS permissions, the never-share list, how to stop | [Computer Use](/reference/settings/computer-use) |
| **Voice Input** | Dictating into the message boxes — on this machine or by a cloud provider, speech models, terms, polishing | [Voice Input](/reference/settings/voice) |
| **Shortcuts** | Keyboard shortcuts | [Shortcuts](/reference/settings/shortcuts) |
| **Version Control** | Git executable, GitHub, GitLab and other Git accounts | [Version Control](/reference/settings/version-control) |
| **Chat Channels** | IM bots for notifications and remote control | [Guide → Chat Channels](/guide/chat-channels) |
| **Remote access** | How other devices reach this Codeg: relays, direct access with its port and token, and the device list | [Remote access](/reference/settings/remote-access) |
| **Runtime Logs** | Diagnostic logs — level, live viewer, files | [Runtime Logs](/reference/settings/logs) |
| **System** | Updates, launch at login, command-line access, network proxy, language, configuration sync, backup & restore | [System](/reference/settings/system) |

Opening Settings lands you on **Appearance**. Every screen is there whether you run the desktop app or reach Codeg through a browser. In a remote-workspace window **Remote access** is left out, since it belongs to the other machine, and opened through a relay it only tells you to manage it on the computer. Two screens are narrower in a browser. **Browser Use** keeps only the rows that still decide something there: site rules (to block), what a server started in a terminal does, and the terminal's link menu. **Computer Use** acts on the server machine's own desktop, and only when that server was started with `CODEG_COMPUTER_USE=1`.

On a [phone](/guide/mobile) the same screens are in the **Settings** tab, apart from Shortcuts.

That's **fifteen** screens.

::: tip Three screens have a full how-to in the Guide
Agents, Model Providers, and Chat Channels are features you *use*, not just settings you tweak — so they're written up as task guides. The twelve remaining screens are covered here, in reference form. Two things that look like settings live elsewhere: MCP servers, skills, plugins and skill packs on [Harness Engineering](/guide/harness), and your [personal assistants](/guide/assistants) in the sidebar's **Assistants** section, with their own preferences.
:::

::: info The map moves when the app does
**0.60.0** added [Voice Input](/reference/settings/voice). **0.56.0** turned **Web Service** into [Remote access](/reference/settings/remote-access). **0.46.0** took **MCP**, **Skills** and **Skill Packs** out of Settings — they sat between Collaboration and Agents — and moved them, with the office tools, to the new [Harness Engineering](/guide/harness) page in the workspace sidebar, where they sit beside **Discover** and **Plugins**. Their old Settings addresses no longer lead anywhere. In **0.49.0** Collaboration's Multi-Agent Collaboration panel lost its **Assistants** tab, when those assistants became [personal assistants](/guide/assistants). Earlier, **0.33.0** added **Computer Use**, renamed **Browser** to **Browser Use** to sit beside it, and regrouped the list: **Collaboration** now follows **General**, and **Quick Messages** comes ahead of the two *Use* screens. Collaboration and the browser's screen are themselves recent, split out of General in **0.31.2**. The browser's page in these docs kept its address through the rename, so an older link still lands on it.
:::

## Architecture & Security

How Codeg is built, and how it handles what you give it.

- [**Architecture**](/reference/architecture) — one Rust core, five binaries: the `codeg` desktop app, the standalone `codeg-server`, the `codeg-cli` terminal client, the `codeg-mcp` companion that powers delegation and the in-conversation tools, and the `codeg-computer-helper` behind computer use. How the pieces fit, and how they drive external agent CLIs over ACP.
- [**Privacy & Security**](/reference/privacy) — what stays on your machine, when the network is actually touched, and how agent credentials and remote-access tokens are handled.

## Contributing

- [**Development**](/reference/development) — requirements, the build commands for each binary, and the dev loop for building Codeg from source.

---

Everything here describes the app you actually run — desktop or [server](/getting-started/deployment). For the project itself — the people behind Codeg, the community, and the license — see [About](/about).
