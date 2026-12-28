---
title: Harness Engineering
description: One page in the workspace for everything that extends your agents — browse and install from the SRN Harness catalog, manage MCP servers, skills, plugins and skill packs across every agent, and see when something you installed has an update.
---

# Harness Engineering

An agent is only as capable as what it's been given: the [MCP servers](/guide/mcp) it can call, the [skills](/guide/skills) it can pull in, the plugins its CLI loads. Each agent keeps those in its own files, in its own format. Since **0.46.0** Codeg gathers all of it on one page in the workspace, **Harness Engineering** — what's configured for every agent on this machine, and a catalog to find more.

It replaced three Settings screens: **MCP**, **Skills** and **Skill Packs** (with the Experts, Science and Office pages behind it) left Settings in 0.46.0 and are sections of this page now. **Plugins** joined in **0.48.0**.

## Open it {#open-it}

- **From the sidebar.** **Harness Engineering** is the last of the navigation rows, after Automations, To-dos, the Repository panel and Infinite Canvas. A muted *Skills · MCP* follows the name when the sidebar is wide enough for both, and a count chip appears beside it when [something you installed has an update](#updates).
- **From the account menu.** The [SRN account menu](/guide/workspace#your-srn-account-and-the-menu-beside-it) at the status bar's bottom-left has the same row, badge included, so the page stays reachable if you've hidden the sidebar row under **View options → Navigation items**.
- **From where you needed it.** A skill shortcut in the composer's **+** menu that isn't enabled for the agent raises a toast whose **Enable** opens Skill Packs on that pack's tab — or **Show plugin**, when a plugin provides the skill. An Office preview that can't find OfficeCLI offers **Open Harness Engineering**.

It opens on the last available section you used on this device. On the first visit it opens **Discover** when the official catalog is on and **MCP** when the catalog is off. With Extensions on, you can still open Discover to browse your indexes. Leaving for a conversation keeps your section, selection and open install dialog. [Turn the catalog off](#turn-the-catalog-off)

::: info Not in Settings, and no address of its own
The page lives in the workspace window only. The Settings window, the pet panel and the standalone commit and merge windows can't open it — a toast there keeps its words and loses its button. It has no URL, either: the old `/settings/mcp`, `/settings/skills` and `/settings/skill-packs` addresses are gone, with no redirect.
:::

## The five sections {#the-five-sections}

The section tabs sit beside the page title, in this order. Each local section shows a count:

| Section | What it holds | Counts | Guide |
| ------- | ------------- | ------ | ----- |
| **Discover** | The public **SRN Harness** catalog: skills, plugins, MCP servers, prompts and assistants other people published. | — | [Below](#discover) |
| **MCP** | Every MCP server in every agent's own config file on this machine, with a switch per agent. | Servers configured in any agent | [MCP Servers](/guide/mcp) |
| **Skills** | Your own skills and the ones you installed from SRN Harness, plus a view of everything one agent sees. | Skills Codeg manages | [Skills](/guide/skills#custom-skills) |
| **Plugins** | Plugins installed from SRN Harness, and how each agent has them. | Plugins installed | [Below](#plugins) |
| **Skill Packs** | The packs Codeg ships: **Experts**, **Science**, **Office** and **UI**. | Packs with a skill in the store | [Skills](/guide/skills#enable-a-curated-skill-pack) |

Since **0.54.0**, [Extensions](/guide/extensions) is on by default and appears after **Skill Packs**. Open an extension in that section to see its settings, permissions, logs, source and updates.

One **Refresh** button serves every section, in the window's top-right corner beside the Settings gear: its tooltip says what it re-reads — *Load the catalog again*, *Read the configuration again*, *Read the skills again*, and so on. Arrow keys, Home and End move between the tabs, and in a narrow window the tab strip scrolls sideways.

## Which machine it works on {#which-machine-it-works-on}

Everything on the page acts on the machine the window's Codeg runs on: this computer in the desktop app, the remote host in a [remote-workspace window](/guide/workspace#desktop-and-browser), and the server in a browser — `codeg-server` or the desktop's [Remote access](/reference/settings/remote-access). The configs it edits, the catalog requests it makes and the installs it runs all happen there. A host running a Codeg too old for a section says so — *This Codeg is too old…*, *The Codeg on the remote host is too old…*, *The Codeg server is too old…* — rather than showing an empty list. The exception is **Plugins** on a 0.46 or 0.47 host: it answers without plugins, so the section shows **No plugins installed**.

## Discover {#discover}

**Discover** browses **SRN Harness**, the public catalog on [spacering.net](https://spacering.net): skills, plugins, MCP servers, prompts and assistants, each with what it asks for and what checking it got. Browsing and installing need [no SRN sign-in](#what-reaches-spacering).

Use the **Extensions** filter when the official catalog offers it. If you've added an extension index, use the source selector in **Discover** to browse it. Open an extension to preview the package and its requested permissions before installing. Since **0.55.0** an index's cards update as soon as you install or uninstall an extension. [Install an extension](/guide/extensions#install-an-extension)

### Browse the catalog {#browse-the-catalog}

- **Search.** Press **/** to jump to the box. It takes an address as well as words — `anthropics/pdf` — and **Clear search** empties it. When a tag or runtime filter leaves nothing, **Clear filters** resets those two.
- **Kind.** **All**, **Skills**, **MCP**, **Prompts**, **Assistants** and **Plugins**, each with an approximate count (left off while a search, tag or runtime narrows the list, or when Codeg couldn't fetch it).
- **Filters.** **Tag**, **Runs on** (a runtime, *MCP bundle*, *Remote* or *No code*) and **Sort**: **Popular** by default, **New** or **Recently updated**. While you're searching, results come best match first and **Sort** is greyed.
- **Layout.** **Grid** or **List**, remembered per device. The next page loads as you scroll to the bottom (**Load more** is there when it doesn't), until *That is everything.*

A card marks the item's risk when it isn't low — **Medium risk**, **High risk** or **Risk unknown** — and, for this host, **Installed** or **Update available**. **Listed only** marks an item the catalog keeps reachable by address but doesn't browse or rank.

### An item's page {#an-items-page}

Click a card and its page replaces the list; **Discover** at the start of the breadcrumb returns you to where you were, scroll and filters intact. The side card holds the risk note and the actions, and **View on the website** opens the same item on spacering.net. The body depends on the kind:

- **Skills and MCP servers**: the description (and, for MCP, the server it runs), **Permissions**, **Checks**, **Files** and **Versions**.
- **Plugins**: **Hosts** — the agents it has a manifest for, with how many skills, commands, hooks and MCP servers each gets — **Members**, and **Runs on its own**: everything that runs without you asking, and which revision can be installed whole. Then **Permissions**, **Checks**, **Releases**, **Files** and **Versions**.
- **Prompts**: the prompt's text, with **Copy prompt** and **Save as quick message** — which puts it under *Quick messages* in the composer's **+** menu.
- **Assistants**: shown, never installed. **Copy definition** copies it, to save as a file in `~/.claude/agents/` for Claude Code.

**Permissions** lists what the item needs — network, running code, installing packages, install scripts, paths outside the workspace, credentials, agent tools — each marked **Declared** by its author or **Detected** by SRN Harness's checks. **Checks** says whether a person reviewed it, how the model review went, and what was found, such as *Hooks that run commands* or *Skips the agent's confirmations*.

### Install from Discover {#install-from-discover}

An MCP server, a skill or a plugin has **Install** on its page; once it's here, **Update** (when there is one) and a way to manage it. Each opens a dialog, and **nothing is written until you confirm it**. Every install dialog opens with **What SRN Harness says now** — fetched fresh, not from a cache: the status, the risk, whether a person reviewed it, the findings, credentials found in the package, its packages and whether they **run install scripts**, and **What it asks for**. A version its author withdrew asks you to tick **Install the withdrawn version anyway** first.

Just before writing, Codeg asks SRN Harness again. If the answer changed since the dialog opened, nothing is written yet: the dialog lists what changed — status, risk, review, permissions, findings — and asks again: **Install with these changes** for an MCP server or a skill, **Install** for a plugin. If the item can't be installed at all any more — no longer public or listed, its version blocked, or SRN Harness's answer incomplete — the install is called off instead. If SRN Harness can't be reached at that moment, nothing is installed.

What each kind's dialog asks after that:

- **An MCP server** — how it runs (a package Codeg starts, or a hosted server), its settings, its name and which agents get it. → [Install from SRN Harness](/guide/mcp#install-from-a-registry)
- **A skill** — what's in the package, its install name, whether to keep its `allowed-tools`, and which agents to link it to. → [Skills from SRN Harness](/guide/skills#skills-from-srn-harness)
- **A plugin** — how each agent takes it. → [Plugins](#install-a-plugin)

Codeg's own MCP companion exposes none of this: an install is something a person confirms in this interface, never something an agent can start.

### "Open in Codeg" links {#open-in-codeg-links}

An item's page on spacering.net has an **Open in Codeg** button. In the desktop app it opens that item in Discover, with its install dialog up where there is one — or the update dialog, for a plugin you already have. In a browser the same works through a `/workspace?harness=<publisher>/<name>` address on your Codeg server. **A link only ever opens**; any web page can send one, so it installs nothing. It waits until the workspace has restored its folders and tabs, only the newest link is kept, and a remote-workspace window doesn't take one. With Discover switched off, a toast says the item can't be opened here.

## Plugins {#plugins}

Since **0.48.0** a **plugin** from SRN Harness bundles several parts — skills, assistants, commands, hooks, MCP servers, code — that its author meant to go together. Codeg installs it per agent, and the **Plugins** section tracks what each agent has. This is where you manage plugins in Codeg, for Claude Code too: its own `/plugin` command is for the terminal.

### Three ways per agent {#three-ways-per-agent}

For each agent, a plugin goes in one of three ways:

- **As a plugin** — through the agent's own plugin system, whole, hooks and all. Only **Claude Code**, **Codex** and **OpenCode** have one Codeg can install into.
- **Skills only** — just its skills, linked into the agent's skills folder by Codeg's skills engine, for any agent that has a skills folder. They're kept in `~/.codeg/skills/.plugins/`, show under **Plugin skills** in the [Skills section](/guide/skills#custom-skills), and a pack cell with the same name reads *Provided by {plugin}*.
- **Don't install**.

**As a plugin** is offered for an agent only when all of these hold: Codeg detects the agent and its version is new enough — at least **Claude Code 2.1.185**, **Codex 0.149.1** and **OpenCode 2.3.2**, and also within the range SRN Harness sets, which can raise the minimum or cap the version; SRN Harness has that host switched on for plugins; the plugin has a revision approved to install whole, which brings no MCP server not pinned to a version, and lists that host; and, for OpenCode, the plugin has code OpenCode loads. Where one fails, the option is greyed with the reason under the agent's row. **Skills only** is offered only for an agent with a skills folder Codeg links into, so for some agents **Don't install** is all that's left. An OpenCode whose version Codeg can't read gets skills only.

**One revision for every agent.** The revision approved to install whole can lag the newest one, pending review — the plugin's page and the dialog show *Full install: `x` (`y` pending review)*. When any agent takes the plugin as a plugin, every agent gets that approved revision; otherwise every agent gets the newest.

### Install a plugin {#install-a-plugin}

**Install** on a plugin's page opens a dialog with, after [what SRN Harness says now](#install-from-discover):

- **Members** — its skills and assistants.
- **Agents** — one row per agent installed on this host, with the version Codeg found and a choice of **As a plugin**, **Skills only** or **Don't install**. Each starts on the first it's offered, in that order. With more than one row, **Set all** sets every agent that offers a mode to it at once; the others keep theirs. A row may note *Trust the hooks in Codex*, *Takes over Experts skills*, or names already taken in that agent's skills folder.
- **Runs on its own** — every hook, code plugin, MCP server, language server, monitor or command the plugin starts by itself, each with the file that declares it — **Show in full** reads it when SpaceRing's copy of the package holds that file. When some agent takes it as a plugin, **Agree to what runs on its own** has to be ticked; it starts unticked, and covers this revision's runnable parts only — an update that changes them asks again.
- **What it installs** — file count and size, licence, where the files come from, and the file list with executables marked.
- **Before it can be installed:** — what's still missing, such as an agent to install it for, or that consent.

Press **Install**. If one agent fails partway, the agents already done are undone in reverse; one that can't be undone is marked **Needs repair**. An install cut off by a crash or quit is finished or undone when Codeg next starts, if it can take its plugin and skills locks then; one that can't be undone yet waits for a later start.

A few things worth knowing before you choose **As a plugin**:

- **It's a user-wide install in the agent's own config.** Claude Code and Codex get it through their own plugin commands from a local marketplace Codeg keeps (`codeg-harness`); OpenCode gets the plugin's folder added to the `plugins` list of its global `opencode.json`/`opencode.jsonc`. So it loads in that CLI outside Codeg as well — manage it from the Plugins section rather than removing it by hand. An open Claude Code conversation takes the change over at once if it's idle; a busy one does when you reopen it.
- **Codex asks you to trust hooks.** A plugin whose hooks run in Codex needs them trusted in Codex itself. Codeg never trusts a hook for you; **Hook trust** in the Plugins section reads Codex's own answer.
- **The superpowers plugin takes over Experts.** The [Experts pack](/guide/skills#enable-a-curated-skill-pack) is drawn from superpowers. Install that plugin for an agent that has Experts skills enabled and it takes over their links; uninstalling the plugin, or setting the agent to **Don't install**, gives them back.

The plugin's files are kept in `~/.codeg/plugins/<name>/<revision>/` and its record in `~/.codeg/harness/plugins.json` — under your home directory's `.codeg`, not `CODEG_HOME`.

### Manage installed plugins {#manage-installed-plugins}

The **Plugins** section has a card per plugin, with its version, the catalog's mark if it has one (*Version withdrawn*, *Approval withdrawn*, *Disabled by its author*, *Removed from SRN Harness*, *No longer on SRN*), and **Update available** when there is one. **Members** expands what's in it. **Manage** on the plugin's Discover page jumps here with its card open; with nothing installed, **Browse Discover** takes you there.

- **For the whole plugin:** **Update**, when the check found one and Discover is on; **Repair**, when some agent needs it; **Uninstall**, which removes it from every agent and deletes its files.
- **For one agent:** each agent that has it gets a line with its mode and, unless it's running, a state — **Off**, **Off by SRN** or **Needs repair**. **Turn off** switches it off in that agent and keeps the files; **Turn on** switches back an agent you turned off; **Change mode** moves it to the other mode or to **Don't install**. The last agent can't be set to Don't install — that's **Uninstall**. Switching to **As a plugin** goes through the same checks and consent as an install, and turning on anything that runs on its own needs SRN Harness to vouch for the revision right then.
- **Hook trust** (Codex, as a plugin, with hooks) reads whether Codex trusts the hooks: *Hooks trusted*, *Trust the hooks in Codex*, or *Hooks changed: trust them again in Codex*.

Each change previews what it will do before you confirm. **Update** shows the version it moves to, which members were added, updated or removed, and what happens per agent — **Update**, **Update and turn on** for an agent switched off by SRN, **To skills only** when the host can no longer take it whole, **Stays off** for one you turned off.

A plugin's files and record are part of Codeg's [backup](/reference/settings/system#backup-restore); after a restore every agent of every plugin is marked for repair, so **Repair** puts each agent's side back in line. An agent that ran it as a plugin keeps running it only if its CLI still has it the way the backup recorded and, for a plugin with parts that run on their own, SRN Harness still vouches for the revision and your consent covers it. Codex's own copy can't be checked against the backup, so Repair always switches it off. Otherwise Repair leaves it **Off**, for you to turn back on.

### When SRN stops vouching for a plugin {#off-by-srn}

The [update check](#updates) also guards plugins that run something on their own. When its answer says an installed revision was withdrawn, blocked or is no longer approved, that the item was removed, or that an advisory asks for it to be switched off, Codeg switches the plugin off in every agent that runs it **as a plugin** — the files stay where they are. That agent's line reads **Off by SRN**, and it has no **Turn on**: only an update you confirm (**Update and turn on**) brings it back.

That's the one thing on the page that changes by itself, and it only ever switches off. It never removes anything, never switches anything on, leaves agents with **Skills only** alone, and doesn't act on a check that failed. A newer approved revision isn't a reason; it's an update to offer. There's no notification — you see it as the state on the plugin's line. An agent Codeg can't switch off is marked **Needs repair**, and repairing it switches it off. MCP servers and skills from SRN Harness show the same catalog marks but aren't switched off.

## Updates {#updates}

Once anything is installed from SRN Harness, Codeg checks for newer versions in the background: about a minute after it starts, then a day after the last successful check, and soon after an install or update brings in a revision it hasn't asked about. A failed check is retried after 5 minutes, 30 minutes, 2 hours, then every 6 hours — or later, if SpaceRing asked for a longer pause, which holds for **Check now** too. Opening the MCP, Skills or Plugins section checks again if nothing was tried in the last hour, and **Check now** checks at once, or waits for a check already running. With nothing installed, nothing is asked.

What it finds shows up as:

- **Update available** on the item — in its section, on its Discover card, and in the **Show → Update available** filter of MCP and Skills;
- a **count chip** on the sidebar's Harness Engineering row and in the account menu, *{count} updates available* on hover;
- a status line above the Plugins list and in the SRN Harness part of an MCP server's or a skill's details — *Checked for updates {time}.*, or *The last check for updates failed:* with the reason and how old what's shown is.

**An update never installs itself.** **Update** opens the same kind of dialog as an install, with what changed. For a plugin, "newer" is measured against the revision approved to install whole while any agent has it as a plugin.

## Turn the catalog off {#turn-the-catalog-off}

An operator can remove the catalog with an environment variable, read by both the desktop app and `codeg-server`:

```bash
CODEG_HARNESS=off
```

`off`, `0`, `false` or `no`, in any case, switches it off; anything else — unset, empty, a typo — leaves it on. Off means:

- With Extensions off, **Discover** is hidden and **MCP** takes its place as the default. With Extensions on, **Discover** stays available for custom indexes.
- Codeg stops browsing SRN Harness and checking it for updates. SRN's plugin guard also stops.
- The switch blocks installs and updates from SRN Harness and hides controls for those catalog actions.

With Extensions on, self-installed extensions still work. You can install from npm, GitHub, archive URLs, indexes and folders, and sources that support updates continue to be checked. [Extension sources](/guide/extensions#extension-sources)

**MCP**, **Skills**, **Plugins** and **Skill Packs** keep working on local files: you can still edit servers, enable skills, and uninstall, turn off or repair what came from SRN Harness. Repair then works from the files on disk only: an agent with a plugin **as a plugin** is switched off rather than put back, since nothing runs again without SRN Harness vouching for it, and an agent with **Skills only** stays **Needs repair** while the revision's files are missing.

## What reaches SpaceRing {#what-reaches-spacering}

The catalog needs **no SRN sign-in**, and it doesn't use one if you have it. Catalog requests carry no cookie, token or install ID — only a `User-Agent` of `codeg/<version>`. They're made by the Codeg on the [host the window works on](#which-machine-it-works-on), over HTTPS to spacering.net only, through [Settings → System → Network proxy](/reference/settings/system#network-proxy). What SpaceRing sees is what you search and filter for, the items you open, and — for the update check — the ID and revision of each item you installed from it. A package downloads from spacering.net, or file by file from `raw.githubusercontent.com` at the commit the catalog names, with every file checked against its SHA-256.

Catalog answers are cached under `cache/harness/` in Codeg's [data directory](/getting-started/configuration#where-codeg-stores-its-data). Listings and item pages are revalidated on every use, so with the network down Discover fails with **Retry** rather than showing a stale list; pictures are kept for a while, and a file fetched by its hash is reused while it still matches it. The cache isn't part of Codeg's backup. → [Privacy & Security](/reference/privacy)

## Good to know

- **Secrets stay on the host.** A value you type into an MCP server's settings is written into the agents' config files, never sent to SRN Harness, and Codeg's record of what it installed keeps no values.
- **Your own MCP servers and skills don't need the catalog.** Everything you add by hand works the same with Discover off, and nothing on the page asks SpaceRing about it.
- **The sidebar row can go.** Hide it under **View options → Navigation items**; the account menu still opens the page.

## Next steps

- [**MCP Servers**](/guide/mcp) — the MCP section in full: views, switches, adding and pasting servers, and how a save stays safe.
- [**Skills**](/guide/skills) — the Skills and Skill Packs sections: the matrix, your own skills, and skills from SRN Harness.
- [**Office Documents**](/guide/office) and [**Scientific Research**](/guide/research) — two packs put to work.
- [**Privacy & Security**](/reference/privacy) — everything else that leaves your machine.
