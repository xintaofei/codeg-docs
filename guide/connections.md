---
title: Connections
description: A connection is what an agent runs on — a signed-in account or an API key. Add several, put them in order, choose one inside a conversation, and decide what happens when one is used up.
---

# Connections

An agent needs something to run on: an account you've signed in to, or an API key. Codeg calls each of these a **connection**. An agent can have one or many — a work and a personal account, a subscription and a pay-as-you-go key — and you decide which is used first and what happens when it runs out.

They're new in **0.61.0**, under **Settings → Agents**: click an agent, and its **Connections** tab opens. On your phone they're in the same place under **Settings**. Every change there applies at once.

With a single connection there's nothing to decide, and most of what this page describes doesn't show up.

## First steps {#first-steps}

| Your situation | What you see | What to do |
| -------------- | ------------ | ---------- |
| You already use the agent in a terminal, signed in or with a key | One connection, tagged **Shared with the terminal** | Nothing |
| A server or Docker container with the key in an environment variable | One connection with that address, tagged the same way | Nothing |
| The agent is installed, but nothing is set up | *… has no connection yet*, with a button for each way to add one | Sign in, or use an API key |
| The agent isn't installed | An **Install** button | Install it, then see above |

If Codeg can't tell whether you're signed in, the connection is listed anyway with *Sign-in checked when used*. Just try it: you're told when it needs you to sign in. Since **0.62.1** Codeg can tell for nearly every built-in agent.

"The terminal" on this page is the computer Codeg runs on. If you use Codeg in a browser, that's the server, not the device in front of you.

### Coming from an older Codeg {#coming-from-an-older-version}

There's nothing to redo. What you had is brought over and works as before, and the agent's page says so the first time you open it.

| Before | Now |
| ------ | --- |
| **Official Subscription**, signed in | A connection with your account's name, shared with the terminal |
| **Official Subscription**, never signed in | No connection. Add one when you want to use the agent |
| **Custom Endpoint** | A connection with that address, shared with the terminal, because Codeg had always written it to the agent's own files |
| A key you had entered that only Codeg knew, such as a Gemini API key | A [model provider](/guide/authentication#save-and-reuse-a-model-provider), with a connection to it |
| The agent's own key, as in Cursor or Kiro | An API-key connection |
| **Model Provider** | A connection to that provider |
| A model provider no agent used | Still under **Model Providers**. You can pick it when you add a connection |
| Vertex AI for Gemini, the gateway of OpenClaw | Unchanged |

## The list {#the-list}

Each row is one connection: its name, whether it can be used, and what's left of its limits, or its balance where the provider reports one. The names come from the account or the provider; you can give your own.

**The order is the priority.** Drag a row by its handle, or focus the handle and press the up and down keys. Unless you choose [another rule](#rules), a new conversation takes the first one that can be used.

**Use automatically** decides whether Codeg may pick a connection by itself. Turn it off, and that connection is used only when you pick it. That holds even when every other one is used up: Codeg then asks instead. With a single connection there's nothing to choose, so the switch isn't shown.

Below the list, Codeg says what follows from your settings: what a new conversation would start on now, and what happens once that is used up.

**Shared with the terminal** marks the connection that uses the agent's own settings: its sign-in, its config files, or an environment variable. Codeg passes nothing to the agent here, so it runs just as it does when you start it yourself. It goes by the account, address or key Codeg finds there, and by **Same as terminal** where none can be told. Change the account or the address there, with a tool or by hand, and Codeg follows with your next message. A line in the conversation tells you.

## Add a connection {#add-a-connection}

Click **Add connection**. What this computer already has comes first, such as an account you're signed in to in the terminal: one click adds it. Below are the other ways this agent offers:

- **Sign in to another account.** A name is optional. Codeg opens the browser, gives you a link and a code, or opens a terminal, depending on the agent and on where you are → [Sign in from Codeg](/guide/authentication#sign-in-from-codeg). You can choose [the folder it goes into](#login-folder); the accounts you have are never overwritten. If you cancel it, nothing is left behind.
- **Use an API key.** Pick one of your model providers, or a service from the list, or **Custom** for an address of your own. Enter the key, choose a model, click **Test** and then **Add**. The key is saved as a [model provider](/guide/authentication#save-and-reuse-a-model-provider), and under **Also use it for** you can give it to your other agents in the same step. For agents that only take their maker's key, this asks for that key instead.
- **Use one of the agent's own providers.** For OpenCode and Pi: anything you've connected in the agent itself.
- **Something only this agent has**, such as Vertex AI for Gemini or the gateway of OpenClaw. It's set up in the agent's own settings.

If the agent has nothing set up at all, your first sign-in goes into its own folder. You're then signed in in the terminal too.

### Where a login goes {#login-folder}

When an agent already has something set up, the window for another account shows a **Settings folder**. Since **0.62.1** you can click **Change** there:

- **The agent's own folder** — the usual choice while it's free. Your terminal is then signed in to this account, too. If it has a login, a key or another provider already, Codeg says so and doesn't offer it.
- **A new folder** — the usual choice otherwise, with settings and conversations of its own.
- **With the history of …** — for Codex and Pi: a folder of its own that [shares the history](#shared-history) of an account you have.
- **Another folder…** — enter its full path. What's already in it is kept, and no two connections can use the same one.

This is decided when you add the account and can't be changed later. To see where an account lives, open it: **Settings folder** shows the path, with a button to copy it.

After you add a second one, Codeg asks **May it be used automatically when the others can't be?**

- **Yes** lets conversations move to it when another can't be used. If Codeg was set to ask first, it now switches by itself.
- **Ask me each time** turns **Use automatically** off for it. Use this for a key you pay for by the token.

### What each agent takes {#what-each-agent-takes}

| Agent | Several accounts | API key |
| ----- | ---------------- | ------- |
| **Claude Code**, **Codex**, **Gemini**, **Google Antigravity**, **DeepSeek Harness** | Yes | Model providers |
| **Pi** | Yes | Model providers, and Pi's own providers |
| **OpenCode** | — | Model providers, and OpenCode's own providers |
| **Kimi Code**, **Cline** | Yes | Model providers, or a provider in the agent's own settings |
| **Grok** | Yes | Model providers, or a key from xAI |
| **GitHub Copilot** | Yes | Model providers |
| **ZCode** | One: the app's own sign-in or Coding Plan | Model providers |
| **Kiro CLI**, **Qoder** | Yes | The agent's own key |
| **Cursor**, **CodeBuddy**, **Command Code**, **TRAE CLI** | One | The agent's own key, as many as you like |
| **Hermes** | Yes | Set up in the agent itself |
| **OpenClaw**, **MiniMax Code** | One | Set up in the agent itself |
| Custom agents | One: **Same as terminal** | |

Which model providers fit depends on the message format they speak. Codeg offers only the ones that do → [Which format each agent needs](/guide/authentication#save-and-reuse-a-model-provider).

### Several accounts, one history {#shared-history}

An added account keeps its own settings and history. For **Codex** and **Pi**, **With the history of …** under [**Settings folder**](#login-folder) shares the history with an account you already have. This is good for two subscriptions used for the same work.

- **Codex** accounts then share conversations, `config.toml`, the `AGENTS` files, skills, plugins, prompts, rules, hooks and themes, along with folder trust and the sign-ins of MCP servers. The Codex sign-in, memories and logs stay separate.
- **Pi** accounts share conversations only.

Sharing isn't offered on Windows.

Files in your project apply to every connection: `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/` and `.pi/`. Claude Code also reads `.claude` folders above the project, so for a project inside your home folder, the skills in `~/.claude/skills` reach every account.

### Repair a shared folder {#repair}

What accounts share are links to one folder. If a real file ends up in a link's place, because another program rewrote it, say, the connection shows *Its shared folder needs a repair* and can't start. Click **Repair**. Whatever was in the way is kept beside it, renamed with `.codeg-conflict`.

## Three questions {#rules}

With two or more connections, three questions appear below the list. The defaults suit most people.

**1. New conversations use**

- **In order, the first that can be used** — the default.
- **The one used last** — the one you last started or picked by hand.
- **The one with the most left** — by the tightest of its limits.
- **The one that resets first** — so that no allowance goes to waste.
- **Take turns** — the one that has gone longest without a new conversation.

*Most left* and *resets first* need a limit Codeg can read. Connections without one come after the others.

**2. When it can't be used any more** — the limit is reached, the balance is empty, the sign-in ran out, or the service is down.

- **Ask me first** — the default. A card in the conversation asks, and so does a notification on your phone.
- **Switch by itself, in order**, or **most left first**. You then also choose what happens **once the first one is back**: **Stay on the new one**, or **Go back with the next message**.
- **Wait for the reset, then go on.** Where no reset time is known, Codeg asks.
- **Stop** — the conversation says why and stops there.

**3. Sub-agents and background work** — sub-agents, automations, to-dos, assistants and chat channels.

- **As new conversations** — the default. A sub-agent follows its parent if you picked the parent's connection by hand.
- **The one of the parent conversation.** Work without a parent goes by the first question.
- **Always …** — one you choose, and no other.

**Leave for me** keeps a share for yourself. Set it to 20% or 50%, and background work leaves a connection alone once less than that is left. A sub-agent you're waiting for still gets one if there's no other. It needs a limit Codeg can read.

### Limit a folder {#folders}

To keep work and private accounts apart, open the folder's menu → **Connections…**, choose **Only the checked ones**, and check those the folder may use. New conversations, automatic switching and background work all keep to it, and a worktree uses its repository's setting. If nothing is left for an agent, Codeg says so instead of using another connection.

## Choose one in a conversation {#choose}

Once an agent has two connections, the row below the message box shows the one in use, on the right: an icon in the connection's colour and its name, or the icon alone where there isn't room. Click it to see the others, what's left on each, and how the conversation would go on there.

In a new conversation your pick applies right away. Later, it applies **from the next message on**, even if you pick while the agent is still replying. Click the one in use to take the pick back. If the current one runs out before that, the conversation goes on with the one you picked.

If the other connection doesn't have the model you're using, Codeg asks once which one to take there and remembers it.

**Don't switch this conversation automatically,** in the same menu, keeps a conversation where it is. When its connection can't be used, Codeg asks. You can still switch it yourself.

### What goes along {#what-goes-along}

What you see in Codeg always stays complete. What the agent still knows follows one rule for every agent, and the menu says it before you choose:

| In the menu | What it means | When |
| ----------- | ------------- | ---- |
| **Continues the same session** | The agent goes on as if nothing had happened | Both connections keep their sessions in the same folder. API keys, model providers and what you use in the terminal do, and so do accounts that [share one history](#shared-history). Since **0.62.1** this goes for **Codex** across providers, too |
| **Continues its earlier session, told what happened since** | The session the conversation left there goes on, and gets to know what was said meanwhile | Going back to a connection or an agent this conversation has been on |
| **Takes only the latest messages along** | A new session that's told what you asked for first, which files changed, what's still open in the plan, and the latest messages: about 20,000 tokens at most. Most agents can look up the rest when they need it | Everything else: the first time it goes to an account with a folder of its own, unless you [keep the whole conversation](#keep-all), or to [another agent](/guide/conversations#switch-agent). The menu says why |

Sometimes the other side turns out not to be able to read the session, for instance when Codex has compacted it with another provider. Your message is then answered in a new session that's told the latest, and a line in the conversation says so.

Commands and sub-agents running in the background belong to the old session. If you pick another connection while some are running, Codeg asks whether to **stop and switch**.

A line in the conversation marks each switch.

### Keep the whole conversation {#keep-all}

Since **0.62.1**, **Claude Code**, **Codex** and **Pi** can take everything along to a connection that keeps its sessions in another folder. Turn on **Keep the whole conversation** in the same menu before you pick it. Codeg copies the session's files to that folder, and the agent goes on there as if nothing had happened. When you go back, what was added since goes along too.

It's off unless you turn it on: the other connection reads the whole session again, which uses some of its limit. The menu says about how many tokens that is. If it can't be done after all, the conversation goes on with only the latest messages and says so.

### Another agent {#another-agent}

The conversation can go to another **agent** as well, from the composer's settings button. → [Switch to another agent](/guide/conversations#switch-agent)

## When one runs out {#when-one-runs-out}

If Codeg is set to ask, the conversation stops and shows a card:

- **Switch to … and continue** goes on with the same task on the next connection. The button names it, and the model if that changes.
- **Continue by itself at …** waits for the reset and then goes on. You can close Codeg or let the computer sleep: it goes on once Codeg runs again. Until then you can **Cancel**, or use another connection instead.
- **Other** has the remaining connections, **Another agent**, **Add connection** and **Don't continue**. If the agent has nothing else to go on with, **Continue with another agent** is a button of its own.

Two checkboxes save you from answering again. **Do the same for the other conversations stopped here** settles them all at once; it counts only those that can go on the same way. **Always do this from now on** saves your answer as the rule for this agent.

The same card appears on your phone. Answer it in one place, and it's settled everywhere.

Other reasons look the same, with a button that fits:

| Reason | The card offers |
| ------ | --------------- |
| The balance is empty | **I've topped up, try again** |
| The sign-in ran out | **Sign in again** |
| The key isn't accepted | **Change the key** |
| The service can't be reached | **Try again** |
| You turned the connection off | **Turn it on again** |
| You removed it | Another connection to go on with |
| The folder no longer allows it | Another connection, or **Choose what this folder uses** |

Good to know:

- **A conversation whose connection is gone never moves by itself,** not even if only one other is left. A work conversation doesn't end up on your private account.
- **Background work finishes first.** Before an automatic switch, Codeg waits up to ten minutes for running commands and sub-agents, then stops them and says so. **Switch now and stop them** does it at once.
- **No message is sent twice.** If Codeg can't be sure the agent received the last one, it asks.
- **A reset can turn out to be late.** Codeg checks again at most twice, then asks.

### While nobody is watching {#unattended}

Automations, to-dos and assistants can't answer a card. If your rule is to switch, they switch. If it's to ask or to wait, they wait for the reset, an automation at most until its next run is due. If no reset time is known, the work ends and you're notified.

If an agent has no connection at all, its background work stops at once and says why. Codeg doesn't use another agent instead. Add a connection, and automations run again from the next time; for a to-do, click **Retry**.

## Use one in the terminal too {#terminal}

What you add in Codeg stays in Codeg. To let the terminal use it as well, open the connection and click **Use in the terminal too**. Codeg shows what the terminal uses now and which files it will change, and keeps a copy of them.

This is done once and isn't kept in step afterwards. To go back, do the same on the other connection.

What the terminal used before leaves the list, since the list shows what the terminal uses as one connection. If it's a key you'll need again, save it as a model provider first. A Claude Code or Codex account stays signed in, and you can add it again under **Add connection**. For OpenCode and Pi, nothing leaves the list.

The button is there for connections to a model provider in **Claude Code**, **Codex**, **Gemini**, **OpenCode** and **Pi**. For Claude Code and Codex it's also there for the account you're signed in to in the terminal, when an address or key in the agent's settings is used instead of it. An account in a folder of its own doesn't have it.

Apart from this, Codeg changes the terminal's settings in one case: you change the address or key of a model provider, and the terminal was using exactly the old one.

## Change, turn off or remove one {#change}

Click a connection to open it. Depending on its kind you'll find:

- **Name** and **Color**, and its sign-in: **Sign in again**, **Check again**, **Sign out**.
- **Settings folder**: where its sign-in, settings and sessions are.
- What's left of its limits, in detail.
- **Model provider** and **Models**: which of the provider's models the agent uses for what.
- **New conversations start with**, a default model for this connection, and **Without the same model, go on with** — the one used when a conversation is switched here by itself. **Don't switch to this one** rules that out.
- **Save as a model provider**, for an address and key from the terminal, so that other agents can use them.
- **Advanced**: ID and **Environment variables**, one `NAME=value` per line, added to the agent's own.

**Turn off** keeps the connection but uses it nowhere. **Remove** takes it off the list. A dialog says beforehand what that means:

- Conversations are kept. To go on with one, you pick another connection.
- A key you entered for it is deleted.
- The sign-in and settings of the terminal stay as they are. The connection doesn't come back by itself; to have it again, click **Add connection**, where it's at the top.
- A model provider stays under **Model Providers**.
- For an account you added, you can **sign out of the account too**. Its folder stays as long as another account shares it.
- Anything set to always use it goes back to the rules.

You can remove the last one too. The agent then can't start conversations until you add another. You can still write a message: Codeg asks what to run on and sends it once that's settled.

## Backup and other computers {#backup-and-sync}

- A [**backup**](/reference/settings/system#backup) includes your connections with their API keys, order and rules. Sign-ins are the agents' own files and aren't in it, so after a restore on another computer you sign in again. A conversation that was waiting for a reset asks you again.
- [**Configuration sync**](/reference/settings/system#configuration-sync) carries model providers with their keys, the connections that use them, their order and your answers to the three questions. Sign-ins stay on the computer they were made on.

## Next steps

- [**Authentication & Models**](/guide/authentication) — signing in, API keys and the Model Providers page.
- [**Token Usage**](/guide/token-usage#subscription-limits) — where each limit comes from.
- [**Working with Agents**](/guide/agents) — readiness, settings and starting a conversation.
