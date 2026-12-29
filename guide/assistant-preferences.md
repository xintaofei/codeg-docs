---
title: Assistant Preferences
description: Every preference shared by your personal assistants — Communication, Your projects, Proactive & notifications, Dispatch & automation and About you — with its default, and exactly what the Standard and Ask me more automation levels set.
---

# Assistant Preferences

**Assistant preferences** are the settings every [personal assistant](/guide/assistants) shares. They're not in the Settings window: open the assistants page and press **Personal agent settings** among the window's buttons; **← Back to the conversation** returns. Five pages — **Communication**, **Your projects**, **Proactive & notifications**, **Dispatch & automation** and **About you** — each with **Restore defaults** for that page.

- **One set for all assistants**, stored with the primary assistant. Each assistant's own switches — **Notify me**, **Mute**, and **Hide** for a work assistant — and its brain, work agent and Advanced settings are on [its page](/guide/assistants#its-page).
- **Each item saves when you pick it** — except usual hours you type under **About you**, which wait for **Save**. The pages are disabled until the primary is set up, and read-only in a Codeg that isn't the one running the assistants.
- **An assistant can change them too** when you ask it in chat. By default (**Changes you ask for in chat**) a change backed by words you typed this turn takes effect at once with an **Undo** card; one whose quoted words it can't find in your message goes on a card for you to confirm first. A change it decides on itself is a suggestion that waits for your click — and isn't made at all while **The assistants' own suggestions** is off (except what a wrap-up offers for tonight).

## Communication {#communication}

| Item | Choices | Default |
| ---- | ------- | ------- |
| **Reply length** | Short / Medium / Detailed | **Medium** |
| **Reply with cards** | Whenever it helps / Only when you decide / No cards | **Whenever it helps** |
| **When unsure what you mean** | Do the likeliest, say the assumption / Ask me first | **Do the likeliest, say the assumption** |
| **Changes you ask for in chat** | Change at once, the card can undo / Show me first | **Change at once, the card can undo** |

Tone and how they address you aren't here: write them in each assistant's `SOUL.md`, and in the primary's `USER.md`.

## Your projects {#your-projects}

**Which projects to watch** — **All projects** (the default, new ones too) or **Only the projects I pick**, with a box per project. The list holds the top-level projects open in Codeg. Each shows where its code is hosted as this machine knows it — *On GitHub* (or another forge), *On GitHub, no account connected* with **Connect account**, a bare host name for a server Codeg doesn't recognize, or *No code host* — and no line when that can't be read. The assistants look in these projects for pull requests waiting for your review (GitHub and GitLab, with an account connected; Gitea and CNB can't be asked), and for the first thing they can help with. A closed project isn't watched until you open it again.

This list doesn't limit the [pull request watch](/guide/assistants#pull-requests): every pull request a board task delivered is watched, whichever project it's in.

## Proactive & notifications {#proactive-notifications}

**Interruptions** is a preset over a set of items here: **Fewer**, **Standard** (the default) or **More**. It reads **Custom** when the items match none of the three, and leaving **Custom** warns how many of your values it would overwrite. Each level sets **Normal news**, **Low news**, **Wrap-up of the day** and the proposal cards below; **Standard** and **More** also set **While you type**. **Fewer** sends normal and low news only to Today, gives the wrap-up only when you ask, and turns off every proposal card but failed work and a session waiting, at their default thresholds (the assistants' own suggestions and the weekly-review cards are left as they are). **More** notifies normal news even while you type, sends low news as one merged notification at most every two hours, and halves the six time thresholds, rounding up — the repeat-request count stays as it is.

| Item | Choices | Default |
| ---- | ------- | ------- |
| **Proactive** | On / Off | **On**. Off: no new morning brief or wrap-up is prepared on schedule, Codeg's proposal-card checks stop, and no notification reaches you but your reminders. The assistants still answer when you talk to them, their own suggestions follow their own switch below, and it doesn't stop the [automation](#dispatch-automation) below |
| **Urgent news** | System notification, and bounce the Dock or flash the taskbar / System notification only / Only in codeg | **System notification, and bounce the Dock or flash the taskbar** |
| **Normal news** | System notification / Only in codeg / Only in Today | **System notification** |
| **Low news** | Only in Today / One merged notification, at most every 2 hours | **Only in Today** |
| **While you type** | Minutes (0–60) | **3** — normal news sent as a system notification, while you're here, waits until you've stopped typing this long (two minutes at least); 0 sends it as usual |
| **Busy assistants in the menu bar** *(desktop)* | On / Off | **On** — the menu-bar icon becomes a working assistant's face; its menu lists the five latest |
| **Dock badge** *(desktop)* | Assistants with unread / Off | **Assistants with unread** (hidden and muted ones aside) |
| **Quiet hours** | Outside your usual hours (22:00–08:00 until learned) / A fixed span / None | **Outside your usual hours** |
| **Quiet from** / **Quiet until** | Times, with *A fixed span* | **22:00** / **08:00** |
| **In quiet hours** | Only reminders that come due / Reminders and urgent news | **Only reminders that come due** |
| **"Tomorrow morning" in reminders** | When your day usually starts / A fixed time | **When your day usually starts** (09:00 until learned) |
| **Tomorrow morning at** | Time, with *A fixed time* | **09:00** |
| **Morning brief** | On / Off | **On** |
| **Prepared** | A quarter of an hour before your day usually starts / A fixed time | **A quarter of an hour before…** — brought when you show up either way |
| **Prepared at** | Time, with *A fixed time* | **08:30** |
| Brief parts: **What needs you**, **Since the last brief**, **Each assistant**, **Today's schedule**, **Loose ends**, **Your yesterday** | On / Off each | **On** |
| **Suggestions, at most** | 0–5 | **3** |
| **Wrap-up of the day** | Near the end of your usual day / Only when I say "that's it for today" / Off | **Near the end of your usual day** — only once your hours are learned or set |
| **"Tonight I can do"** | On / Off | **On** — offers work for tonight on cards you say yes to |
| **Keep the computer awake for tonight's work** *(desktop)* | On / Off | **On** — while tonight's work runs; nothing is held when Codeg sees the computer is on battery |
| **Weekly review** | In the first morning brief of the week / In Friday's wrap-up / Off | **In the first morning brief of the week** |

**Proposal cards** each bring a suggested next step that waits for your click. All but **The assistants' own suggestions** are checks Codeg makes without a model. All are on by default:

| Card | Default threshold |
| ---- | ----------------- |
| **Work failed with nobody on it** | 2 hours |
| **Waiting long for review** | 24 hours |
| **A session waiting for you** | 10 minutes |
| **A pull request waiting for your review** | 2 days, in watched projects on GitHub or GitLab with an account connected |
| **Changes left uncommitted** | 24 hours |
| **A matter gone quiet** | 7 days |
| **A branch behind, with conflicts** | — |
| **A request you keep making** | Alike requests on 3 different days within 30 days — offers to make it a routine. Before 0.51.0 it counted requests, so three in one afternoon set it off |
| **The assistants' own suggestions** | — (off: an assistant's suggestion is refused, except what a wrap-up offers for tonight) |
| **Many changes undone** | In the weekly review |
| **Idle assistants** | In the weekly review: not woken for two weeks |

Each shows how many cards it raised, and how many you used and dismissed, in the last 30 days.

**Adjust by kind** sets each kind of news to **Urgent**, **Normal** or **Low** — which then reaches you as **Urgent news**, **Normal news** or **Low news** above says, with quiet hours applied. Defaults:

- **Urgent** — Reminders, Forwarded to you, An assistant waits for approval, Waiting 10 minutes, Out of rounds, A routine paused, Plan stuck.
- **Normal** — An assistant asks, Cards to confirm, Stuck, Work done, Replies, Acceptance, A PR ready to merge, Routine reports, codeg's proposals: stuck on you, Morning brief and wrap-up, Plan done.
- **Low** — Between assistants, Settings changed, Answered for you, On a forge (a comment posted, an issue closed or a pull request merged by an assistant), Other PR news, codeg's other proposals, Memory changes.

A merge Codeg makes off the pull request watch counts as **A PR ready to merge** news (normal). A comment, issue close or merge an assistant makes with its own tools is **On a forge** news — **low** by default, so it reaches the Activity list but no notification. Raise **On a forge** if you want to hear of each. Codeg's own notification switch and **Hide notification contents** (under [Settings → General → Desktop notifications](/reference/settings/general#desktop-notifications)) apply to the assistants too.

## Dispatch & automation {#dispatch-automation}

**Automation level** is a preset over most items here: **Standard** (the default) — *Most things run on their own and tell you on a card; merging pull requests, closing issues, comments on a forge, and fixing a watched PR's failed checks or conflicts ask you first* — or **Ask me more**; it reads **Custom** when the items match neither. Those five items have asked first by default since **0.50.0**; before that, **Standard** ran them on their own, and a value you'd saved then stays as it was. **Notes before tidying up**, **Automatic acceptance** and the six limits at the bottom aren't part of either level, so changing them leaves the level as it is; **Standard** puts every item it covers back to its default. Whatever waits for you goes on a card holding exactly what will run; your click lets it go ahead, and Codeg checks again first — a merge isn't made if the pull request's head moved or its checks no longer pass.

| Item | Choices | Default | **Ask me more** |
| ---- | ------- | ------------------ | ----------- |
| **Confirm before dispatching** | No, dispatch directly / Code changes first / Every time | No, dispatch directly | Code changes first |
| **Work a restart interrupted** | Retry it automatically / Ask me first | Retry it automatically | Ask me first |
| **Follow-ups and retries of their dispatches** | Do it directly / Ask me first | Do it directly | Ask me first |
| **Questions from the sessions they handed out** | The assistant answers, and asks me when unsure / Always ask me | The assistant answers | Always ask me |
| **Plan approvals from the sessions they handed out** | same | The assistant answers | Always ask me |
| **Notes before tidying up** | On / Off | On | *(neither level sets it)* |
| **Automatic acceptance** | On / Off | On | *(neither level sets it)* |
| **Sending work back after its check** | Send it back automatically / Ask me first (on the acceptance card) | Send it back automatically | Ask me first |
| **Comments on a forge** | Post it directly / Ask me first (approval card) | **Ask me first** | Ask me first |
| **Closing issues** | Close it directly / Ask me first (approval card) | **Ask me first** | Ask me first |
| **Merging pull requests** | Merge when its checks pass / Ask me first (approval card) | **Ask me first** | Ask me first |
| **A watched PR's checks failed** | Fix it automatically / Ask me first (on its card) / Just tell me | **Ask me first** | Ask me first |
| **A watched PR conflicts** | Resolve it automatically / Ask me first (on its card) | **Ask me first** | Ask me first |
| **Review feedback from those who can write** | Hand it to the task / Ask me first (on its card) | Hand it to the task | Ask me first |
| **Comments from those who can't write** | The assistant decides / Ask me first (on its card) | The assistant decides | Ask me first |
| **Work routines hand out** | Hand it out directly / Ask me first each time (confirm card) | Hand it out directly | Ask me first each time |
| **Plans** | Start once laid out / Show me first (start on my Start) | Start once laid out | Show me first |
| **Tidy-ups and process skills** | Take effect at once, undo on the card / Show me first (a draft card, applied when I say) / Don't | Take effect at once | Show me first |
| **Messages to other assistants** | Send directly / Ask me first | Send directly | Ask me first |
| **Automatic retries of one piece of work** | 0–10 (0 = never) | 2 | *(neither level sets it)* |
| **Rounds of acceptance checks** | 0–10 (0 sends nothing back on its own) | 3 | *(neither level sets it)* |
| **Rounds of fixing one PR** | 0–10 (0 fixes nothing by itself) | 3 | *(neither level sets it)* |
| **Hours to wait for PR checks** | 1–48 | 2 — a watched PR whose checks have run this long with no result moves to **Needs you** | *(neither level sets it)* |
| **Days to wait for a PR review** | 1–14 | 1 — a watched PR waiting this long for its review moves to **Needs you** | *(neither level sets it)* |
| **Stop exchanges going nowhere after** | Rounds, 0–1000 (0 = no limit) | 3 | *(neither level sets it)* |

Both levels also set **Changes you ask for in chat**, on the Communication page — **Ask me more** to **Show me first**. Its description lists follow-ups, retries, messages, chat changes, code-changing dispatches, questions and plan approvals; the pull request items, already *Ask me first* under **Standard**, stay so, and **Ask me more** adds the two review-feedback items.

Worth knowing about these items:

- **Merging pull requests** applies to every watched pull request a board task delivered, yours included, and to merges an assistant makes with its own tool. Set it to **Merge when its checks pass** to let Codeg merge green pull requests on its own. A PR with no checks counts as passed once its check list has been read in full, and checks allowed to fail don't hold it back. **CNB always asks**, whatever this says. → [Pull requests](/guide/assistants#pull-requests)
- **Automatic acceptance** off means no acceptance round opens by itself: you review an assistant's code work yourself (or ask for its acceptance on its card), and Codeg no longer checks and pushes new fix rounds to watched pull requests on its own (a round already open can still be accepted and pushed). It doesn't turn merging off: with **Merge when its checks pass**, a green PR can still be merged, at the head whose checks passed.
- **Questions** and **plan approvals**: a question marked as asking for a secret always comes to you, and other permission prompts are handled as they are in any session.
- **Tidy-ups and process skills** covers both the nightly memory tidy-up and the skills an assistant learns. With **Don't**, a skill you ask for in so many words is still written.

## About you {#about-you}

- **Time zone** — **Follow the system** (the default; it names the zone once read), or pick one from the searchable list. It's the default zone for the times the assistants read and write — a routine can name its own, and a reminder's time can carry its own offset. On `codeg-server`, *the system* is the server's.
- **Record presence and hours** — **On** by default. Codeg notes the minutes you're active in it, kept 60 days, to learn when your day usually starts and ends. Your usual hours show for **Workdays** and **Weekends**, learned or still learning; **Change** sets them yourself, and **Back to what codeg learned (…)** — **Let codeg learn it** while they're still being learned — hands them back. Whether you're here right now is judged as it happens — a focused window with input in the last two minutes — and never kept.
- **What codeg sees** — your projects (last 7 and 30 days) and agents (last 30 days), counted from conversation metadata, never their words. **Don't mind it** leaves a project out of what the assistants are told.
- **Learn from how you answer cards** — **On** by default. When you dismiss or mute three cards in a row from one of the first seven checks in the table above, that check's cards move one news kind down if there's one below — **Waiting 10 minutes** to **codeg's proposals: stuck on you**, and that to **codeg's other proposals**, where the rest already are; using one of its cards puts it back. The table shows each kind's numbers for 30 days.
- **Time machine** — **Search all conversations** and **Search board tasks**, both on, put your other conversations and tasks in the history search. Turn the first off, and the assistants don't search those conversations; nothing is deleted. Turn the second off, and the tasks leave the index. **Rebuild** reads everything again. Since **0.61.0** the conversations come from Codeg's own [search](/reference/settings/general#search-conversation-content): with **Search conversation content** off in Settings → General, only their titles are found.
- **Clear what codeg learned** — **Clear…** forgets the noted minutes and the cards it lowered, and **What codeg sees** and the card numbers count again from that day. It can't be undone; what you set yourself stays.

## Next steps

- [**Personal Assistants**](/guide/assistants) — what the assistants do with these settings.
- [**Settings → General → Desktop notifications**](/reference/settings/general#desktop-notifications) — Codeg's own notification switch, which applies to the assistants too.
