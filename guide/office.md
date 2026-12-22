---
title: Office Documents
description: Turn any agent into a document author — create and edit real .docx, .xlsx, and .pptx files with the bundled OfficeCLI, then watch them build in a live in-tab preview that refreshes as the agent works.
---

# Office Documents

Codeg can turn any of its agents into a document author — one that produces **real** `.docx`, `.xlsx`, and `.pptx` files, not Markdown that exports to them. You describe what you want in plain language, the agent builds the file in your folder, and you open it in a workspace tab for a **live preview** that refreshes on its own as the agent keeps editing.

The whole thing rides on a document engine called **OfficeCLI** and a matching set of [skills](/guide/skills). Once you've installed the engine and enabled a few skills, using it is just a conversation.

## Set up OfficeCLI

The office skills are a curated [skill pack](/guide/skills#enable-a-curated-skill-pack), so they live under [Harness Engineering](/guide/harness) → **Skill Packs** → **Office** (until **0.46.0**, *Settings → Skill Packs → Office Tools*). Unlike the other packs, they depend on an external binary — **OfficeCLI** (the open-source [iOfficeAI/OfficeCLI](https://github.com/iOfficeAI/OfficeCLI)) — that Codeg installs and drives for you, from the **OfficeCLI** card at the top of that tab. Two steps:

1. **Install** — one click. Codeg runs OfficeCLI's official installer and shows its output so you can watch it land (`~/.local/bin/officecli` on macOS/Linux, `%LOCALAPPDATA%\OfficeCLI` on Windows), then writes OfficeCLI's document skills into Codeg's shared skill store by itself — *OfficeCLI is installed, and its skills are written.* If some can't be written, the card says how many were and lists what failed; **Sync Skills** tries again. The install keeps going if you switch tabs, sections or conversations meanwhile. The card then reads **Installed**, **Not installed**, or **Installed but not runnable**, with the version and path.
2. **Enable them per agent** — switch on the skills you want for the agents you want, in the same skill-and-agent matrix the other packs use. → [Enable a skill pack](/guide/skills#enable-a-curated-skill-pack)

**Sync Skills** on the card writes the skills again — run it after OfficeCLI updates outside Codeg; nothing re-syncs them by itself. Until they're written, a skill reads **Not synced** and its cells can't be switched on.

::: tip It's ready the moment it's installed
Right after a fresh install, `officecli` may not be on your shell's `PATH` yet — so Codeg makes sure the agents it launches can find the binary anyway, and stops once the system `PATH` catches up. You don't have to restart anything.
:::

## The document skills

Installing tries to write nine skills across three families. Each has its own `/`-invocation and knows the conventions of the document type it builds:

| Family | Skill | Good for |
| ------ | ----- | -------- |
| **Presentations** | **Presentation** | Board reviews, sales decks, all-hands |
| | **Pitch Deck** | Fundraising decks — Seed, Series A–C, SAFE, convertible |
| | **Morph Animation PPT** | Cinematic Morph-transition presentations |
| | **3D Morph PPT** | 3D Morph with GLB models and camera moves |
| **Documents** | **Word Document** | Reports, letters, memos, proposals |
| | **Academic Paper** | Journal/thesis with citations, equations, cross-refs |
| **Spreadsheets** | **Excel Workbook** | Formulas, pivots, trackers |
| | **Financial Model** | 3-statement, DCF, LBO, scenarios, projections |
| | **Data Dashboard** | CSV/tabular data → KPI/analytics dashboards |

You only enable the ones you'll use — a spreadsheet agent doesn't need the pitch-deck skill.

## Create a document

With a skill enabled for your agent, there are two ways in:

- **From the + menu.** Click **+** in the message box and open **Office Work**: it lists all nine, from **Excel Workbook** and **Word Document** to the pitch deck and the dashboard. Pick one and the skill goes in, with a starter prompt to fill out if the box was empty. A lock marks a skill this agent doesn't have yet; click it, and the notice's **Enable** takes you to where you switch it on. (The cards on the new conversation page were removed in **0.57.0**.)
- **By hand.** Type `/` and pick the skill — say `/officecli-pptx` — then describe the deck. *(Codex uses `$`.)*

Then just talk to the agent the way you'd brief a colleague:

```text
/officecli-pptx Build a 10-slide Q3 board review from the numbers in
metrics.csv — revenue, churn, and headcount, one chart per slide, and
a summary slide at the end.
```

The agent calls OfficeCLI to author the file directly in your working folder. Ask for changes in follow-up messages — "make slide 4 a table," "tighten the summary" — and it edits the same file in place.

## Watch it build — live preview

Open the produced `.docx`, `.xlsx`, or `.pptx` in a workspace file tab and Codeg renders it right there — no export step, no external Office app, no leaving Codeg. The three formats all preview in-tab.

The preview is **live**: as the agent keeps editing the file, it refreshes on its own. Under the hood Codeg runs an `officecli watch` server for the file and points the tab's preview at it, so the rendered document and the agent's edits never fight over the file on disk — you just watch the deck fill in slide by slide.

Since **0.35.2** a file tab's preview **stays live while you look elsewhere**. Switch to another tab and back, and the document is as you left it, scrolled where you were, instead of starting over and reloading. That costs something: every Office tab you've shown keeps its `officecli` process running until you **close the tab** — around 65 MB for a one-paragraph document, more for a real one — and Codeg runs at most 32 at once. Close the documents you're done with.

A large document, or a busy machine, can take a while before its first preview appears, because OfficeCLI renders the whole file before it answers. Codeg now waits up to **two minutes** for that, where it used to give up after eight seconds — and quitting Codeg while a preview is still starting no longer locks that file out of previews for the next five minutes.

You usually don't have to open it at all. **Auto-open preview** — the switch at the bottom of the **OfficeCLI** card, on the Office tab of [Harness Engineering](/guide/harness) → **Skill Packs**; **on by default**, and kept per device or browser — opens the live preview by itself when an agent's tools create or edit a Word, Excel or PowerPoint file, so the document appears as it's written rather than after you go looking for it.

Since **0.42.1** it follows what the agent's own tool calls point at. A document qualifies when a tool call **in the current turn** names it — a script, a command, an edit — and the file was written after that turn started. A file the agent merely read, a template it only pointed at, or a document no tool call named doesn't open, so changes from a sync client, a branch switch or another program stay closed. It's attribution by name and time, not by who wrote the file: a named document that something else modifies during the turn can still open. The file also has to sit in the folder you're looking at; hidden paths and Office's `~$` lock files are skipped. When Codeg can't tell for sure which file a command wrote, it leaves the preview closed rather than guess.

It opens a document **once** per window. A preview you close stays closed, across later turns and folder switches, and a tab you opened by hand counts as having seen the file, so closing it doesn't hand the next edit a reason to reopen it.

## Good to know

- **The files are real and yours.** They're standard Office documents in your folder — open them in Word, Excel, or PowerPoint, email them, commit them. Nothing about them is Codeg-specific.
- **On a server, install OfficeCLI on the server host.** The Office tab installs it there just the same, and the preview is streamed back to your browser through the server. If a preview there reports OfficeCLI missing, it shows a one-line `curl … | bash` install command to run on a macOS or Linux host; for a Windows host, use **Install** on the Office tab instead. In the desktop app, the same state offers **Open Harness Engineering** instead, to install it from the Office tab.
- **A desktop window bound to a remote server can't show the preview inline** — for that setup, open the file in the server's own web UI instead (the preview panel says so when it applies).
- **Minimal Linux images may be missing a system library** OfficeCLI needs (for example ICU/`libicu` on slim server images). If the engine won't start, the detection line and the preview surface an actionable hint naming what to add.
- **Manage it from the same place.** The OfficeCLI card's **Sync Skills** re-writes the skills after an update, and **Uninstall** removes the OfficeCLI binary at the official installer's location, however it got there (one installed elsewhere, through Homebrew say, stays), then turns the Office skills off for every agent and deletes them from Codeg's store. Copies changed on an agent's side are left where they are, and if that cleanup hits an error the card says so and some skills may remain.

## Next steps

- [**Skills**](/guide/skills) — how enabling a pack per agent works, and how to write your own skills.
- [**Scientific Research**](/guide/research) — the other curated domain pack, from hypothesis to write-up.
- [**The Side Panel**](/guide/side-panel#work-with-files-—-editor-diffs-and-previews) — the file tabs and preview surface these documents open in.
- [**Working with Agents**](/guide/agents) — pick and sign in the agent that will do the authoring.
