---
title: To-dos
description: Write down what needs doing and let agents work through the list — each task in its own git worktree, running in parallel, waiting for your review before it merges.
---

# To-dos

A conversation is something you sit in front of. A **task** is something you write down and walk away from.

**To-dos** is a queue of those, which agents work through on their own. Each task gets **its own copy of the code** — a git worktree beside your project — so several can run at once without touching each other or the tree you're working in. When one finishes it doesn't merge itself: it moves to a review column and waits for you. You read the diff, send it back for changes, or accept it — and only then does it land on your branch. (A folder can be told to [land reviewed tasks on its own](#let-a-folder-land-them-for-you), but that's off until you ask for it.)

<div class="light-only">

![Codeg's to-do board, with tasks moving from To do through In progress to Done](/images/tasks-light.png)

</div>

<div class="dark-only">

![Codeg's to-do board, with tasks moving from To do through In progress to Done](/images/tasks-dark.png)

</div>

## What a task is

A task is a title, a description, and the composer state to run it with — an agent, a mode, whatever options that agent takes. That's it. Codeg supplies everything else: the isolated checkout, the branch, the scheduling, and the review step at the end.

It moves through a fixed pipeline:

```text
to do → queued → setting up → running ⇄ awaiting input → to review → merging → done
```

with **failed** and **canceled** as side paths off it. Two rules hold throughout. **Done is written in exactly two places** — a merge that git confirms landed, and the [**Complete**](#review-the-result) action for a task with nothing to merge — and once written it never rolls back. And **a task never skips the review stop**: every route to done goes through it, including an automatic merge.

That's what separates a task from the two things next to it. A [conversation](/guide/conversations) is you and an agent, turn by turn, in your own working tree. An [automation](/guide/automations) is a session that fires on a clock. A task is neither: it's a unit of work with a beginning, an isolated place to happen, and an acceptance gate at the end.

## Open To-dos {#open-the-board}

**To-dos** sits in the left sidebar, under Automations. It takes over the main area the same way Automations does — the **×** on its title tab, *Back to Conversations*, returns you to your conversations, with whatever tab you had open still there — and it carries a small **count badge** when tasks are waiting on you: anything in *awaiting input*, *to review*, or *failed* — except what you've [set aside for later](#set-it-aside-for-later) or archived — so you can tell from any screen that there's something to look at.

Since **0.37.0** you don't always need the page: the side panel's **To-dos** tab shows the board of the project you're in as stacked sections, with search, the [**Updated** filter](#keep-the-board-tidy), **New task**, and every card action and dialog the board has. Dragging, the list view and task settings stay here. → [The Side Panel](/guide/side-panel#the-project-s-automations-to-dos-issues-and-pull-requests)

Its two controls live in the **window's top-right cluster**, beside the settings gear: a **view toggle** and **Task settings**. They cost nothing in width — a full-page route hides the terminal and aux-panel toggles, which would have nothing to act on, and these take the slots.

### Board or list

The **board** is four columns:

| Column | What's in it |
| ------ | ------------ |
| **To do** | Written down, not started — plus anything queued behind the concurrency limit, and anything scheduled for later |
| **In progress** | Being set up, or an agent is working on it right now |
| **Needs you** | Blocked on a question, finished and waiting for review, mid-merge, or failed |
| **Done** | Merged, or completed with nothing to merge (and, if you ask for them, canceled ones) — plus whatever you've [set aside for later](#set-it-aside-for-later), under a grey **Deferred** chip |

Every column orders **freshest first**, so whatever just moved, retried, or finished is at the top of its column rather than buried under older work.

The **list** is the same tasks as one flat, freshest-first table — **Status · Task · Location · Changes · Updated** — with a **Status** filter that speaks the four column names — a deferred task counts as *Done* there too. Its rows show every action they offer as a labelled icon button instead of hiding most of them behind an overflow menu, so the list is the faster surface once you have more tasks than fit in four columns. Your choice of view is remembered.

Cards carry the status, then a meta line reading *folder / branch · `+`/`−` line count · a relative time*. That last one is the most recent milestone the task actually reached — done or canceled, else review or failed, else started, else created. While a task is live the card also shows the **latest milestone the agent reported**, so the column tells you what's happening without opening anything — or, while the run is [waiting for the agent's background work](#when-the-agent-leaves-work-running), *Waiting for 2 background tasks to finish…* in its place. Click a card for its detail drawer — since **0.28** it slides in from the right rather than covering the board, so the column you were reading stays visible behind it. The round buttons on the right of a card are its actions.

Beside each title sits the **mark of the agent that's on it** — resolved exactly the way the run itself resolves it, so a task that never picked an agent shows the one its folder's default will actually launch, not a blank. On a board where three agents are working at once, that's the difference between reading the column and opening every card.

## Add a task

**New task** opens the editor:

- **Title** — *What needs to be done?*
- **Task description** — the full composer, the same one you use for a conversation: `@` to reference files, `/` for commands, `$` for Codex skills, the **+** menu for skills and quick messages, and **attachments**. A bug report can be a screenshot and nothing else.
- **Target** — the project folder it runs in. Only **project roots** are offered; a task can't be based on a worktree, since it creates one of its own. A task that has already run is pinned to its folder.
- **Base branch** — the branch the task starts from and lands back on. Left alone it reads **HEAD**, with the branch your project folder is on beside it, and means *the current branch when the task starts*; pick a local branch from the list to pin another. It's fixed once the task has a worktree, and a task that came from a pull request doesn't ask, since it starts from the pull request.
- **Agent and its settings** — these start out from the folder's [task settings](#task-settings). The agent is the pill above the description; since **0.37.0** its model, mode and other options sit on one **settings button** in the description box's bottom bar — the same button and panel as a [conversation's composer](/guide/conversations#start-a-session-—-the-composer) — instead of a dropdown per option, and it shows what will be saved: your pick, or else the agent's current value. For an agent with two or more [connections](/guide/connections), **Connection** is **Automatic**, by the agent's rules, or one you pick. Override one for this task and a **Reset to inherited** control appears to give it back; saving after a reset stores what the task settings say *at that moment*. When task settings name no agent, or name one that isn't available here, the picker still shows one you can run — and that one is **saved with the task**, so the agent you see is the agent that runs.

  Since **0.48.0** whatever the task is created with is **its own**: the line under the agent reads *From task settings — saved with this task*, and changing the task settings later doesn't touch tasks that already exist — only ones created afterwards. (A task from an older version is pinned the same way the next time it runs.)

  **Once a task has run**, it has a conversation, and the editor treats that conversation as the source of truth. The agent pill is locked — *This task already has a conversation — its agent can't be changed* — and the settings button is replaced by a read-only card, **This conversation's model & options**, listing each option's current value (or *Agent defaults*). To change them, **Open conversation to change** opens the task's conversation as a tab, and the next retry, follow-up or merge [continues that conversation](#say-what-kind-of-follow-up-you-mean) with whatever you picked there. The detail drawer's footer offers the same button. The exception is an older task whose agent was changed after it ran, so it no longer matches its conversation's: the agent stays locked, but the task's own model and options stay editable, and its next run starts a new conversation with them, leaving the old one as it was.

That's not only the new-task box. **Every to-do input is the full composer** — editing a task, following up on a reviewed one, leaving a note on a retry — so you can point at a file or paste an image wherever you're typing.

**Templates** hold a whole task as a blueprint: **Save current as template** stores the title seed and the captured composer state under a name, and picking one from the list reseeds the editor. Saving under a name you've used before updates that template rather than piling up copies.

Three other doors lead here:

- **From a message.** Beside the copy button on a message, **Create task from message** opens the editor over the current conversation, with the message and project filled in. Save there without leaving what you were reading; the confirmation offers **View** to open the new task.
- **From an automation, or from the agent itself.** An automation can file a task instead of starting a session, and an agent in a conversation can queue one too, if you've allowed it — since **0.43.0** with screenshots and other files attached. → [Automations](/guide/automations#choose-what-a-fire-does)
- **From a GitHub, GitLab, Gitea or CNB item.** The [Repository panel](/guide/repository) lists your issues and pull requests and hands one straight to an agent, choosing how it should be handled — fix it, plan it first, review it and fix what it finds, or only review it. Since **0.35.2** it can also create them **by itself**, scanning on a schedule or on a webhook for the items that match your rules; those tasks' timelines open with *Created by auto-processing*. Either way the task that comes out is an ordinary one on this board. → [Repository Panel](/guide/repository#let-it-pick-items-up-by-itself)

## Set it running

Nothing starts by itself unless you say so. Three ways to start one:

- **Start** on the card.
- **Drag** a to-do onto the *In progress* column — it reads *Release to start* when you're over it.
- **Schedule** it for a time — see below.

Either way the **concurrency limit** applies: tasks beyond it sit in *Queued* and start as slots free up. The limit is per folder, and defaults to **2**.

*Queued* means exactly that and nothing more — waiting for a free slot. Once a task has one, it moves to **Setting up** in the *In progress* column while its worktree is created and its init command runs, which is where a task installing dependencies for three minutes belongs. Cancel is available throughout, and it genuinely stops the install rather than leaving `pnpm install` to finish in the background.

Turn on **Process automatically** in task settings and you don't press anything at all — to-dos claim themselves as capacity appears, and the queue becomes a genuine work queue. The [Repository panel's auto-processing](/guide/repository#what-happens-to-what-it-creates) is the other standing *Start*: with its **Start right away** on, which is the default, every task it creates is queued the moment it exists.

Cards in the *To do* column also **reorder by dragging**, and that order is what the auto-processor follows. (Reordering needs a single folder selected — order is stored per folder, so a mixed-folder column has nothing to persist — and it's off while a [search](#keep-the-board-tidy) is narrowing the board, or while the **Updated** filter is set to anything but **All time**.)

### Start it at a time you pick

**Schedule** on a to-do card takes a date and a time. The task stays where it is until then, and at that moment starts **exactly as if you had pressed Start** — the folder's concurrency limit still deciding what actually launches, so a scheduled start is a request to begin, not a promise to jump the queue.

The dialog opens **empty**, so a task that was never planned never looks planned, and offers *In 1 hour*, *In 3 hours* and *Tomorrow 9:00* beside the calendar. Picking a day fills in a sensible hour — the next full hour if it's today, 09:00 otherwise — rather than leaving you with half a value that can't be saved. A card with a plan says *Scheduled to start at …*; **Clear schedule** takes it off.

Three edges worth knowing:

- **A time missed while Codeg was closed fires at the next launch** rather than being silently skipped.
- **Pressing Start yourself takes over** from the plan.
- **Cancelling a task clears its schedule**, so a later requeue can't be resurrected by a time you'd forgotten about.

## What a run actually does

The moment a task starts, before any agent is involved:

1. **A worktree is created** — directory `<project>-task-<id>`, branch `task/<id>` — pinned to the exact commit your project's HEAD was on right then, so a branch switch mid-flight can't drift it. By default it lands beside your project, and you can [send them all somewhere else](#keep-the-worktrees-somewhere-else). The worktree is reused across every later run of that task.
2. **The init command runs**, if the folder has one (`pnpm install`, say). It runs only in a *freshly created* worktree, never on a reused one, and a non-zero exit **aborts the launch** rather than letting the agent start half-installed. An install that gets interrupted — you cancelled, or Codeg quit — runs again next time for the same reason.
3. **The agent launches** in that worktree with your task description, plus a standing instruction: commit the work to the task branch and **leave nothing uncommitted** — the result is delivered from the branch's commits — do **not** merge into, rebase onto, or push the base branch, since the user lands the result after review, and finish with a short summary. (A task that only delivers a report, such as a [review-only or plan-first](/guide/repository#hand-it-over) item, is told to commit only what its instructions allow.)

From there it's a real agent session, and it produces a real conversation you can find in the sidebar under the worktree folder.

While it works, the agent has two extra tools that exist only inside a task run:

- **`task_progress`** — a one-line milestone (*"tests passing, starting cleanup"*) that lands on the card and the timeline in real time.
- **`task_complete`** — the verdict, called once at the end: **success**, **needs_review** (it works, but look at this), or **blocked** (couldn't finish, and why). Success and needs-review send the task to review; blocked marks it failed. Since **0.43.0**, on a task from an issue or pull request that comments its outcome back, it also carries the agent's [draft reply for the thread](/guide/repository#the-comment-that-goes-back).

Both show up in the task's conversation as cards. Since **0.37.0** expanding one shows the whole message or summary, formatted, with a line saying whether it was **Recorded on the work task** — where Claude Code and Codex used to show a bare `{"recorded":true}`.

::: tip These two aren't tied to the Collaboration toggles
`task_progress` and `task_complete` are injected only into task runs — through Codeg's built-in MCP companion, so not for **OpenClaw** or **Cline**, which can't receive it — and they don't depend on delegation, live feedback, or anything else in [Settings → Collaboration](/reference/settings/collaboration). And they're advisory: if the agent never calls `task_complete`, the task still settles normally when its turn ends — into review, unless the turn [ended on an agent error](#when-a-task-needs-you) — or, if the agent left work running, once that work is done (below).
:::

### Guide it while it runs {#guide-it-while-it-runs}

Since **0.52.0** you can correct a task that's **running** or **awaiting input** without cancelling it. **Guide** sends the agent more information or a correction — *"use the existing date helper"*, *"leave the migration, I'll write it"*. It's an icon button on the card (shown when you hover it) and on the list row, where it opens a dialog; in the task drawer it unfolds a box under the actions instead, and from the header of **View session** a box under the transcript, which stays open after you send. The box is the board's composer, so `@`-mentioned files and pasted screenshots go along — text is required, and an image only goes with text. A task still queued or setting up has no session to guide yet.

The guidance goes into the task's own session at once, in one of two ways:

- **Into the current turn**, with nothing interrupted, on the agents that take [Insert into current turn](/guide/conversations#talk-to-an-agent-mid-turn) — Claude Code, Codex, Pi, DeepSeek Harness on deepseek-acp 0.14.0 or newer, Devin, and a custom agent running Claude's ACP adapter, but not Antigravity — when it's at most 4,096 characters. The toast reads *Delivered into the agent's current turn*.
- **As a new turn** in every other case — any other agent, a longer text, or a moment with no turn to steer into, such as the agent sitting on a permission card. The running turn is stopped, the guidance goes out as the next prompt in the same session, and the run carries on: *Sent to the agent as a new turn — the task keeps running*. A run [waiting for background work](#when-the-agent-leaves-work-running) stops waiting and takes it as its next turn. Guidance that piles up goes out as one prompt, and an agent that had already called `task_complete` is told that its report no longer stands.

**Send** waits until the guidance has really gone out. If it can't go — the turn just ended and the task is settling into review, the task has started a new run since you wrote, or the agent didn't stop within 30 seconds — it says why under the box and keeps your text. If a turn was stopped for guidance that then couldn't go out, the run settles as if that turn had ended. Every delivered guidance is a **Guidance** entry on the task's timeline — **Guidance from your assistant** when a [personal assistant](/guide/assistants#work-it-hands-out) sent it — and one sent as a new turn heads that turn as **Guidance** in the session viewer.

**What you typed follows the task.** Unsent text is kept per task while the window stays open (images aren't), and the drawer and session viewer reopen the box when there's a draft waiting. If the task moves on before you send, the box says what changed and offers what fits now:

| The task is now | The box offers |
| --------------- | -------------- |
| On a newer run than the one you wrote for | **Send to current run** |
| Setting up a new run | Nothing yet — send it in a moment |
| Requeued and not started | **Add to next run**, as a note for that run |
| In review | **Send as follow-up**, with the [follow-up intents](#say-what-kind-of-follow-up-you-mean), starting on **Keep going** |
| Queued to merge | **Leave merge queue**, then a follow-up |
| Merging | Nothing until the merge is over |
| Failed | **Send as retry**, as the retry's note |
| Canceled | **Send as requeue**, as the requeue's note |
| Done, archived, or deleted | **Copy text** |

In the drawer, **Close** on a box the task has moved past discards what's in it.

### When the agent leaves work running {#when-the-agent-leaves-work-running}

An agent's reply isn't always the end of its work. Claude Code can leave a build or a test run going in a background shell, or a sub-agent still working, and pick the result up in a turn of its own once it's done. Until **0.45.0** a task settled the moment the reply ended, which cut that work off and kept the summary written before anyone had seen the result.

Now a run **stays open** when the agent's turn ends normally while any of these is still outstanding:

- **background work** — commands, monitors or sub-agents left running in the background — for **Claude Code** and **Grok**, and since **0.48.0** **Google Antigravity** on its native CLI, which is what Codeg runs since 0.50.0 — the agents that carry on by themselves once it finishes. Others, Codex among them, wait to be prompted, so their background terminals don't hold a run;
- a **permission request** nobody has answered yet;
- a sub-agent it [delegated](/guide/multi-agent) to, still running — whichever agent.

Normally the run settles once nothing has been running, and nothing has moved, for **15 seconds**. Its summary is then the **newest reply** — usually the agent's follow-up after reading the result — rather than the one it gave before the work finished; if the agent wrote nothing newer, it keeps the original. The wait applies to every round: first run, retry, follow-up and merge. It doesn't start if the agent had already closed the task with [`task_complete`](#what-a-run-actually-does) when its turn ended: a verdict means it's done, and whatever it left running, a dev server or a watcher, is a leftover.

While it waits, the task keeps its live status — *running*, *awaiting input* or *merging* — and the card and list row read *Waiting for 3 background tasks to finish…* (*Waiting for background work to finish…* when no background tasks are listed — a permission or a sub-agent, say). The timeline records **Waiting for background work** with the items it's waiting on, then **Background wait ended** with how it ended, how long it waited, and anything still running.

- **Stop waiting** — on the card, the row and in the drawer — settles the task now and stops whatever is still running. While **Running** or **Awaiting input**, **Cancel** still works too; a **Merging** task can't be canceled, so **Stop waiting** is its only way out.
- **A wait is capped at an hour.** `CODEG_ACP_BACKGROUND_KEEPALIVE_MAX_SECS` sets the cap in seconds, and `0` turns the wait off, so runs settle when the turn ends as they used to. → [Configuration](/getting-started/configuration#advanced-tuning)
- **A later turn that doesn't finish normally ends the wait** — stopped, refused or failed — and the run settles the way that turn ended. Losing the connection to the agent ends it early too.
- **If Codeg quits during the wait**, the task settles at the next start as its turn's end would have — to review, or failed on a *blocked* verdict — not as interrupted, since the turn itself had finished. A merge that was waiting is settled from git, as every interrupted merge is.

## When a task needs you

A task lands in **Needs you** for four different reasons, and the status on the card tells you which:

- **Awaiting input** — the agent is blocked on a permission request, a multiple-choice question, or a plan approval. Nothing progresses until you answer, and once every open request is answered the task goes back to *running* by itself. A task whose agent [delegated](/guide/multi-agent) part of the work says this too when it's the **sub-agent** that got stuck, rather than sitting at *running* while nothing happens.
- **To review** — it finished. See [below](#review-the-result).
- **Merging** — the merge is in flight. This is the one state you can't cancel. A task waiting for the slot reads **queued to merge** instead — see [below](#a-second-merge-waits-in-line).
- **Failed** — the run errored, was interrupted by a restart, or the agent reported **blocked**. Since **0.35.2** that includes a turn that **ended on an agent error** and left nothing else behind — an upstream `400` after a cut-off tool call, say, which still closes the turn as if it had finished: with no reply, no change and no verdict, the task fails and the card shows **the agent's own message**, its last 4,000 characters. It used to slide quietly into *To review*, or, for a turn that stopped some other way, say only that the agent stopped. A turn that wrote a reply, changed files or reported a verdict goes to review as before. **Retry** picks up in the same worktree, told that the previous attempt was interrupted and to carry on; you can add a **note** for that next run.

**A usage limit isn't a failure.** When every connection the task may use has run out and the reset time is known, a task that was about to start goes back to the to-do column, says *Waiting for the usage limit, continues …* and starts by itself then. One already at work waits in its conversation and goes on there. If no time is known, or the agent has no connection, the task fails with the reason, and so does a follow-up or a merge. → [While nobody is watching](/guide/connections#unattended)

**Respond** is how you unblock the first one. Since **0.42.0** it's the filled button on a waiting task's card and list row, where **Cancel** used to be — cancelling is still there, as the smaller **Cancel task** beside it. In the drawer the next-step panel turns amber, says what the agent is waiting for, and offers the same two buttons.

**Respond** opens a read-only live view of the task's agent session — and while it's read-only for *prompting*, it does render the permission dialog and the question card, so this is where you answer. The same viewer is **View session** on a running or settled task, and in the drawer's footer. The viewer streams live for a running task and shows the stored transcript for a settled one, split into the phases the task went through: **Task run**, **Retry run**, **Follow-up**, and **Merge**. It opens **nested inside the task drawer** that launched it, so backing out of the transcript returns you to the task rather than to nothing. Since **0.30.3** a file the transcript mentions opens **beside it** rather than in the workspace column the board is covering — a file badge, a Markdown link or **view diff** brings up a read-only viewer next to the messages, with **Open in workspace** one click away. → [the same panel on the canvas](/guide/canvas#a-card-is-a-real-conversation)

### Set it aside for later

Not everything in *Needs you* deserves your attention today. Since **0.36.0** a task that's **to review** or **failed** — an interrupted one included — offers **Handle later**: a clock button on the card and the list row, and an action in the drawer. The task moves to **Done** exactly as it is, under a grey **Deferred** chip whose tooltip names its real status — *Deferred · To review*, say — and it stops counting toward the badge. Nothing else changes: its status is untouched, and its worktree and session stay where they were.

Coming back is just as quick:

- **Follow up** leads on a deferred reviewed task. On the card it opens a dialog with the same four [intents](#say-what-kind-of-follow-up-you-mean) as the drawer's follow-up; send, and the task starts again straight away, the card moving to *In progress*.
- **Retry** still works on a deferred failed one.
- **Back to Needs you** takes the mark off and puts it back where it was.

Any other way of settling it — a merge, *Complete*, a push back to the forge, *Abandon*, a follow-up or a retry — clears the mark as well, and a merge that bounces lands back in *Needs you*. Two things leave a deferred task alone on purpose: [Merge automatically](#let-a-folder-land-them-for-you) skips it, and **Archive all** passes over it. A task that's *awaiting input*, *merging* or *queued to merge* doesn't offer it — a live agent or a merge in flight isn't something to put off.

### If its worktree went missing

Delete a task's checkout from disk — by hand, or from the [branch selector](/guide/git#work-in-parallel-with-worktrees) — and the task used to have nowhere left to go: a merge needs the worktree, and completing errored on the missing directory. Now it recovers instead:

- **Every card badges it**, in any status, as *Worktree removed*.
- **A reviewed card offers Complete instead of Merge**, with dialog copy that says why. A work branch still holding unlanded commits is kept, not deleted.
- **A retry or a follow-up rebuilds the checkout** from the task's recorded branch, on its original base — so committed work is picked back up rather than stranded behind a fresh, empty tree.

## Review the result

Open a reviewed task and the detail drawer lays out everything you need to judge it:

- **Result** — the summary the agent wrote when it called `task_complete`, rendered as Markdown, so its headings, lists and code read as intended. A long one folds behind **show more**. Since **0.38.0**, local Markdown images render here too, resolved against the task's working folder.
- **Changed files** — every file against the task's recorded base, with `+`/`−` counts. Click one for its diff, or **View full diff** for the lot.
- **The counters measure what *this task* did.** Since **0.28.2** they're anchored to the point an acceptance would deliver from — the pull request's head for a task triggered from one, the recorded base otherwise, moved forward to the live merge base when the branch has pulled base changes in. So a task triggered from a pull request no longer counts the pull request's own changes as its work, and a branch that merged the base in doesn't count the base's. (The list keeps the wider merge-base view, and says so inline when it's showing you the pull request's changes too.) Files the agent created but never staged count as well: `git diff` reads from the index, so brand-new files used to read as *no work at all* — the measure now runs against a throwaway copy of the index, which picks them up while leaving ignored artifacts and your real index alone.
- **Reply for the thread** — on a task from an issue or pull request, since **0.43.0**: the reply the agent drafted for the item's thread, posted when you accept the task, and editable in the dialog you accept it with. It says so when commenting is off for this task. → [The comment that goes back](/guide/repository#the-comment-that-goes-back)
- **Progress** — the task's timeline: created, status changes, the launch config actually used, init-command output, agent milestones and verdict, preflight, merge attempts, and your own actions.
- **Details** — since **0.42.1** opening with **Source**, which links the issue or pull request a task came from (every issue, for one [handling several](/guide/repository#handle-several-issues-as-one-task)); then branch, merge commit once there is one, change totals, scheduled start, and the created / started / finished timestamps. Total tokens sit in the header. Since **0.54.0**, when an [extension](/guide/extensions) created the task and said what it's about, **Source** shows that item's key and the system's name, such as *WEB-142 · Jira* — linked when the extension gave its address — and which extension created it; the task's card shows the key and name too. A task an extension created without saying what it's about shows neither.

If the folder has a **preflight command**, it runs in the worktree the moment the task reaches review — your acceptance test, as a red or green light on the card. A failure keeps the tail of its output right there, so you can see what broke without opening a terminal.

Four ways out:

- **Merge** — accept it. See [below](#merge-it).
- **Follow up** — another pass. See below.
- **Complete** — mark it done with no merge at all. Offered when the task **changed no files** — it answered a question, or verified work that was already right — so nothing has to be landed and no empty merge commit is created. You still choose whether to keep its worktree. Since **0.48.0** the counters are measured again when work lands **outside a task round** — you replied in the task's conversation from the sidebar, or another conversation committed in its worktree — so a task whose diff now holds changes to land offers **Merge** — or **Push to the pull request** (**Push to the merge request** on GitLab) for a task from a pull request — and the **Complete task** dialog no longer says nothing changed when the refreshed diff holds changes. A net-zero diff, or a missing worktree, still offers **Complete**.
- **Abandon** — drop it without merging, optionally recording **why** on the timeline. The task goes to canceled, and since **0.30.0** the dialog can take the worktree with it, so a stop that's really an abandon reclaims its disk in one gesture. The checkbox starts **unchecked** and is deliberately *not* seeded from the folder's delete-worktree default — that default is about landing finished work, whereas a canceled task can be **Requeued**, and this cleanup deletes the work branch along with the directory. Leave it unchecked and nothing is stranded either: the drawer offers the removal on its own afterwards.

Or put the decision off: **Handle later** moves it to *Done* as it is, until you're ready — see [above](#set-it-aside-for-later).

A reviewed task can also **Open pull request**, including one you created yourself without an issue — since **0.52.0** as a button beside **Merge** on the card and the list row too (**Open merge request** on GitLab and CNB, **Update pull request** or **Update merge request** once an earlier delivery left one open), and in the drawer whatever the project's remote looks like. A task opened from a pull request instead offers **Push to the pull request**, replacing local Merge. → [Deliver as a pull request](#deliver-as-a-pull-request)

### Say what kind of follow-up you mean

**Follow up** asks for an intent before it asks for text, because the same sentence means four different things:

| Intent | What it tells the agent |
| ------ | ----------------------- |
| **Rework** | Change this. The default, and what *Return* used to do |
| **Keep going** | Also do this — what's there already stays as it is |
| **Ask** | Answer the question **without touching any file** |
| **Double-check** | Look it over before I accept it |

The distinction earns its keep on **Ask**: an agent told its work was *returned* starts editing files, which is the last thing you want when you only asked what a function does. **Double-check** is the one you can send **empty** — "look it over" needs no elaboration, and making that one click is most of its value.

Either way the work continues in the same worktree and comes back to review. Codeg resumes the original session where it can, so the agent keeps its context; where the agent can't be resumed, a fresh session picks up in that same worktree with the task and your feedback replayed into it, and the timeline records the fallback.

Since **0.48.0** a retry, follow-up or merge **continues the task's conversation with that conversation's own saved settings** (when the task's agent still matches that conversation's — an [older task whose agent changed](#add-a-task) starts a new conversation with the task's settings instead) — the model, mode and options the task started with, plus anything you've changed in the conversation since — not whatever the task settings say now; an older conversation with no saved settings falls back to the task's. A fresh-session fallback starts from those same settings.

Since **0.50.1** these rounds are steadier, retries and requeues included:

- **A turn still running in the task's conversation isn't cut off.** If you're talking to the agent in the task's conversation tab when a round would start, the round fails with *the task's session is busy with a turn in its conversation* — let that turn finish, or stop it, then retry.
- **Edits made while it waited are used.** A task you edited since its last run sends its current brief, marked as edited since that run.
- **A deleted conversation is replaced.** If you deleted the task's conversation from the sidebar, the round starts a new conversation with the full task; and when the agent can't resume its session, the full task goes to the fresh one, in the same conversation.

## Deliver as a pull request {#deliver-as-a-pull-request}

Since **0.41.1**, a task in **To review** can deliver its branch to **GitHub**, **GitLab** or **Gitea/Forgejo** — and since **0.42.0** **CNB** — whether or not it started from an issue. GitLab and CNB call this a **merge request**.

1. Choose **Open pull request** — in the task details, or beside **Merge** on the card. For a task without forge provenance, Codeg resolves the repository from the project's **`origin`**, read afresh each time the dialog opens. Configure a matching account in [Settings → Version Control](/reference/settings/version-control) first; an unsupported origin cannot receive a request. Since **0.52.0**, when the origin can't take one, the dialog shows only what's wrong and how to fix it — [below](#when-the-remote-can-t-take-a-pull-request).
2. Check the repository and base branch, enter the title, and optionally select **Open as a draft**. Since **0.52.0** there's a **Pull request description** box too (**Merge request description** on GitLab and CNB), and an agent can [write both for you](#let-an-agent-write-the-title-and-description). Issue-linked tasks include the closing reference automatically; ordinary tasks need no issue. A task handling [several issues](/guide/repository#handle-several-issues-as-one-task) lists them under **Closes when merged**: untick any the work doesn't resolve, and it's referenced instead. That list is fixed once the first delivery starts.
3. Choose whether to **Mark the task as done after delivering**, **on by default**. Turn it off to leave the task in review and keep its worktree for another round.
4. Push the branch and open the request. The request link stays in the task details. After a follow-up, **Update pull request** pushes the new commits to the **same request**.

**Files the agent left uncommitted** go along since **0.44.0** — before, delivery refused a dirty worktree outright. When there are any, the dialog says how many and that they're committed to the task branch first, then pushed with the rest. **Files to commit** unfolds the list, with each file's status letter, and a **Commit message** box is seeded with the task's title; it can't be left empty. The button reads **Commit, push and open** — **Commit and push** for **Update pull request** and **Push to the pull request** — in place of **Push and open** or **Push**. The commit is made after the initial checks and before the push, and nothing is pushed if it fails: a commit hook that refuses, say, is reported with git's reason. A later check can still stop the push after the commit is made: if the pull request was closed in the meantime, the new commit stays on the local task branch and nothing is pushed. When there are files to commit, a worktree that has been switched off its task branch is refused, since its changes wouldn't be part of the delivery. If you'd rather the agent committed them, cancel and send the task back for another round.

For a task created from an existing pull request, **Push to the pull request** updates its head branch, including a fork when you have permission. A push with no new work is refused and points to **Complete** instead. Delivery uses git and forge APIs directly; it does not launch a merge agent.

**Delete the worktree after delivering** is available only when marking the task done. It starts from the folder's cleanup default. A cleanup failure leaves a retry action and does not undo a successful push. For issue-linked delivery, see the [matching and writeback rules](/guide/repository#take-the-result-back). On a task from an issue or pull request, the **Merge task**, **Complete** and delivery dialogs also show the [comment that goes back](/guide/repository#the-comment-that-goes-back) — the agent's draft, editable, or off — and a delivery that keeps the task in review posts no comment yet.

### The description {#the-pull-request-description}

What you write in the description box comes first. Codeg adds to it: the closing references — `Closes #N` for each issue it closes, `Related to #…` for those you unticked — then a rule and a line saying a Codeg work task prepared it — for a task made from issues, naming them and reminding reviewers to check the diff, since the task ran on issue text written by someone else. A task whose extension said what it's about ends it with that item, such as `Source: Jira [WEB-142](…)`. Left empty, only what Codeg adds is posted. **Preview the full description** unfolds exactly what will be posted. The description is capped at 20,000 characters and the title at 240, on one line.

### Let an agent write the title and description {#let-an-agent-write-the-title-and-description}

Since **0.52.0**, when the delivery **opens a new** pull request, a **✨** button beside the title has an agent write the title and the description. It isn't offered when pushing to a pull request the task came from, or updating one an earlier delivery opened. It reads:

- the task and its brief, the issues it came from and, by default, their latest comments, read with the task's account — up to 10 per issue;
- how its rounds went — the last six of the agent's verdicts and your follow-ups, taken together — and its latest result;
- the branch's commits and its diff, including the files the delivery will commit first;
- your repository's pull request template, if one is **committed** — `.github/pull_request_template.md` and its usual variants, `docs/` and the repository root, the first file in `.github/PULL_REQUEST_TEMPLATE/`, `.gitlab/merge_request_templates/Default.md`, or `.gitea/pull_request_template.md` — which it fills in. With none, it writes a summary, the changes, how they were verified and notes.

Anything already in the boxes is passed along as a hint; if you've edited them, it asks before replacing them. The agent is asked for a title in your repository's commit style, in the imperative, up to 72 characters, and for text in the language your instructions ask for, otherwise the issue's or the task's. It's told to leave closing keywords out — Codeg adds those — and Codeg drops any line of closing references the agent writes anyway; check the text for an inline *fixes #N* before you deliver, since the forge acts on that too. When it's too much to read, the diff is shortened first, then older comments and rounds are dropped, and the line under the boxes says so beside **Written by** *agent*. While it writes, the button shows the seconds and stops it; closing the dialog stops it too. What it wrote stays in the dialog if you close and reopen it, until the task runs again or the window reloads. Nothing is posted until you deliver.

It runs in a separate one-off session with no tools, which never appears in your conversation list. If it fails — no changes to describe, no agent to write it, an answer with no title — the toast has **Settings**.

**⚙** beside **✨** opens **Pull request text generation**, built like the [commit message settings](/guide/git#generate-a-commit-message) but saved separately:

| Setting | Default | What it does |
| ------- | ------- | ------------ |
| **Scope** | The project's own settings if it has any, otherwise **All folders** | **All folders (global defaults)**, or one folder, whose **Configuration** is **Global defaults** (follows them) or **Custom** (its own settings, replacing the global ones whole). A worktree follows its repository |
| **Use a specific agent** | Off | Off, the agent the task ran with writes it, with the same model and options but its default mode; else the folder's default agent. On, the agent and options you pick here |
| **Read the issues' comments** | On | For a task made from issues, also read their latest comments from the forge |
| **Generate when the dialog opens** | Off | Write them as soon as a delivery dialog that opens a pull request appears with an empty description |
| **Instructions** | Empty | Added to every request and followed over the built-in rules, the template included — *"Write in Chinese. Put the ticket number in the title."* Only the first 4,000 characters are used |

### When the remote can't take a pull request {#when-the-remote-can-t-take-a-pull-request}

For a task that didn't come from an issue or a pull request and hasn't been delivered yet, the dialog checks the project's `origin` first. Since **0.52.0**, if it can't take a pull request, the dialog shows only the problem and numbered steps, with **Check again**:

- **No origin** — the steps give `git remote add origin <repository-url>` to copy, or `git remote set-url origin <repository-url>` for an origin that points elsewhere.
- **A host Codeg doesn't recognise** — if it's a self-hosted forge, add an account for it: **Open Version Control settings**. (The message names GitHub, GitLab and Gitea; a CNB account works too.)
- **The remote couldn't be read** — check that the project folder is still there and git works.

It checks again by itself when you come back to the window.

## Merge it

The merge is done **by the agent, in its own session** — which is what lets it resolve conflicts instead of handing them to you. The **Merge task** dialog asks three things:

- **Commit message** — **Let the agent write the commit message** is ticked by default, and the agent composes a Conventional Commits line from what actually changed. Untick it to write your own; the box is seeded with the task's title.
- **Extra instructions** *(optional)* — the landing is performed by an agent, so you can direct it: *"prefer this branch's side on any conflict"*, *"update the changelog on the way"*. Left empty it changes nothing. What you write is parked **with the merge**, so one that [waited its turn in the queue](#a-second-merge-waits-in-line) lands under the same directions you queued it with rather than losing them. It's read before the closing rules, which is deliberate — the last word still belongs to the rules that forbid pushing or self-deletion.
- **Delete worktree after merge** — seeded from the folder's task settings. Since **0.48.0** the merge agent is told which you chose, so its summary doesn't describe a worktree that's about to go as kept, or the other way round; removing it is still Codeg's job, not the agent's.

The **strategy** isn't asked here — it's read from the folder's [task settings](#task-settings) when the merge starts. **Combine into one commit** (squash; the default) lands the whole task as a single history entry, while **Keep full history** keeps every commit the task made plus a merge entry. If you want the other one, change it there before you merge.

Then the agent commits anything uncommitted on the task branch, merges the base branch *into* the worktree and resolves every conflict there, and only then lands the result on the base branch in your project folder.

Codeg doesn't take the agent's word for any of it. When the turn ends it checks **git truth** — did the base branch's HEAD actually move, and does it actually contain the work? If not, the task goes **back to review** with the reason, and any half-finished merge is cleaned out of your project folder.

::: warning What the merge needs from your project folder
The merge lands in the folder you're working in, so it checks first: the folder must be **on the base branch**, with **nothing staged**. If either fails you get a plain message saying which, and nothing is touched.
:::

### A second merge waits in line

Only **one merge per project runs at a time** — they all land on the same base branch, so they can't overlap. Accepting a second reviewed task while another is mid-merge used to be refused outright; now it **takes a place in the queue** and starts on its own the moment the slot frees.

- The card and the row read **queued to merge**, with **where it sits in line**, and offer a way **out of the queue**.
- **Submitting again updates the queued merge** — a different commit message, a different worktree choice — rather than adding a second entry, and it keeps its place.
- **Withdrawing actually withdraws it.** A merge you took out of the queue can't be landed by a sweep still working from an older view of the board.
- Your queue **drains ahead of automatic merges**, so a merge you asked for by hand is never stuck behind the folder's own housekeeping.

### Let a folder land them for you

**Merge automatically**, in the folder's Merge settings, does exactly what pressing **Merge** would — same agent-authored commit message, same per-stage prompts, same worktree cleanup default. A folder with it on drains its review column on its own, oldest first, one merge at a time.

What it deliberately won't do is push through a problem:

- **A red or still-pending preflight waits for you.** Only a green light qualifies; without a preflight command there's no gate at all.
- **A task that changed nothing is left alone** — that's *Complete*'s territory, and it's your call.
- **A missing worktree is left alone**, for the same reason.
- **A task you set aside with Handle later is left alone** until you bring it back.
- **A task someone is working in is skipped.** Since **0.48.0**, if a turn is running in the task's session or in its worktree — you're following up in its conversation, say — the sweep passes over it and carries on with the next task, rather than merging under you or stopping there. A task that got busy between the check and the merge starting is skipped the same way.
- **A task you delivered to a pull request and kept in review is left alone.** Its work lands through the pull request.
- **A failure banners the card and stops.** It is **never retried unattended** — a merge that failed once would only fail in a loop, so the row waits for a human and the sweep moves on.

## Task settings

The **Task settings** dialog (the sliders icon in the top-right cluster) has a **Scope** switch: **All folders (global defaults)**, or one folder in particular. A folder either **follows the global defaults** — changes there apply here automatically — or has **Custom** settings of its own, and switching to Custom starts from whatever applies today.

Below that, four tabs — one decision each:

| Tab | Setting | What it does |
| --- | ------- | ------------ |
| **General** | **Default agent** | The agent new tasks in this folder are created with, unless a task overrides it — with its model, mode and options on the same settings button as the composer. Since **0.48.0** a change here applies only to tasks created afterwards |
| | **Process automatically** | To-dos start on their own, up to the concurrency limit |
| | **Max concurrent tasks** | How many run at once, per folder. Default **2**; `0` = unlimited |
| **Merge** | **Default merge strategy** | Squash or full history, offered as two side-by-side choices. Read when a merge starts — the merge dialog doesn't ask |
| | **Merge automatically** | Land reviewed tasks without a click — see [above](#let-a-folder-land-them-for-you) |
| | **Delete the worktree after merging** | Pre-ticks that box in the merge dialog; you can still change it there |
| **Worktree** | **Worktree location** | Where new task worktrees are created — see [below](#keep-the-worktrees-somewhere-else) |
| | **Worktree init command** | Runs inside a freshly created worktree before the agent starts |
| | **Preflight command** | Runs in the worktree when a task reaches review — the acceptance light |
| **Prompts** | Per-stage instructions | See below |

Merge and Worktree were one **Workflow** tab until 0.26 — they answer different questions (how a finished task lands, versus where its work happens) and they're separate now. Nothing moved in what's stored, and an edit **survives switching tabs**, so you can fill in three of them and save once.

### Keep the worktrees somewhere else

By default a task's worktree is created **right beside the project folder**, as a sibling directory. That's the least surprising place for it, but it does mean a folder full of projects grows a `myapp-task-7` next to `myapp`.

**Worktree location** on the Worktree tab takes a directory to put them in instead — one `<repo>-task-<id>` per task under it, picked with the OS dialog or the in-app browser. `~` is your home directory, and a **relative path resolves against the project folder**. Set it globally to collect every project's task worktrees in one place — `~/codeg-worktrees` — or per folder for the one repo where the sibling layout is in the way.

Leave it **empty** and nothing changes: worktrees keep landing beside the project. Changing it is forward-looking, too — **worktrees already on disk stay exactly where they are**, since a task reuses the checkout it was given.

### Compact before a resumed round

A task that comes back for a second, third and fourth round is refilling the same context window each time, and the round that finally runs out of room is the one you cared about. Since **0.30.0** a task can compact itself first.

Two settings: an **auto-compact threshold** as a percentage — how full the context has to be before it's worth doing — with **0** meaning off, and an optional **compact command** if your agent's is not the obvious one.

When a **retry, follow-up or merge** round resumes a session that's at or above the threshold, the engine sends the compact command, waits for that turn to finish, and only then sends the round's own message. **A fresh session is never compacted** — there is nothing there to compact. The occupancy it read going in is recorded on the task's timeline, and the figure afterwards joins it whenever the live session reports one, so you can see whether the threshold you picked is doing anything.

The command is resolved per agent, most specific first: your setting, then a compaction verb the session itself advertises, then a built-in default. Setting it is only necessary for an agent whose compaction isn't discoverable.

### Add your own instructions per stage

Every launch already carries a built-in prompt — the task itself, the worktree rules, and for a merge the exact git steps. The **Prompts** tab is where you add to it: pick a stage, write what your project needs, and your text is **appended** to Codeg's own wording under an *Additional instructions* heading. It refines the built-ins; it never replaces them, so you don't need to restate any of it.

Five stages, each with its own example placeholder, and a dot on the ones that already carry text:

| Stage | Sent when |
| ----- | --------- |
| **All stages** | Every prompt the agent receives, the merge run included |
| **Task run** | A task runs for the first time |
| **Retry run** | An interrupted or failed task is picked up again |
| **Follow-up** | You send a reviewed task back — rework, extra work, or a self-check |
| **Merge** | The agent lands the task onto the base branch |

The split earns its keep because what belongs in one stage is nothing like what belongs in another. *All stages* is the place for house rules — *"follow the conventions in AGENTS.md; keep the final summary to two sentences."* **Follow-up** is where you'd write *"address every point in the feedback; don't refactor anything unrelated."* **Merge** is where *"write the landing commit message in English; call out any conflict you resolved by hand"* actually applies, and nowhere else.

## Keep the board tidy

- **Search** with the **Search tasks** box in the toolbar — since **0.35.2**, on the board and the list alike. It filters as you type, ignores case, and wants **every word** you type to match somewhere: the title, the branches, the folder, the agent, and either the description or, for a task from the [Repository panel](/guide/repository), its repository, item number, item title and URL. **`#12`** is exact — the task numbered 12, or one made from issue or pull request 12, including a task that handles it together with other issues — while a bare `12` also finds #112. Columns with nothing left say **No matches**, the list offers **Clear search**, Escape clears it too, and the box starts empty each time you open To-dos.
- **Filter by folder** with the dropdown, by status in list view, and by visibility with the **Filter** menu: **Show canceled** (on by default) and **Show archived** (off). The filter button badges itself when you've moved away from those defaults.
- **Filter by when it last moved** with the clock pill beside **Filter** (tooltip **Updated**; it shows the range you picked), since **0.46.0**: **Last 24 hours**, **Last 7 days**, **Last 30 days** or **All time**, the default. The windows roll back from now over each task's *updated* time, the same time both views sort by. The choice is remembered and **shared with the side panel's To-dos tab**, so narrowing one narrows the other. Empty columns say **No matches**, and an empty list offers **All time** to clear it. Dragging to reorder needs **All time**, and the sidebar's count badge ignores the filter.
- **The folder picker searches.** It's the same list the new-conversation composer uses — a search box, and one row per folder reading *alias [ name ]* over its full path. Typing matches the alias, the real directory name **and** the path, so two folders you've aliased alike are still tellable apart, and a folder you know only by its on-disk name is still findable. The task editor's target folder and the settings scope picker use it too.
- **Archive** takes a task off the board without deleting it, once it's reached an end — done, failed, or canceled; **Archive all** clears everything the Done column is currently showing, apart from deferred tasks, which wait for you to deal with them. An archived card offers exactly one action — **Unarchive**.
- **Requeue** puts a canceled task back in *To do*, reusing its worktree — with an optional note about what should change this time. Since **0.50.1**, a task that already ran also asks for the **Session for the next run**: **Continue the canceled session** (the default), so a run you stopped to add something keeps all its context, or **Start over in a new session**.
- **Delete** removes a task entirely, cancelling an active run first, with an opt-in checkbox to **also delete its worktree**.
- **Delete worktree** — a glyph-only button in the detail drawer's bottom bar, immediately left of delete. Merging, completing and — since **0.28.2** — delivering to a pull request all *offer* to take the worktree along, and all let you say no, so a finished task can end up holding a checkout nobody will open again. This reclaims that disk **without touching the task**: the directory and its work branch go, the card stays on the board, and its conversation is re-parented to the project folder. It's confirmed first, and it only appears when there's something to remove and no failed cleanup is already showing its own retry.
- If a worktree can't be removed — something has it open, a lock file is held — the card says **Cleanup failed** or **Worktree kept** and offers **Retry cleanup**. Nothing is silently left behind.
- **A worktree holding uncommitted changes is not removed.** Since **0.30.0** the removal is refused outright rather than forced, because forcing it takes that work with it and there is nowhere to get it back from. Commit it, or throw it away deliberately, and then remove the worktree.

## Good to know

- **Tasks are project-scoped.** They run from a project root, never a worktree, and a task's board is the folder's board.
- **Every task is a full agent session.** Its own token cost, its own transcript, its own entry in your history. Running four at once costs four sessions' worth. → [Token Usage](/guide/token-usage)
- **It works on a server too.** The task engine runs in the desktop app and in [`codeg-server`](/getting-started/deployment) alike — one engine per data directory, so a desktop app and a server sharing one directory won't both drive the board.
- **A restart doesn't lose work.** Tasks running when Codeg quits come back marked *interrupted*, and **Retry** continues in the same worktree — which still has everything the agent had done. The exception is a run that was only [waiting for background work](#when-the-agent-leaves-work-running): its turn had finished, so it settles as that turn would have.
- **A retry starts from a clean slate.** It no longer carries the result the previous run reported about itself.
- **Deleting a worktree doesn't delete its conversations.** They're re-parented to the project folder, and Codeg remembers where they originally ran so their history still resolves.
- **The base is pinned at creation.** A task diffs against the commit its worktree branched from, not against wherever your branch has drifted to since — which is why the merge step brings the base *in* first.
- **A task from a repository item never merges itself into your checkout.** Its prompt carries text written by whoever opened the issue, so it's barred from the folder's unattended sweep as a **rule**, not a setting you could switch off. An issue-sourced task still merges on your click; one that came from a **pull request** can't be merged locally at all, and offers *Push to the pull request* instead. → [Repository Panel](/guide/repository#the-rules-that-do-not-bend)
- **Neither does a task an extension created.** Its prompt may carry text from another system just as well, so **Merge automatically** passes it over, by the same rule; you can still merge it by hand. To delivery it's an ordinary task: it opens a pull request like any other.
- **A pull request a task delivered can be merged on the forge, once you have a personal assistant.** That rule is about the board's local merge. Since **0.49.0**, once a [personal assistant](/guide/assistants) is set up, the assistants watch the pull requests board tasks deliver — yours, an assistant's, and those from issues and pull requests alike, including someone else's pull request you pushed a fix onto. Their first scan quietly picks up the deliveries of tasks done in the previous 14 days (their status then raises no card; they're acted on once they next change); later scans also pick up a task that delivers and stays in review. They start up to **three** fix rounds per pull request, failing checks and conflicts counted together — a follow-up on an assistant's task still in review, or a new task on the pull request once the original has settled; a task of yours kept in review is left for you to continue — and try to push the accepted fix. Once the checks pass and the forge reports the pull request mergeable, they can **merge it on the forge**. The merge is refused while its checks can't be read, or only partly, and — when the task required the assistant's acceptance — if the pull request's head is no longer the commit that was accepted and delivered. A pull request with no checks configured counts as passing, and the repository's branch protection still applies. On **CNB**, which shows no checks, a merge always waits for your approval. These are switches in **Assistant preferences** → [**Dispatch & automation**](/guide/assistant-preferences#dispatch-automation). Since **0.50.0** fix rounds, merges, comments on the forge and closing issues **ask you first by default**, on a card; with **Merging pull requests** → **Merge when its checks pass**, a green pull request is merged on the forge without you. → [Pull requests](/guide/assistants#pull-requests)

## Next steps

- [**Repository Panel**](/guide/repository) — turn a GitHub, GitLab, Gitea or CNB issue or pull request into one of these tasks, by hand or by rule, and send the result back.
- [**Git & Worktrees**](/guide/git#work-in-parallel-with-worktrees) — the worktree machinery a task is built on, and how to manage the ones it leaves.
- [**Automations**](/guide/automations#choose-what-a-fire-does) — fire on a schedule and file a to-do instead of a session.
- [**Working with Agents**](/guide/agents) — the agents, modes, and options a task replays.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — the other way to run work in parallel: one agent delegating inside a single conversation.
