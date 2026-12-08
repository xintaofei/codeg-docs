---
title: Skills
description: Give your agents reusable know-how — enable curated skill packs (Experts, Science, Office) and the UI Render skill, write or import your own SKILL.md, or install skills from SRN Harness, then turn each on per agent and invoke it in any conversation with a slash command.
---

# Skills

A **skill** is a reusable instruction file — a Markdown `SKILL.md` with a name, a description, and a procedure — that an agent can pull into a task on demand. Where an [MCP server](/guide/mcp) gives an agent new *tools and data*, a skill gives it *know-how*: how to run a disciplined code review, how to design an experiment, how to build a `.docx` from scratch. You invoke one in a conversation by asking for it, or by picking it from the `/` menu where the agent lists skills there.

Skills are the agent's own feature — each supported agent reads them from its own skills directory. Codeg is the management layer on top. It keeps skills in one **central store**, `~/.codeg/skills`, and links them into the agents you choose, from two sections of the [Harness Engineering](/guide/harness) page in the workspace sidebar:

- **Skill Packs** — the curated bundles Codeg ships (**Experts**, **Science**, **Office**), plus **UI**, with the one skill that lets an agent [answer in cards, tables and charts](#cards-tables-and-charts-in-replies).
- **Skills** — the skills that are yours: ones you [write or import](#custom-skills), and ones you [install from SRN Harness](#skills-from-srn-harness). Its **By agent** view shows everything one agent sees, and [writes into that agent's own folder](#write-your-own-skill).

Either way the result is the same: the agent can use the skill in its next session, and it shows up in the `/` menu wherever the agent lists skills there ([below](#invoke-a-skill-in-a-conversation)). Until **0.46.0** these were the **Settings → Skill Packs** and **Settings → Skills** screens; Settings has neither now.

## Enable a curated skill pack {#enable-a-curated-skill-pack}

Open [Harness Engineering](/guide/harness) → **Skill Packs**. It has four tabs, **Experts**, **Science**, **Office** and **UI**, over the same central store and one enabling model. The *Custom* tab is gone: your own skills are in the **Skills** section now. ([Below](#custom-skills))

| Pack | What's in it | Depth |
| ---- | ------------ | ----- |
| **Experts** | A software-engineering workflow library (drawn from the open-source *superpowers* collection) — grouped by **discovery**, **planning**, **execution**, **quality**, **debugging**, **review**, and **meta**. | Ready out of the box |
| **Science** | A research toolkit — **ideation**, **design**, **analysis**, **visualization**, **evaluation**, and **literature**. → [Scientific Research](/guide/research) |
| **Office** | Document skills that create and edit `.docx`, `.xlsx`, and `.pptx`, powered by the **OfficeCLI** tool Codeg installs for you. → [Office Documents](/guide/office) |
| **UI** | One skill, **UI Render**, that teaches an agent to answer with interactive cards, tables and charts in Codeg's chat. → [below](#cards-tables-and-charts-in-replies). With [Extensions](/guide/extensions) on, also **Extension Authoring**, which teaches an agent to [write extensions](/reference/extensions/#let-an-agent-write-it) | Ready out of the box |

**Experts ships Superpowers v7.0.2** since **0.44.0**. Alongside planning, execution and review workflows, **Diagnosing Superpowers** investigates repeated work, plan drift and unusual costs using transcript evidence. Enable it like any other skill. Exporting a diagnostic bundle or filing an issue requires your request and approval.

**Superpowers is also a plugin.** Install the *superpowers* [plugin](/guide/harness#plugins) from SRN Harness for an agent and it takes over that agent's Experts skills: their cells read *Provided by {plugin}* and can't be switched while the plugin is there, and uninstalling it gives them back. Until Codeg has read which plugins this host has, the Experts switches wait.

**Pack skills are read only.** Codeg keeps them up to date, so the detail has no edit button; to change one, **Copy as custom skill…** and change the copy. Each tab but UI has its own search, and **Open central folder** in the toolbar reveals `~/.codeg/skills` in your file manager on the desktop.

### The skill-and-agent matrix {#the-skill-and-agent-matrix}

Each pack tab, and the Skills section's own list, is a grid: skills down the side — grouped by category on the pack tabs — and agents across the top. Every cell is a **switch** — on links that skill into that agent, off takes the link away.

The columns are the agents installed here, plus any agent that already holds one of Codeg's skills; **Show all agents (N not installed)** adds the rest. Every built-in except **MiniMax Code** can have a column; MiniMax skills stay managed through its own CLI. **ZCode** links into `~/.zcode/skills` and, like Kiro CLI, TRAE CLI and Command Code, accepts `<id>/SKILL.md` folders only. When the pane is too narrow for a column per agent, the grid turns into a list; the batch menus below belong to the grid, so in the list open a skill to switch its agents.

Everything is batchable:

- A skill's row menu (*{name}: every agent*) has **Turn on for every agent** and **Turn off for every agent**.
- An agent's column menu (*{agent}: every skill*) has **Turn on every skill** and **Turn off every skill**.
- The corner menu, **Everything shown**, turns on or off every cell the grid shows.
- Tick several skills (or **Select every skill shown**) and a bar appears: pick **Every agent shown** or some of them, then **Turn on** or **Turn off**.

Click a skill to open its detail — beside the grid in a wide window, as a second screen in a narrow one. It has **All on** and **All off**, a switch per agent with where each link points, broken links Codeg made, **Backups**, and the full `SKILL.md`.

### How enabling actually works {#how-enabling-actually-works}

The central store is the single source of truth. When you enable a skill for an agent, Codeg drops a **symlink** (a *junction* on Windows) from that agent's skills directory into the central copy, so nothing is duplicated. Codeg keeps a record of the links it made, `~/.codeg/skills/.links.json`, but what's on disk decides: a link that's there is on.

**A change that reaches other agents asks first.** Some agents read a shared folder — `~/.agents/skills`, or a custom agent's declared one — so a link there is seen by every agent that reads it. A switch that would change what *another* agent sees opens a dialog before anything is written: *This also changes what other agents see*, with **Also turns it on for:** or **Also turns it off for:** and the folders it touches. A plain switch is written at once. Turning several off at once is always shown first; turning several on, only when it reaches other agents or hits something in the way. If what it would do changes between the dialog and your confirm, nothing is written and the dialog shows the new plan.

**Only for {agent}…** in a skill's detail is the way out of a shared folder: it moves Codeg's link into that agent's own folder, so the agent keeps the skill and the others lose it.

A cell isn't always a plain on/off. Hover for its state:

- **On, through the shared folder** — the agent sees it in a folder other agents read too.
- **On, as a copy** — on Windows, where no junction could be made, Codeg copied the files and recorded what it copied. An amber ring means **an old copy**: the skill has changed since, and **Update the copy** in the detail refreshes it. A copy **changed on the agent's side** isn't overwritten — **Keep it**, or **Back it up and replace…**
- **A folder of the same name is in the way**, or **a link of the same name to somewhere else** — Codeg won't overwrite either; the cell shows **Name taken**. Move or rename the other one, then enable.
- **A broken link** — Codeg's own has **Repair** and **Remove the link** in the detail; links to skills that no longer exist are listed together in the Skills section, to remove.
- **Provided by {plugin}** — a plugin installed for that agent supplies a skill of this name.
- **Cannot be turned on** — the skill isn't ready (an Office skill not synced yet), or the agent has no folder Codeg can link into.

A switch that fails says so — *"{skill} was not turned on for {agent}."* — with **Retry**. Only that skill is busy while it's written; the rest of the page stays usable.

::: tip Packs update themselves
Experts and Science are baked into Codeg and re-extracted to the central store when it starts after an upgrade, so enabled skills stay current with no action from you. A pack skill whose folder was changed on disk is **set aside** at the next update, into `~/.codeg/skills/.user-backups/`, the bundled version goes in, and the skill is marked **User modified** — **Restore as custom skill…** under its **Backups** gets your version back. **UI Render** is rewritten whenever it differs from the copy Codeg ships. Science skills may carry a **Needs API key** or **May need setup** badge — they'll link fine, but the skill itself needs an API key or a Python environment before it runs; see the skill's own instructions and [where credentials live](/guide/authentication#where-credentials-are-stored).
:::

## Your own skills {#custom-skills}

Your own skills live in the same central store, so you write one once and enable it for any agent from the grid. They're in [Harness Engineering](/guide/harness) → **Skills**, in the **Codeg-managed** view (the default), where **Show** narrows the list to **Custom**, **From SRN Harness**, **With problems** or **Update available**.

**Add** gives you:

- **New custom skill** — write a `SKILL.md` in Codeg's store. The **Name** is the skill's folder name — letters, digits, `.`, `_` and `-` — and can't be changed later. The editor switches between **Edit** and **Preview**.
- **Import a folder** — a folder with a `SKILL.md`, copied in as a custom skill. On the desktop that's the native folder picker; on the web or a remote workspace, the server-side directory browser.
- **Find on SRN Harness** — opens Discover on its skills. → [Below](#skills-from-srn-harness)

A custom skill's detail has **Edit**, **Duplicate…**, **Delete…** and, on the desktop, **Show in folder**. **Delete…** turns it off for every agent, lists the agents that lose it, and removes it from the store; a copy changed on an agent's side is left where it is, and its backups are kept. Tick several in the list to delete them together.

More ways a skill becomes yours:

- **Move into Codeg…** — in the [By agent](#write-your-own-skill) view, on one of an agent's own global skills. Codeg copies it into the store and checks the copy, makes it a custom skill, and puts a link in its place so the agent keeps seeing it. If any step fails, the original goes back in place; should even that fail, it waits in Codeg's staging area, put back at the next start, and the checked copy stays in the store. Since **0.46.0** this replaces the old *Import from an agent*.
- **Copy as custom skill…** — on a pack skill or one from SRN Harness. The copy is turned on for no agent until you turn it on; the original stays as it is.
- **Restore as custom skill…** — on a backup. A skill's **Backups** hold your changes set aside before an update, an agent's changed copy set aside when you replaced it, and backups an older Codeg kept beside the skills, which move into `.user-backups` at startup unless an agent still links to one. A backup an agent still uses through a link can't be deleted until those links are off.
- Drop a skill folder into `~/.codeg/skills` yourself, and it shows up on the next refresh — anything no pack or SRN Harness install claims counts as a custom skill. Folders whose names start with a dot are ignored.

The list also groups **Plugin skills** — the skills of plugins installed *Skills only*, kept in `~/.codeg/skills/.plugins/`. They have no actions of their own; clicking one opens its plugin in the [Plugins section](/guide/harness#manage-installed-plugins).

## Skills from SRN Harness {#skills-from-srn-harness}

Since **0.46.0** you can install skills other people published on SRN Harness: **Add → Find on SRN Harness**, or [Discover](/guide/harness#discover) → **Skills**, then **Install** on a skill's page. After [what SRN Harness says now](/guide/harness#install-from-discover), the dialog shows:

- **What it installs** — name, description, licence, file count and size, and the **File list** with executables marked; and where the files come from: SRN Harness's copy checked against its SHA-256, or GitHub at a fixed commit, each file checked.
- **Install name** — lowercase letters, digits and single hyphens, up to 64 characters. It's the skill's name, or `<name>-<publisher>` (then `-2`, `-3`…) if that's taken, and Codeg writes it into the `SKILL.md`'s `name:`. It can't change once installed.
- **Keep allowed-tools** — when the `SKILL.md` declares `allowed-tools`, this switch is **off by default**, updates included: Codeg strips the line, so the agent asks before using those tools as it would for anything else.
- **Link to** — the installed agents that can use skills start ticked; for an update or reinstall, the agents that already see it stay ticked, and you can add more. Rows say when a folder is shared with other agents. Tick none and it goes into Codeg's store only.

Press **Install**: Codeg downloads and checks every file, asks SRN Harness once more, and swaps the skill in; **Show in Skills** takes you to it. Codeg tries to finish or undo an install cut off midway the next time it starts.

An installed skill is **read only** — an update would replace any change, so to change it, **Copy as custom skill…**. Its detail has **Update…** (highlighted when there is one), **Uninstall…**, **View on SRN Harness** and, on the desktop, **Show in folder**. An update lists **This update** — the files changed, added or missing here — and the installed folder is kept in `.user-backups` if you'd changed or added files in it, or Codeg can't compare it. **Uninstall…** unlinks it from every agent, then removes it from the store, keeping it in `.user-backups` on the same terms — files only missing don't count. Installing and updating need the catalog; with `CODEG_HARNESS=off` you can still uninstall. → [Turn the catalog off](/guide/harness#turn-the-catalog-off)

## Cards, tables and charts in replies {#cards-tables-and-charts-in-replies}

Since **0.35.0** an agent can answer with more than text: a reply can carry **interactive cards and tables** — and since **0.35.1** charts — drawn right in the conversation while it streams. What makes an agent write them is one skill, **UI Render**, on the **UI** tab of [Harness Engineering](/guide/harness) → **Skill Packs**. What draws them is Codeg's chat, for every agent, with nothing to switch on.

**Enable it per agent.** The tab is the same skill-and-agent matrix as the others, with a single row — *Generative UI → UI Render* — and a column for every agent that reads skills from somewhere Codeg can write to, custom agents included. Switch it on for the agents you want; each one gets the skill in conversations started after you enable it.

**Then ask.** Start a message with `/ui-render` — `$ui-render` in Codex — and say what you want to see: *"/ui-render list the changed files as a table"*. Or just ask for something as cards, a table or a chart; an agent that has the skill reaches for it when a visual layout helps, and answers in plain Markdown when it doesn't. The skill also tells it to build cards from **real data in the session**, never invented numbers, unless you've asked for a mock-up.

What it teaches is a **`spec`** block in the reply — JSON Patch lines that build up a tree of components from a catalog of shadcn pieces: cards, tables, tabs, accordions, badges, alerts, progress bars, form inputs and buttons, and seven charts — **area, bar, line, pie or donut, radar, radial and scatter**. How that renders:

- **It grows as it streams.** The card fills in while the reply is still being written; a line that hasn't arrived whole is held back rather than drawn half-done.
- **Only an agent's own reply text is read.** A `spec` block you paste into your message, or one that turns up in a tool's output, stays a code block — and so does one that doesn't parse or fails to render, which falls back to showing its source.
- **Charts follow your theme**, show their values on hover, and hold still while the reply streams; they animate only with [chat animations](/reference/settings/appearance#chat-animations) on. Since **0.35.1** cards sit flat in the message, with no shadow.
- **Inputs and buttons stay inside the card.** Nothing is wired back to the agent or the app, so filling in a field or pressing a button changes only that card's own state. A link opens the way any link in the conversation does.
- **What's drawn stays drawn.** Rendering doesn't depend on the skill, so cards in older replies still render after you disable it, from whichever agent wrote them.

The skill itself is Codeg's: its `SKILL.md` is rewritten from the copy Codeg ships whenever the two differ, so an edit made to it is lost. A skill **of your own** named `ui-render` in the central store is never touched — the tab badges the row **Name in use** and asks you to rename yours in **Skills › Codeg-managed** before the built-in one can be enabled. A custom skill's name can't be changed there, so **Duplicate…** it under a free name, then **Delete…** the original once the copy is right. A real folder of that name in one agent's skills directory blocks only that agent's cell, the same way it would [for a pack skill](#how-enabling-actually-works).

::: info Coming from 0.35.0
**0.35.0** shipped this behind a single switch, *Generative UI (json-render)*, and the skill was called **json-render**. **0.35.1** replaced the switch with the per-agent matrix and renamed the skill: if you'd had the switch on, the agents that already had json-render get ui-render in its place when you upgrade; if it was off, Codeg's json-render links are cleared away. A json-render skill of your own is left alone either way.
:::

For static HTML/CSS cards and diagrams, you can also enable [Chat HTML rendering](/reference/settings/appearance#chat-html-rendering). It previews self-contained HTML in replies; scripts and external resources are blocked. UI Render remains available for the interactive components described above.

## Write a skill for one agent {#write-your-own-skill}

The **By agent** view of the Skills section works from the other side: it shows every skill **one agent** sees, whoever put it there, and writes **straight into that agent's own skills directory** rather than the shared store. Use it for something specific to one agent or one project; use [a custom skill](#custom-skills) when you want to write once and share across agents.

Pick the **Agent** (installed ones first), then **Where**:

- **Global** — the agent's home skills directory (Claude Code's is `~/.claude/skills`), available in every folder.
- **Project** — a project's skills directory (Claude Code's is `{folder}/.claude/skills`; the view shows the one for the agent you picked, and Hermes has none), seen only when the agent works in that folder. Kimi Code and DeepSeek Harness read theirs from the enclosing repository's root. Pick the **Project folder** from the ones open in the workspace.

**Add → New skill for {agent}** opens the editor on that folder — globally, the first folder only that agent reads. An agent with no global folder of its own gets a custom skill turned on for it instead, after showing who else would see it. A `SKILL.md` is just front-matter plus a procedure:

```markdown
---
name: pr-review
description: Review a pull request for correctness, tests, and style
---

When asked to review a PR:
1. Read the diff and summarize the intent in one line.
2. Check each changed file for logic errors and missing tests.
3. Flag anything that breaks the project's conventions.
```

The list marks each skill — **Copy**, **System** — and its detail says whose it is and what you can do: **Edit** and **Delete…** for the agent's own; **Move into Codeg…** for one of its global skills, to share it; **Edit in Codeg** for a custom skill; **Copy as custom skill…** and **Show in Skill Packs** for a pack skill; **Turn off for {agent}…** for any of Codeg's that's on; **Show plugin** for a plugin's. Skills that come with the agent are marked **System** and are read only. Deleting from a folder other agents share, or from a project folder, warns that they lose it too.

## Invoke a skill in a conversation

Enabled skills surface in the composer wherever the agent's menu lists them. Type **`/`** and they appear in the autocomplete right next to slash commands — pick one to drop it into your message. *(Codex uses **`$`** instead of `/`, matching its own convention.)* Which ones show depends on the agent. Most agents list their skills there themselves, so you see what they advertise, and since **0.41.3** Claude Code's carry a skill icon — from shortly after the session's first prompt — with the path of their `SKILL.md` on hover where Claude Code reports one. For four, Codeg reads them from disk. Codex lists the skills in the folders Codeg manages for it in its `$` list, and since **0.36.0** Google Antigravity — which lists only a few commands of its own — lists them after those commands in its `/` menu. Since **0.42.0** OpenCode's `/` menu lists the skills in OpenCode's standard skill folders — not ones set by a path in its config or registered by a plugin — and since **0.42.3** a [custom agent](/guide/custom-agents#give-it-skills) lists those in the skills folder it declares. A command whose name carries a colon, like Qoder's `/sites:sites-building`, reads as one command since **0.37.0** and reaches the agent exactly as named. Since **0.35.0** a command that takes arguments shows what goes after it, as the agent describes it — Codex's `/review-branch` reads *branch name* — in that list, in the **+** menu's *Slash commands* and in the automation editor; picking it still inserts just the command. The **+** menu also carries shortcuts for the three skill families — Experts, Office, and Research — so you can reach a common skill without remembering its name.

Two things to know:

- A shortcut to a skill that **isn't enabled for the current agent** — a welcome-screen card shows a lock — raises *"{skill}" isn't enabled for {agent} yet*. Its **Enable** opens Skill Packs on that pack's tab; when a plugin provides the skill, **Show plugin** opens the plugin instead.
- **Project** skills only appear while you're working in their folder; global ones are always there.

## Good to know

- **Skills are per agent, not per Codeg.** Enabling one for Claude Code doesn't enable it for Codex — that's the whole point of the matrix. Turn on the same skill for as many agents as you like.
- **Changes apply on the next session.** A skill is read when the agent starts a conversation; for one that's already open, **Reconnect to apply** picks it up without losing history. → [Configure an agent](/guide/agents#configure-an-agent)
- **Disabling never touches the central copy**, and a link in another agent's own folder stays put. Turning a skill off for an agent removes Codeg's link in every global skills folder that agent reads — and when one of those is shared, the dialog lists the other agents that lose it before anything changes.
- **It works the same on a server.** The Skills and Skill Packs sections work in the browser and in a remote-workspace window; skills live on the machine Codeg runs on. **Show in folder** is desktop only.
- **A custom Pi agent directory opts out.** If you've pointed Pi at a non-default `PI_CODING_AGENT_DIR`, it isn't managed by the shared store and won't appear as a target. → [How agents differ](/guide/supported-agents#how-agents-differ)
- **A custom agent has to declare where its skills go.** Codeg can't guess where an agent you registered yourself reads skills from, so it appears as a column only once you tick the **shared `.agents/skills` store** or name a **dedicated skills directory** on its settings card. Until then it's left out — a link there could only fail. The same declaration is what puts its skills in the `/` menu. → [Custom Agents](/guide/custom-agents#give-it-skills)

## Next steps

- [**Harness Engineering**](/guide/harness) — the page these sections live on, with the SRN Harness catalog and plugins.
- [**Office Documents**](/guide/office) — put the Office pack to work: build and edit `.docx`, `.xlsx`, and `.pptx` with live preview.
- [**Scientific Research**](/guide/research) — the Science pack in depth, from hypothesis to write-up.
- [**MCP Servers**](/guide/mcp) — the other way to extend an agent: give it new tools and data sources.
- [**Custom Agents**](/guide/custom-agents#give-it-skills) — declare where an agent you registered yourself loads its skills from.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — distinct from the Experts pack: one agent delegating whole sub-tasks to another agent type.
