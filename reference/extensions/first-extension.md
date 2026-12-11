---
title: Write your first extension
description: A walk through one small extension from an empty folder to a package — the manifest, a declarative panel, an event, a hook, a command, a model tool and settings — built, checked, loaded into Codeg, tested and packed.
---

# Write your first extension

This page builds one small extension, **Turn log**, from an empty folder. It counts the turns agents finish today and shows the count in the status bar, lists the latest turns in a workspace panel, refuses prompts that contain words you name in its settings, resets the count from the command palette, and gives agents a tool that reports today's numbers. Along the way it uses most of what an extension can do; the [manifest](/reference/extensions/manifest), [process protocol](/reference/extensions/protocol) and [SDK](/reference/extensions/sdk) references have the details.

::: tip Let an agent do it
Codeg comes with a skill that teaches agents all of this: [the authoring skill](/reference/extensions/#let-an-agent-write-it). Reading this page first still helps you check what the agent writes.
:::

## Before you start {#before-you-start}

- **Node.js 20 or later** on the machine Codeg's backend runs on, and npm.
- **`codeg-cli`** on your PATH — see [Get the command](/guide/command-line#get-the-command). In Codeg's own terminals it's already there.
- **Extensions on** (the default): Settings → General → Experimental → **Extensions**. And [Command-line access](/reference/settings/system#command-line-access) on, which `codeg-cli extension dev` needs.

## Create the project {#create-the-project}

```sh
codeg-cli extension init turn-log --template panel --id acme.turn-log
cd turn-log
npm install
```

The `panel` template writes `codeg-extension.json`, `panels/main.json`, `src/index.ts`, `build.mjs`, `package.json`, `tsconfig.json`, `README.md` and `.gitignore`. The project root holds the sources; `npm run build` assembles the **package** — what Codeg installs — in `dist/`. Every path in the manifest is a path inside the package. Delete `panels/main.json`: this extension uses its own panel.

## Write the manifest {#write-the-manifest}

Replace `codeg-extension.json` with the following. Keep the `codeg` range `init` wrote if it differs: it's the version of your `codeg-cli`, and a range that leaves out the Codeg you use fails the check.

```json
{
  "format": 1,
  "id": "acme.turn-log",
  "version": "0.1.0",
  "codeg": ">=0.52.0",
  "api": 1,
  "title": { "en": "Turn log", "zh-CN": "回合记录" },
  "description": { "en": "Counts finished turns, lists them in a panel and refuses prompts with words you name." },
  "icon": "activity",
  "runtime": { "node": ">=20", "main": "dist/index.js" },
  "capabilities": ["hooks:prompt", "events:turn"],
  "contributes": {
    "settings": {
      "version": 1,
      "fields": [
        {
          "key": "blockedWords",
          "type": "string",
          "title": { "en": "Blocked words" },
          "description": { "en": "One per line. A prompt that contains any of them is refused." },
          "multiline": true,
          "default": ""
        }
      ]
    },
    "panels": [
      {
        "id": "log",
        "title": { "en": "Turn log" },
        "icon": "activity",
        "placements": ["workspace"],
        "ui": "declarative",
        "entry": "panels/log.json"
      }
    ],
    "statusBar": [{ "id": "today" }],
    "commands": [{ "id": "reset", "title": { "en": "Turn log: start counting again" } }],
    "tools": [
      {
        "id": "turn-stats",
        "description": { "en": "Today's finished turns in Codeg: the total and the count per agent." },
        "input": { "type": "object", "properties": {} }
      }
    ],
    "hooks": [{ "event": "prompt.before", "onError": "pass" }],
    "events": ["turn.completed"]
  }
}
```

- **`runtime`** gives the extension a process: `dist/index.js` in the package, which the build makes from `src/index.ts`.
- **`capabilities`** are what the user agrees to. The `prompt.before` hook needs `hooks:prompt` and the `turn.completed` event needs `events:turn`; the panel, status bar, command, tool, settings and storage need none.
- **`onError: "pass"`** means a failure of the hook — an error, a timeout — lets the prompt through, as if the extension hadn't answered.

## Draw the panel {#draw-the-panel}

Create `panels/log.json`, a json-render spec. The list repeats one row per item of the state's `turns` array, and the button asks the process for the list again, writing the answer back to `/turns`:

```json
{
  "root": "main",
  "elements": {
    "main": { "type": "Card", "props": { "title": "Turns today" }, "children": ["list", "refresh"] },
    "list": {
      "type": "Stack",
      "props": { "direction": "vertical", "gap": "sm" },
      "repeat": { "statePath": "/turns" },
      "children": ["row"]
    },
    "row": { "type": "Stack", "props": { "direction": "horizontal", "gap": "sm" }, "children": ["agent", "reason"] },
    "agent": { "type": "Text", "props": { "text": { "$item": "agent" } }, "children": [] },
    "reason": { "type": "Badge", "props": { "text": { "$item": "stopReason" } }, "children": [] },
    "refresh": {
      "type": "Button",
      "props": { "label": "Refresh" },
      "on": { "press": { "action": "codeg.request", "params": { "name": "refresh", "resultPath": "/turns" } } },
      "children": []
    }
  },
  "state": { "turns": [] }
}
```

## Write the process {#write-the-process}

Replace `src/index.ts`:

```ts
import { defineExtension } from "@spacering-net/codeg-extension"

interface Turn {
  at: string
  agent: string
  stopReason: string
}

interface Log {
  date: string
  turns: Turn[]
}

const KEY = "log"
const STATUS = "today"
const PANEL = "log"

/** Today's date in UTC, YYYY-MM-DD. */
const today = (): string => new Date().toISOString().slice(0, 10)

function blockedWords(values: Readonly<Record<string, unknown>>): string[] {
  const text = typeof values.blockedWords === "string" ? values.blockedWords : ""
  return text
    .split("\n")
    .map((word) => word.trim().toLowerCase())
    .filter((word) => word !== "")
}

export default defineExtension({
  activate(codeg) {
    let log: Log = { date: today(), turns: [] }
    let words = blockedWords(codeg.settings.initial)
    codeg.settings.onDidChange(({ values }) => {
      words = blockedWords(values)
    })

    /** Starts a new day's log once the date has changed. */
    const rollOver = (): void => {
      if (log.date !== today()) log = { date: today(), turns: [] }
    }
    const latest = (): Turn[] => {
      rollOver()
      return log.turns.slice(-20).reverse()
    }
    const show = (): void => {
      const turns = latest()
      codeg.statusBar.set(STATUS, {
        text: `Turns today: ${log.turns.length}`,
        icon: "activity",
        tooltip: "Turn log: click to start counting again",
        command: { id: "reset" },
      })
      codeg.panels.post(PANEL, { state: { "/turns": turns } })
    }
    // One save at a time, each with the log as it was when asked.
    let saving: Promise<unknown> = Promise.resolve()
    const save = (): Promise<unknown> => {
      const value: Log = { date: log.date, turns: [...log.turns] }
      saving = saving
        .then(() => codeg.storage.set({ key: KEY, value }))
        .catch((error: unknown) => {
          codeg.log.warn("could not save the log", { error: String(error) })
        })
      return saving
    }

    show()
    // What earlier runs stored. Started here, not awaited: host calls are
    // served once the handshake completes, and awaiting one inside activate
    // would stall it. Every handler that reads or changes the log waits for it.
    const restored: Promise<void> = codeg.storage
      .get({ key: KEY })
      .then(
        (stored) => {
          const kept = stored.value as Log | undefined
          if (stored.found && kept?.date === today()) {
            log = { date: kept.date, turns: [...kept.turns] }
          }
        },
        (error: unknown) => {
          codeg.log.warn("could not read the log", { error: String(error) })
        }
      )
      .then(() => show())

    codeg.events.on("turn.completed", async (event) => {
      await restored
      rollOver()
      log.turns.push({
        at: new Date().toISOString(),
        agent: event.agent,
        stopReason: event.stopReason,
      })
      show()
      await save()
    })

    codeg.hooks.on("prompt.before", (input) => {
      const text = input.text.toLowerCase()
      const word = words.find((candidate) => text.includes(candidate))
      if (word === undefined) return
      return { deny: { reason: `Turn log refuses prompts that contain "${word}".` } }
    })

    codeg.commands.register("reset", async () => {
      await restored
      log = { date: today(), turns: [] }
      show()
      await save()
    })

    codeg.panels.handle(PANEL, "refresh", async () => {
      await restored
      show() // also after midnight, so the status bar agrees
      return latest()
    })

    codeg.tools.handle("turn-stats", async () => {
      await restored
      show()
      const byAgent: Record<string, number> = {}
      for (const turn of log.turns) byAgent[turn.agent] = (byAgent[turn.agent] ?? 0) + 1
      return { date: log.date, total: log.turns.length, byAgent }
    })
  },
})
```

What to notice:

- **Every handler is registered inside `activate`**, and every one of them is declared in the manifest. One without the other never runs.
- **No host call is awaited in `activate`.** `codeg.storage.get` starts there and finishes after the handshake, and every handler that touches the log waits for it (`restored`), so a turn that finishes first isn't lost. `codeg.statusBar.set` called in `activate` goes out with the handshake, so the count shows at once.
- **The hook only reads and returns.** A hook may call read-only methods, `log`, `notify/*`, `ui/*`, `storage/*`, `settings/get` and `secrets/*`; anything else waits until it has returned (see [Calls during hooks](/reference/extensions/protocol#calls-during-hooks)).
- **Nothing is written to stdout.** It carries the protocol; `codeg.log` writes to the extension's log.

## Build and check {#build-and-check}

```sh
npm run build
codeg-cli extension validate dist
```

`validate` checks the package offline — the manifest and its rules, the files it names, the grants and the consent fingerprint — and lists host methods the code calls that Codeg doesn't have. Fix every error it reports and build again. Point it, and every other command, at `dist`: the project root isn't the package.

## Load it into Codeg {#load-it-into-codeg}

```sh
codeg-cli extension dev dist
```

`dev` shows the grants, asks you to trust the folder, and links it as `dev:acme.turn-log` — then follows its log until you press Ctrl-C, which unlinks it. In another terminal, rebuild after each change: Codeg restarts the process and refreshes its panel. A change to the grants — a new capability, hook, event or tool — stops it instead until you agree again, in [Harness Engineering](/guide/harness) → **Extensions** or by running `dev` again. Then try it:

1. The status bar shows **Turns today: 0**. Finish a turn in any conversation and it counts up.
2. Open the **Turn log** tab in a workspace's side panel; **Refresh** lists the latest turns.
3. In [Harness Engineering](/guide/harness) → **Extensions**, open the extension's **Settings**, put a word in **Blocked words**, and send a prompt with it: the prompt stays in the composer with the reason.
4. Run **Turn log: start counting again** from the command palette (`Mod+Shift+P`), or click the status bar item.
5. In a new conversation, ask the agent to call the `ext_turn-log__turn-stats` tool.

The same from a terminal, without the UI:

```sh
codeg-cli extension emit dist turn.completed --data '{"agent":"codex","origin":"prompt","stopReason":"end_turn"}'
codeg-cli extension request dist log refresh
codeg-cli extension logs dev:acme.turn-log
```

## Test it {#test-it}

`@spacering-net/codeg-extension/testing` runs the extension against a fake Codeg. Use Node.js 24 for the Vitest 5 test setup below.

```sh
npm install --save-dev vitest@5
npm pkg set scripts.test="vitest run"
```

Create `test/turn-log.test.ts`:

```ts
import type { Capability } from "@spacering-net/codeg-extension"
import { createTestHost } from "@spacering-net/codeg-extension/testing"
import { describe, expect, it, vi } from "vitest"

import extension from "../src/index.js"

const grantedCapabilities: Capability[] = ["hooks:prompt", "events:turn"]

describe("turn log", () => {
  it("refuses a prompt with a blocked word", async () => {
    const host = createTestHost({ grantedCapabilities, settings: { blockedWords: "password\n" } })
    await host.load(extension)
    const out = await host.runHook("prompt.before", {
      agent: "claude_code",
      kind: "prompt",
      origin: { kind: "user" },
      text: "Print the PASSWORD",
    })
    expect(out?.deny?.reason).toContain("password")
    await host.unload()
  })

  it("counts finished turns", async () => {
    const host = createTestHost({ grantedCapabilities })
    await host.load(extension)
    await host.emit("turn.completed", { agent: "codex", origin: "prompt", stopReason: "end_turn" })
    await vi.waitFor(() => expect(host.statusBar.get("today")?.text).toBe("Turns today: 1"))
    expect(await host.callTool("turn-stats", {})).toMatchObject({ total: 1, byAgent: { codex: 1 } })
    await host.unload()
  })
})
```

Run `npm test`. The test host checks calls the way Codeg does — a capability you didn't grant, or a call a hook may not make, fails the same way it would in Codeg.

## Pack and publish {#pack-and-publish}

```sh
codeg-cli extension pack dist
```

`pack` writes `acme.turn-log-0.1.0.zip` and prints the package's tree hash. For each release, raise `version` in both `codeg-extension.json` and `package.json` together. Raise `settings.version` when the saved settings need migration. [Publish an extension](/reference/extensions/#publish-an-extension)

To keep using Turn log after testing it, pass the absolute path to `dist` to `codeg-cli extension install` and confirm the install preview. Then remove the development link. If you used `dev --no-follow`, run `codeg-cli extension unlink acme.turn-log`. Your test settings and data belong to the development instance, so set up the installed copy separately.

## Next steps {#next-steps}

- [SDK](/reference/extensions/sdk) — everything the `codeg` object, the panel builders, the iframe bridge and the test host offer.
- [Manifest](/reference/extensions/manifest) — the other contributions: iframe panels, MCP servers, agents, themes, quick messages, automation templates.
- [Process protocol](/reference/extensions/protocol) — the four hooks and the fourteen events in full.
- [Official examples](https://github.com/spacering-net/codeg-extension-examples) — Jira, command guard, Sentry and a theme. Jira 0.2.1 shows a full page built with React and the [UI kit](/reference/extensions/sdk#codeg-extension-ui): Jira Cloud and Data Center issues as a list or a board, an issue started as a Codeg board task, its status kept in step with the task, comments and status changes waiting in a writeback queue until you publish them, [header actions](/reference/extensions/sdk#page-actions) to refresh, open the queue with its count, and open the settings, tools for agents, and a declarative panel beside the chat that [follows the window](/reference/extensions/sdk#following-the-window) to show the current issue.
