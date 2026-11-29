---
title: Personal Assistants
description: Personal assistants (Beta, since 0.49.0) — a primary assistant and the work assistants you create, each with a brain, an agent for its work, a face, a persona and memory. Chat with them, @-mention them in any conversation, and know exactly what they do on their own, what waits for your approval — merging pull requests included — and how to change either.
---

# Personal Assistants

Since **0.49.0** Codeg has **personal assistants**, marked **Beta**: long-lived assistants you talk to on a page of their own, listed in the **Assistants** section at the top of the workspace sidebar. There is always one **primary assistant**, which you set up once, and as many **work assistants** as you create. Each runs on two agents of its own — a **brain** it talks and thinks on, in a working directory that holds its persona, rules and memory, and an **agent for its work**, which runs whatever it hands out or is `@`-mentioned for — and has a face and a persona. You chat with one on its page, `@`-mention any of them in an ordinary conversation, and they hand work to each other.

::: warning What the assistants do on their own once the primary is set up
Nothing below happens until you [set up the primary assistant](#set-up-the-primary-assistant). From then on, at the default **Automation level** (**Standard**), Codeg and the assistants do all of this **without asking you first**:

- **Pull requests are watched.** Every pull request a [board task](/guide/tasks) delivers from then on is watched, and so is one from a task finished as done in the 14 days before — your own tasks and tasks made from [repository issues and pull requests](/guide/repository) included, not only work an assistant handed out. → [Pull requests](#pull-requests)
- **Reviewers' feedback is handed to the task**: a review asking for changes, or a line comment, from someone who can write to the repository; a comment from someone who can't is judged by the assistant.
- **Agents' questions and plan reviews are answered for you.** When a session an assistant handed out asks a question, or wants its plan approved — Claude Code's plan mode, Codex's plan review — the assistant answers, and passes it to you when it's unsure or leaves it unanswered. A question marked as asking for a secret still comes to you, and other permission prompts are handled as in any session.
- **Work goes out and is followed up:** work handed out without a confirmation, follow-ups and retries, work a restart interrupted retried (twice), plans started as soon as they're laid out, routines' work handed out, messages between assistants sent.
- **Memory is tidied at night, and learned process skills are turned on**, each with an undo on its card afterwards. Settings you ask for in chat are changed at once, also with an undo.

**What asks you first.** Since **0.50.0**, **Standard** puts everything an assistant would do on a forge behind a card: **Merging pull requests**, **Comments on a forge** and **Closing issues** wait on an **approval card**, and a watched PR whose **checks failed** or that **conflicts** waits on its own card for **Fix it** or **Merge the base in**. Before 0.50.0 all five ran on their own — merging a green pull request included. A value you'd already saved stays as it was, so if you used the assistants on 0.49.0, check these items under **Assistant preferences** → **Dispatch & automation**.

**To let them merge and fix on their own**, set **Merging pull requests** to **Merge when its checks pass**, and **A watched PR's checks failed** and **A watched PR conflicts** to **Fix it automatically** and **Resolve it automatically**. Codeg then tries to merge a watched PR once it's out of draft, the forge says it can be merged, every check has finished and none has failed (one allowed to fail aside), and — for checked work an assistant handed out, with **Automatic acceptance** on — it's still on the commit that was accepted and delivered. **A pull request with no checks at all counts as green.** Required reviews are left to the repository's branch protection. For a task made from a pull request, the PR merged is that source PR — possibly someone else's, with your fix pushed onto it. On **CNB** a merge always waits for your approval. Failed checks and conflicts get up to **3** rounds of fixes — except on your own task still in review, which is left to you — and Codeg tries to push each fix to the PR once it's accepted.

**To have the rest come to you as cards too**, pick **Ask me more** under **Automation level**. On top of the forge items above, that sets **Review feedback from those who can write** and **Comments from those who can't write** to **Ask me first (on its card)**; **Sending work back after its check** to **Ask me first (on the acceptance card)**; **Work routines hand out** to **Ask me first each time (confirm card)**; **Follow-ups and retries of their dispatches**, **Work a restart interrupted** and **Messages to other assistants** to **Ask me first**; **Plans** to **Show me first (start on my Start)** and **Tidy-ups and process skills** to **Show me first (a draft card, applied when I say)**; **Questions from the sessions they handed out** and **Plan approvals from the sessions they handed out** to **Always ask me**; **Confirm before dispatching** to **Code changes first**; and **Changes you ask for in chat** to **Show me first**. → [Assistant Preferences](/guide/assistant-preferences#dispatch-automation)

**Proactive** set to Off does **not** stop any of this, nor does hiding or muting an assistant. Switching everything off on the first-run **What I'll do on my own** card stops only part of it — questions and plan approvals come to you, follow-ups and interrupted work wait for you, failed checks are only reported, and automatic acceptance goes off — but it has no merge or conflict switch, and with acceptance off a green PR you've let them merge can be merged whatever commit it's on. For merges, use **Merging pull requests**. The primary assistant can't be deleted, so these settings are how you take things back. To stop one pull request being watched, press **Stop watching** on one of its open cards in the assistant's conversation (not a merged, closed or review-feedback one).
:::

## What they are {#what-they-are}

- **The primary assistant** is the one you set up first. It can't be deleted, hidden, pinned, grouped or copied. Its **About you** file (`USER.md`) is the one profile every assistant shares, and the account-wide [preferences](/guide/assistant-preferences) live with it. It writes the morning brief, receives work a deleted assistant handed over, and is the assistant that runs [message checks](#have-the-assistant-check-a-reply).
- **Work assistants** are the ones you create — or copy, or that an assistant creates when you ask it to (with an **Undo** card), or suggests (a card you accept with **Make it**). A new one's brain starts as a copy of the primary's, so you can only add one once the primary exists. Names are up to 40 characters; Codeg doesn't check them for uniqueness or cap how many you have.
- **The brain** is the agent it talks and thinks on, in its own working directory. That agent has to take Codeg's MCP tools: among the built-ins, **OpenClaw**, **Pi** and **Cline** can't be a brain. The pickers still list them, and saving says so.
- **The agent for its work** runs everything it hands out and every delegation it's `@`-mentioned for, with its options and its **standing instructions for its work**. The brain doesn't read those instructions. Any agent you can run can be a work agent.
- **Persona and memory.** `SOUL.md` is who it is and how it speaks; `AGENTS.md` holds rules it must follow; `MEMORY.md` and the entries under `memory/` are what it remembers. The first paragraph of its persona is what other agents see of it: the `@` panel shows it under the name, and a delegating agent reads it to decide who does what.

There's no switch that turns the feature off. The sidebar section is always there; until you set up the primary, no assistant does anything on its own — though one [converted from an older preset](#upgrading-from-0-48-or-earlier) can still be `@`-mentioned. The quick-actions row **Personal agent** (*Beta*) in the [SRN account menu](/guide/workspace#your-srn-account-and-the-menu-beside-it) also opens the page.

## Set up the primary assistant {#set-up-the-primary-assistant}

Click **Set up the primary assistant** at the top of the sidebar's **Assistants** section.

1. **Its face and name.** Click the face to [change it](#its-face). Type a name, or press the die (**Pick a name for me**). Left empty, it's called *Personal agent*.
2. **Agent for its brain.** A tile for each enabled agent, installed ones first; one that isn't installed is dimmed and can't be picked. Then a value for every one of that agent's options, the model first — the hint counts what's still to pick.
3. **Agent for its work.** **Same as the brain** (the default) copies the brain's agent and every option once; after that the two are separate. **Pick another** lets you choose a different agent and its options.
4. **Chat with your agent** saves it and opens its conversation.

Once its brain is picked, its conversation opens with a few cards of its own, one after another: what it should call you, which projects it watches (with **Find one now** for one thing it can help with right away), and **What I'll do on my own** — ten switches for telling you when something needs you, the morning brief, the wrap-up, answering and approving for the sessions it hands out, follow-ups and retries, fixing watched pull requests that go red, checking code work it hands out, retrying work a restart cut off, and learning your hours. All are on but fixing pull requests that go red, which since **0.50.0** starts off, following **A watched PR's checks failed**. **Adjust preferences** opens the full [preferences](/guide/assistant-preferences).

## Create a work assistant {#create-one}

Press **+** (**New assistant**) on the sidebar section's head, or **+ New assistant** at the foot of the switcher on the page's title. The dialog asks for:

- **Name**, up to 40 characters.
- **Persona** (optional, up to 1,000 characters) — a line or two on who it is and what work to give it. Left empty, it introduces itself first and fills its persona in from what you tell it and the work it does.
- **Agent for its work** — **Same as the brain** or **Pick another**. Its brain is a copy of the primary's.

**Create** opens its conversation. It introduces itself once — and, if you left **Persona** blank, follows that with a card asking what you'd most like help with. Its standing instructions, and a brain other than the primary's, are set on [its page](#its-page).

**Copy…** on a work assistant's right-click menu makes *Name (copy)* with the same brain, work agent, standing instructions, persona, rules, settings and **Notify me** switch — not its memory, its sessions or its routines.

## Its page {#its-page}

**View details**, on its right-click menu or the **⋯** by its face on the side panel, opens its page: its face, its name (rename it in place), its role and brain, what it's doing now, **Chat with it**, and four tabs.

- **Identity & brain.** **Agent for its brain**, with its **Model and options**. Switching to another agent starts a new session with your next message; Codeg hands the new session the timeline rather than resuming an old one. **Agent for its work** — a warning appears if that agent isn't installed or is turned off. **Standing instructions for its work**, up to 20,000 characters: sent along every time it starts a work session, whether it handed the work out or was `@`-mentioned. **Save** applies this tab. Changing the brain never changes the work agent, or the other way round.
- **Persona & memory.** Its files, grouped: **Persona** (`SOUL.md`) and **Rules** (`AGENTS.md`), which are yours to write; **About you** (`USER.md`, the primary's only), which the assistant keeps; **Memory** — the `MEMORY.md` index and each entry, typed **Lesson**, **Fact** or **Reference**; and **Process skills**. A new session is handed the persona, rules, profile and the head of the memory index — at most its first 200 lines and 25 KiB — each cut to fit the **Handoff card budget** (a work assistant's copy of your profile has its own 4,000-character cap); the brain reads the rest of a file when it needs it. Edit a file and **Save file**; delete an entry and its index line goes with it. A file can be up to 512 KiB.
- **Notifications.** **Notify me** (on) — when it finishes something or waits for you. **Mute** (off) — no system notifications from it, though what it says still counts as unread. **Hide** (off, work assistants only) — it runs as ever, but never notifies you, stays off the roster and out of the badge. Your reminders come through all three.
- **Advanced**, each saved as you change it:

| Setting | Default | What it does |
| ------- | ------- | ------------ |
| **Auto-compact threshold** | 50 % | Before a message is delivered, Codeg compacts the brain's session at or above this share of its context. 0 is off; keep it below the agent's own trigger. If compacting doesn't help twice in a row, auto-compaction pauses for that session |
| **Compact command** | Empty | The agent's own command (`/compact`, `/compress`…) unless you set one. Cleared when the brain switches agent |
| **Dispatched conversations at once** | 3 | Chats and work sessions it runs at the same time (0–64, 0 = no limit). Board tasks follow the board's own limit |
| **Handoff card budget** | 32,000 characters | How much a new session is handed of what came before (4,000–200,000) |
| **Built-in skill** | On | Installs Codeg's `codeg-personal-agent` skill into its working directory |
| **Working directory** | In the data directory | Where its persona, rules and memory live, under git. **Move** starts a new session and leaves the old directory as it is. A directory you pick must be empty or already an assistant's |

### Its face {#its-face}

Click a face (**Edit avatar**) — on the setup screen, in the new-assistant dialog, at the head of its page or of the side panel. **Models**: one of 13 shapes in one of 11 colours, applied at once. **Text**: the name's first letter, or a character or emoji you type (**Use it**). **Upload**: drag, paste or choose a picture, then drag and zoom it in the round frame and **Set avatar**. **Reset** goes back to its default face. The face moves with its state — thinking, working, waiting for you, just done, something failed, asleep — and its colour tints your bubbles in its conversation. Card buttons use neutral colours: since **0.50.0** the **Assistant accent colour** setting under **Settings → Appearance** is gone. With a [workspace background image](/reference/settings/appearance) set, the conversation's cards are see-through.

## Talk to one {#talk-to-one}

Click an assistant in the sidebar. Its page shows its **timeline**, and the brain runs underneath as a series of agent sessions in its working directory, which never appear in the sidebar's conversation lists. A new session starts only when you switch its brain, move its directory, change how it's launched, ask for one, when the old one can't be resumed, or after its context overflowed.

- **The timeline** loads earlier messages by itself as you scroll near the top (since **0.50.1**); **Load earlier** shows only to retry a load that failed. Clicking a Markdown image opens it at full size, and local images show.
- **The composer** says *Message Name…*. While it's busy, what you send is queued behind the reply in progress (**Queue**). `@` offers your other assistants, passed to the brain as a teammate to involve. Since **0.50.0** what you've typed — pasted images and attachments too — stays as a draft when you leave the page or switch assistants, and is dropped once sent.
- **The title** carries its face and name — click for **Switch assistant** — and a status word: **Idle**, **Replying…**, **Tidying its context…**, **Waiting for you**, **Runs in another process (read-only)**. Click the word for its status: agent, model, session and why it started, connection, context used, compactions, what's waiting, its dispatched conversations running and queued, and its working directory. **Search history** searches every assistant's timeline, and by default your other conversations and board tasks too.
- **The window's buttons** add **Personal agent settings**, which opens the [Assistant preferences](/guide/assistant-preferences), and the side-panel toggle.
- **The ⋯ by its face** on the side panel: **View details**, **View the session underneath** (the live transcript in a drawer), **Compact the context** (or **Stop the reply** / **Stop compacting** while one runs), **Start a new session…** — its persona, memory and open matters carry over, and the conversation stays — and **Stop everything**: the reply, the work it handed out, and messages nobody has started on.
- **The side panel** has four tabs: **Activity**, **Output**, **Workspace** (a card for each piece of work it has running, with **View session** to open it) and **Stats** (its daily conversation, dispatches and tokens, its own and its handed-out work's, and its context over time; tokens after a usage sync). It keeps the width you drag it to.

On the assistants page, **⌘1** to **⌘9** (**Ctrl** on Windows and Linux) open the assistant at that position — 1 is the primary — and **⌥↑** / **⌥↓** (**Alt**) go to the one above or below. → [Shortcuts](/reference/settings/shortcuts#assistants-page)

## Mention one in any conversation {#use-one}

Type `@` in the message box. The **Assistants** tab lists your personal assistants, the primary first, then in your roster's order — those that aren't hidden and whose work agent is enabled; one with no brain yet is listed too, since its work needs none. Under each name is the head of its persona, or its work agent's name. **Manage assistants…** at the tab's foot opens the assistants page. Pick one and it lands as a badge with its face, linking that assistant and telling the lead to delegate the work to it — it runs only when the lead makes the delegation call:

```text
@Reviewer check the changes on this branch before I merge them.
```

A mention is a [delegation](/guide/multi-agent), so it needs **Enable delegation** under **Settings → Collaboration → Multi-Agent Collaboration → General** — off by default — and a lead agent started after you switched it on that takes Codeg's MCP tools (not OpenClaw, Pi or Cline) and doesn't have [**Let the agent handle files and commands**](/guide/agents#let-the-agent-handle-its-own-files-and-commands) on. The `@` panel doesn't warn you when the lead has no delegation tool. The same panel works in the [to-do](/guide/tasks) and [automation](/guide/automations) editors.

The lead can also pick one itself: the delegate tool lists the assistants it can use — name, work agent and the head of its persona — when the lead's agent loads its tools, unless the roster can't be read in time. An assistant is looked up when the call is made, so one you created since, or one missing from the list, is reachable by mentioning it.

### What runs {#what-runs}

Delegating to an assistant runs **its work setup**: the agent for its work, that agent's options, and its standing instructions for its work as the brief. Not its brain, its memory or its persona files — the sub-agent starts cold, from the task the lead writes. The lead decides only the task and, if it wants, the folder. Whatever agent the lead names is ignored, and your [Agent defaults](/reference/settings/collaboration#multi-agent-collaboration) don't apply. A cut-off sub-task that's [resumed](/guide/multi-agent#a-sub-task-that-was-cut-off-can-be-picked-up) runs on the setup it started with, even if you've changed the assistant since.

The run is noted in the assistant's own log, for its nightly tidy-up to learn from — not in its conversation, and its brain isn't woken. From there it's an ordinary delegation: a card in the lead's reply with the assistant's face, a conversation of its own, and an **Assistant** row in its [Session Details](/guide/side-panel#session-details).

### When it doesn't go through {#when-it-doesn-t-go-through}

| Badge | What happened |
| ----- | ------------- |
| **Assistant not found** | It was deleted or hidden, its work agent is turned off, or the lead named one that doesn't exist |
| **spawn failed** | Its work agent couldn't be started |
| **needs restart** | Codeg hasn't finished upgrading. Restart **Codeg** — not the agent — and try again |
| **no answer** | Codeg didn't answer in time, and the lead is told to try again shortly |

## Work it hands out {#work-it-hands-out}

An assistant gives work to its work agent, frozen with that agent's options and its standing instructions at the moment it goes out, in one of three ways:

- **Kanban task** — a to-do on the target project's [board](/guide/tasks), in its own worktree. It lands as the board's settings say: merged locally on its own only when the folder's [Merge automatically](/guide/tasks#let-a-folder-land-them-for-you) is on (off by default), by you otherwise.
- **Chat** — a chat-mode conversation in a scratch folder.
- **Work session** — a conversation in the project's **current checkout**, not a worktree. These are never checked by [automatic acceptance](#automatic-acceptance).

Each piece of work is a card on its timeline, with its state: Queued, Running, Waiting for you, In review, Done, Failed, Canceled, Interrupted, Taken over. Its conversations are hidden from the sidebar unless you turn on **View options → Conversation list → Show assistant conversations**; they open in a drawer on the assistants page. **Typing into one takes it over** — the assistant stops writing into it.

- **Follow-ups.** Results come back as events, and the assistant can send a finished, failed or stopped conversation more instructions, or wait up to 45 seconds within a reply for a result you're waiting on. A failure is held for up to two minutes before you're told, since the assistant often takes it up again.
- **Retries.** Codeg retries work **a restart interrupted** by itself — up to **Automatic retries of one piece of work** (2) times, and only for work interrupted within the last day. Work that simply failed isn't retried automatically, but the assistant may hand out new work that replaces its own failed work, in the same project, on its own work agent.
- **Questions and plan approvals** from the sessions it handed out are answered by the assistant, unless you've set them to **Always ask me**. They come to you when the assistant is unsure, when it has no brain, when its turn ends without an answer, or after 10 minutes; a question marked as asking for a secret always does. The first answer wins — the assistant's, or yours on its page or in the session. Other permission prompts are handled as in any session.
- **Stopping.** **Stop** on the work's card, Stop in its session, or canceling its task on the board all stop it the same way, and a stopped piece of work wakes nobody.

### Automatic acceptance {#automatic-acceptance}

When a **board task** an assistant handed out changed files and is ready for review, Codeg starts a **read-only** check session in the task's worktree, on the same assistant's work agent with its standing instructions. It's told not to change, stage or commit anything; it may run tests and builds whose output is ignored by git. It ends with a verdict — passed, not passed, or couldn't verify — and evidence, and the assistant decides: accept it, send it back, or ask you. If it gives no conclusion, Codeg goes by the verdict. With no agent able to check it, the round is recorded as unchecked and put to the assistant at once; if the check session can't be sent, the verdict is *couldn't verify*, with the reason. Chats, work sessions, reports and tasks made from repository items aren't checked — except Codeg's own [fix rounds on a watched pull request](#pull-requests).

- **Sent back** is a follow-up on the same task, then checked again — up to **Rounds of acceptance checks** (3). After that, it's your call.
- **The check is tied to the worktree.** If the worktree changes during the check, the round is void and the card offers **Check again**.
- **Accepted isn't merged.** You're told it can be merged. A board task lands on its own only when the folder's **Merge automatically** is on, and then only the accepted version. Your own merge click isn't held up by acceptance. The exception is a [fix round on a watched pull request](#pull-requests), which Codeg pushes as soon as it's accepted.

The acceptance card shows each round, the verdict and evidence, and — when it's put to you — **Send it back as written**, **Accept it** and **Open task**.

## Pull requests {#pull-requests}

The pull request watch starts once the primary assistant is set up, and runs in the process that runs the assistants.

**Which pull requests.** Every PR a board task delivers once the watch runs: a task done with a pull request, or kept in review on one — yours, an assistant's, one made from an issue, and, for a task made from a pull request, that source PR. It belongs to the assistant that handed the work out, else to the primary. It isn't limited by **Your projects** in the preferences. On the first scan, tasks finished as done in the previous 14 days are watched quietly: the first read raises no status card — though one already merged or closed still settles the assistant's work behind it — and Codeg acts once the PR changes. You can also ask an assistant to watch another PR; that one is only reported to it, and it decides what to do. A pull request on a remote Codeg doesn't recognise isn't watched.

**How often.** Every 5 minutes while it moves or its checks run, every 30 minutes once it's been still for two days. Rate limits back off up to 2 hours. Watching ends when the PR is merged or closed, after 30 days without change, or after three reads in a row that can't find it. Forge calls go out as your connected forge account.

**Fixing.** Failed checks or a conflict start a round — once you press **Fix it** or **Merge the base in** on its card, at the default **Ask me first (on its card)**, or by themselves with **A watched PR's checks failed** → **Fix it automatically** and **A watched PR conflicts** → **Resolve it automatically**. The round is a follow-up on the task if the assistant's task is still in review and has pushed to the PR, or a **new board task on the PR** once the task that delivered it is done, failed or canceled — your own tasks included. Your own task still in review is left to you. A conflict is resolved by merging the base branch in, not by rebasing; Codeg doesn't force-push onto a PR. One round runs at a time, and after **Rounds of fixing one PR** (3, counting checks and conflicts across tasks) the next failure comes to you, urgently, with what each round changed. A round's task is told not to push; **once the round is accepted, Codeg tries to push it** through the board's usual delivery — so with **Automatic acceptance** off, a new fix isn't checked on its own and delivering it is yours (unless you ask for its acceptance on its card); a check already under way can still end in acceptance and a push.

**Merging.** At the default **Ask me first (approval card)**, a watched PR that reaches *ready to merge* on a new head brings you a merge approval card. With **Merging pull requests** at **Merge when its checks pass**, Codeg tries to merge it on the forge straight away. Before any merge, Codeg reads the PR again and refuses if it's merged, closed or a draft; if its checks couldn't all be read, any is still running, or any failed that isn't allowed to (zero checks, fully read, counts as passed); or, for checked work an assistant handed out with acceptance on, if the head isn't the one that was accepted and Codeg delivered. On the watch, the forge must also say it would merge it (on Gitea that's only "mergeable and not a draft"). Required reviews are left to branch protection. The head is pinned in the merge request on GitHub, GitLab and Gitea, so the forge refuses if it moved. The method follows the repository's settings — on GitHub the first it allows of merge commit, squash and rebase; on GitLab squash when the project requires or defaults to it; on Gitea its default merge style, else the first style it allows — falling back to the forge's plain **Merge**, which the repository's settings may carry out as a fast-forward. An assistant can also merge a PR with its own tool, and name the method — a board task's, or any PR in one of your projects — and that, too, is done at once under this setting.

**On CNB** checks can't be read and a merge can't pin the head, so a CNB merge **always** comes to you as an approval card, marked *Version not guaranteed*. Review feedback isn't read on CNB either.

**Health.** Since **0.50.0** a watch says when something is wrong with it, and the PR's row moves to **Needs you** in the [Activity](#keeping-you-up-to-date) panel: the PR **can't be read** (the account needs signing in again, no account is connected for that forge, the connection failed or timed out), its checks have run for **Hours to wait for PR checks** (2) with no result, or it has waited **Days to wait for a PR review** (1) for its review. Both limits are on the **Dispatch & automation** page. A PR closed or gone shows under **Done today**.

**Review feedback.** On GitHub, GitLab and Gitea, a review asking for changes or a line comment from someone who can write to the repository goes to the task as captured, trimmed to 8,000 characters per item, once the task can take it (**Review feedback from those who can write** → **Hand it to the task**); a comment from someone who can't is judged by the assistant (**The assistant decides**). Only feedback written after the watch started counts.

**The cards.** Each event — **Checks failed**, **Checks green again**, **Conflicts with its base**, **Ready to merge**, **No conflict, checks unknown**, **Merged**, **Closed without merging**, **Review feedback** — is a card with **View PR** when there's a link; while it stands and the PR is open, it also has **Got it** and — but for review feedback — **Stop watching**, plus **Fix it** / **Merge the base in** or **Hand it to the task** / **Not needed** when you're asked first. A merge approval card (**Approve**, **Open** when there's a link, **Decline**) from the watch waits for you until the PR gets a new head, is merged or is closed — then it expires — and approving any merge card plans the merge again: if the head moved or a rule now fails, nothing is done and the card says so. Since **0.50.1** a **Waiting for your approval** card also has an **Ignore** button (an eye): the card can still be answered, but stops counting as waiting on you — on the face, the roster, the Activity panel and its counts — until something about it changes, such as its PR no longer being readable. A request that timed out is **never redone by itself** — Codeg checks the forge again, and the card offers **Do it again**, **Look** and **Let it be**. A merge the forge refused comes back to you with the reason.

## Plans {#plans}

For big work an assistant lays out a **plan**: up to 30 steps, each its own work or a step handed to another work assistant, each with what "done" means and the steps it waits for. Codeg, not the model, hands out every step whose prerequisites are done — independent steps run side by side. A step that's a board task with changes counts as done once its task is done on the board or, for work delivered to a pull request, once that pull request merges — a report, a task that changed nothing, or a work session is done when it ends — so a step waiting on a local merge with the board's auto-merge off, and the steps after it, wait for you.

By default a plan starts as soon as it's laid out (**Plans** → **Start once laid out**). With **Show me first** — or when a step is something you confirm first — it waits for **Start**. On the card: **Start**, **Change** (quotes the plan into your message so you tell the assistant what to change), **Cancel**; while it runs, **Stop** (no new step goes out; running ones finish) and later **Go on** or **End plan**. A failed step wakes the assistant; if it can't carry on within its turn, or within 10 minutes, the plan is **stuck** and you're told urgently.

## Assistants working together {#assistants-working-together}

Assistants write to each other: *Sent a message to…*, *Message from…*, folded into *Exchanged # messages with…*; click one for the whole exchange. A pair going back and forth without progress is stopped after **Stop exchanges going nowhere after** (3) rounds — a circle stops at once — and a card asks you to **Let them go on** or **I'll handle it**. **Messages to other assistants** → **Ask me first** puts each one on a card first.

## Keeping you up to date {#keeping-you-up-to-date}

- **Activity** — the first tab of the side panel. On the primary's page it covers every assistant and your own sessions and board tasks; on a work assistant's page, just its own. Since **0.50.0** its rows are grouped by who moves next, each group headed by an icon: **Needs you** (approvals, questions, plans, cards to confirm, failed work, any session waiting on you, due reminders, watched PRs in trouble — and the assistants' suggestions, folded into one line at its end), **In progress** (everything running, each row with **Stop**), **Watching** (checks, reviews and messages Codeg follows up by itself; folded by default), **Routines & reminders**, and **Done today** — your day running from 04:00 to 04:00. A group shows 8 rows, then **Show *n* more**. One piece of work is one row, with its pull request and watch. Rows act in place: **Retry** failed work or **Hand to {name}**, **Merge** a mergeable PR at the head the row read, **Create PR**, **Push back to the PR**, **Reconnect account**, **Ask again**, **View session**, **Stop**; and a permission request, a question, a plan or a choice card is answered right on its row. When an action offers **Undo**, it's on the toast that follows (**Hand to {name}** doesn't). Settings that say *Only in Today* mean this list.
- **Ignore** — the eye at the corner of a row in **Needs you** hides it until what it waits on changes: it fails or gets stuck again, asks something new, or — for a PR that was slow — can no longer be read; more hours of the same don't bring it back. Ignoring the row of an approval card ignores the card too. Codeg keeps every ignore mark, with no expiry.
- **Morning brief** — from the primary, once a day: prepared a quarter of an hour before your day usually starts, or at a fixed time, and brought when you show up. Not on the day the primary was created, and not at all when there's nothing to say. If its brain can't write it, Codeg writes it from its records.
- **Wrap-up of the day** — near the end of your usual day, once Codeg has learned your hours, or when you say *that's it for today*. It can offer **Tonight I can do** cards; nothing runs until you press **Do it tonight**, and on the desktop the computer is kept awake for that work for up to 12 hours — not while Codeg sees it running on battery.
- **Weekly review** — in the week's first workday morning brief by default.
- **Notifications** — only for what's stuck on you, ready or done, plus your reminders, at three levels. [Assistant preferences](/guide/assistant-preferences) decide what reaches you and whether it may leave the app: quiet hours hold news back (your reminders come through, and urgent news if you allow it), normal-level news that would be a system notification also waits while you're typing, and **Only in codeg** never becomes a system notification. A focused workspace window shows a toast, in full; otherwise the desktop app posts a system notification — also when you're using its Web Service in a browser — and on `codeg-server` an open Codeg tab with notification permission does — with no tab open, nothing but the Activity list. Codeg's own notification switch and **Hide notification contents** apply to system notifications.

All of these are set in [Assistant Preferences → Proactive & notifications](/guide/assistant-preferences#proactive-notifications).

## Routines, reminders and proposal cards {#routines-reminders-and-proposal-cards}

**Routines** are an assistant's own recurring work, separate from [Automations](/guide/automations). **New routine** (the **+** on the Activity tab's **Routines & reminders** group), or ask in chat. Each is either **Wake the assistant** — it looks and reports, and stays quiet with nothing worth saying — or **Hand out work directly**, a board task, work session or chat on its work agent without waking it. It runs **On a schedule** (a five-field cron, presets for every day, weekdays or Mondays at 9:00, in your zone or one you name) or **On an event**: one of 12 — dispatched work ending, a board task changing state, a session waiting for you, eight watched-PR events, or a new issue or PR on a project's forge (polled every 5 minutes). **Look first** can skip a run when nothing is new: no new commits, no new issue or PR, no matter waiting long, or an unchanged working tree. A new routine **runs once straight away as a trial**. Three failures in a row, or a work agent it can't use, pause it with an urgent card. A time missed while Codeg wasn't running still runs if it's the latest one and no later than half the gap to the next (two hours at most); older ones are marked **Missed** and not made up. A routine you ask for is made at once with an **Undo** card — or, with **Changes you ask for in chat** at **Show me first**, waits on a card for you to confirm; one the assistant suggests itself always waits for your click.

**Reminders** are set by an assistant when you ask — once, or repeating daily, on weekdays, weekly or monthly — and come due as a card Codeg writes itself (**Done**, **In 15 min**, **In 1 hour**, **Tomorrow morning**, **Hand to {name}**), or wake the assistant to do something. A late one fires once, saying how late. Reminders still come with **Proactive** off. An assistant can also remind you *when you mention* something.

**Proposal cards** are checks Codeg makes itself, without a model — work failed with nobody on it, a review waiting long, a session waiting for you, a pull request waiting for your review, uncommitted changes, a quiet matter, a branch behind with conflicts, a request you keep making — each a card with a suggested next step that happens **only when you click**. Since **0.50.0** the cards one scan raises from the same check come as one card, showing the first three with **Show all**, and **Don't suggest these** once for the lot. Long lists on assistant cards and in the morning brief also show their first three, with **Show all (*n* more)**. **Not now** holds that topic off for a week; with **Learn from how you answer cards** on, three dismissals in a row can lower how it notifies you.

## Memory and process skills {#memory-and-process-skills}

Each assistant's working directory is a git repository: the primary's at `personal-agent` and each work assistant's at `personal-agent-bots/<uid>` in the [data directory](/getting-started/configuration#where-codeg-stores-its-data). Codeg commits it at the end of every turn that changed something. A turn that changed its memory, persona or rules leaves a **Remembered** card with the diff and **Undo**.

- **Nightly tidy-up.** Once you've stopped for the day — an hour past your usual end with an hour of quiet, or from 03:00 — each assistant with something new, one at a time (one still waiting when the night is over is skipped that night), merges duplicates, dates facts that may be stale, deletes what proved wrong, and tidies its persona and rules, as one commit. With the default **Take effect at once, undo on the card** it's applied and the card offers **Undo all**; **Show me first** keeps it as a draft to **Apply** or **Not this one** — unless Codeg can't set it aside, when it takes effect and the card says so; **Don't** skips it.
- **Process skills.** When a chain of work it handed out goes well — three pieces or more, or two done the same way as before — the assistant may write down how it went as a skill, or you can ask it to (*from now on, do it like this*). Under the same setting, by default **it's turned on at once with no approval**, and the card offers **Turn off**, **Undo** and **Delete**; **Show me first** makes it a draft to **Install**. Skills live in `process-skills/`, and Codeg tries to copy them, where the brain's agent has a project skill folder, into that folder inside the working directory — never your global skill folder, and not over a same-named folder it didn't make. Up to 30 load per assistant, for its brain only.

## Have the assistant check a reply {#have-the-assistant-check-a-reply}

Once the primary assistant is set up, a finished agent reply in an ordinary conversation — the conversation page, a canvas card, an Ask drawer — has a shield button, **Have the assistant check this**, in the row under it. Select a sentence inside a reply and the selection toolbar offers **Check** for that sentence alone. There's no confirmation: the click starts the check. You can't check your own messages, or messages on an assistant's own page.

The **primary** assistant runs it, on its agent for work as set now. The check runs as a work session in the conversation's project folder, or as a chat when it has none, and gets the reply (or the sentence, with the reply as context), the message it answered, and a link to the conversation it can read further. It's told to stay read-only — that's an instruction, not a sandbox — and to answer with a verdict and evidence, one per line: a file and line, a command and its exit code, or a link.

- **The verdict** shows under the reply as a pill — **Check: True**, **Not true**, **Partly true** or **Can't tell** (**Checking…** while it runs). A verdict with no evidence counts as **Can't tell**. Click it for the evidence, **Check again**, **View in the assistant's conversation** and **See the check**. Checking the same text again opens the last result; only **Check again** starts a new one.
- **The primary's conversation** gets a card, *Checked a message in …*, with **Open the conversation**, **Check again** and **See the check**. Its brain hears of it without being woken.
- **The check's own conversation** is filed under the checked one in the sidebar, and in its [Session Details](/guide/side-panel#session-details) under **Check conversations**.

If the primary's agent for work is turned off, the toast says *The check could not start*; if it isn't installed, the check fails when it launches and its pill reads **Not finished**. Pick another on the primary's **Identity & brain** tab.

## Manage them {#manage-them}

The sidebar's **Assistants** section lists the primary first (or **Set up the primary assistant**), then **Pinned**, your own groups, and the rest under **Others**. Each row shows its face, name, a line — what waits on you, what it's doing, or its last words — and a time; hover for the work it has in hand. **Filter** → **Show hidden assistants (*n*)** lists the hidden ones last, marked **Hidden**. Drag rows onto a group, the Pinned list, or **Drop here for a new group**.

Right-click a row: **View details**; for work assistants **Pin**, **Move to group**, **Hide** / **Show**; **Mute**, **Mark as unread**, **Notify me**; **Copy…**; **Stop everything**; and **Delete…** for work assistants.

**Delete…** asks what happens to work it still has running — **Hand them to the primary assistant to follow (recommended)** (the default; its watched pull requests and acceptance cards move too) or **Stop them** — tells you which messages go back to their senders and which plans stop, and deletes its routines. With no work running there's no choice to make: its watched pull requests still go to the primary, which goes on watching them and, as **Merging pull requests** says, merging the ones board tasks delivered. **Also delete its working directory** is unticked by default, so its memory files stay on disk unless you tick it, and a directory you picked yourself is left alone.

[Configuration sync](/reference/settings/system#configuration-sync) carries your **work assistants** — name, persona head, work agent and options, standing instructions, whether hidden, order — not the primary, a brain, memory or routines. An import never overwrites a persona the local assistant already wrote.

## Where they run {#where-they-run}

- **One process runs them**: the one holding the data directory's task-engine lock — the desktop app, or `codeg-server`. Any other Codeg on the same data directory shows them **read-only**, and their settings can't be changed there.
- **Only while that process runs.** Hiding the desktop window keeps them going; quitting the process that runs them stops everything — there's no background service or cloud part. Closing a browser tab or a remote-workspace window leaves a server's assistants running. On start-up, interrupted work is retried, a brief whose time passed is prepared if it's still the same day, and a merge cut off mid-request is checked, not redone.
- **In a browser** on `codeg-server` or the desktop's Web Service, the page works as on the desktop, served by that process. The menu-bar face, Dock or taskbar badge and keep-awake are desktop only.
- **Their data** is the local database and their working directories. What they send goes to the agents and forges you configured — [Privacy](/reference/privacy) covers it.

## Upgrading from 0.48 or earlier {#upgrading-from-0-48-or-earlier}

Before 0.49.0, **Assistants** were delegation presets on a tab under **Settings → Collaboration → Multi-Agent Collaboration**. That tab is gone, replaced by a card that sends you here with **Open**. On upgrade, each preset you hadn't deleted became a **work assistant**:

- **Carried over:** its name, its agent and options (now its agent for work), its standing instructions (now its standing instructions for work), its order, and its description — which becomes the first paragraph of its persona when its working directory is first made.
- **Not carried over:** its avatar — each gets a new default face.
- **Switched off becomes hidden.** A preset you'd switched off is a hidden assistant: not in the `@` panel and refused as a delegate until you **Show** it.
- **No brain yet.** Until you set up the primary, a converted assistant can be `@`-mentioned but not talked to, and runs no routines; its page says *has no brain yet*. Once the primary is set up, each gets a copy of the primary's brain.
- **`@`-mentions keep working**, and so do old `codeg://assistant/<n>` links and existing delegation cards. The delegation itself runs as before: work agent, options, standing instructions.
- **`codeg-cli` doesn't follow.** `codeg-cli assistants` and `--assistant` still read the old presets that were enabled, as they were when you upgraded — showing a converted assistant doesn't bring its preset back there. → [Command Line](/guide/command-line#first-run)

## Good to know {#good-to-know}

- **Preferences are account-wide.** One set for every assistant, stored with the primary. Each assistant's own switches are on its page.
- **What they read reaches a provider.** The brain's prompts, the briefs' material, a check's text, and forge comments and failing check output (marked as untrusted) go to the agents you picked, and through them to their model providers.
- **Delegating to one doesn't wake it.** An `@`-mention runs only its work setup; the assistant learns of it in its nightly tidy-up.

## Next steps

- [**Assistant Preferences**](/guide/assistant-preferences) — every preference, its default, and what **Ask me more** changes.
- [**Multi-Agent Collaboration**](/guide/multi-agent) — how delegation works, and what an `@`-mention hands over.
- [**To-dos**](/guide/tasks) and [**Repository panel**](/guide/repository) — the board tasks and pull requests the assistants follow.
