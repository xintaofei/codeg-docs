---
title: 写第一个扩展
description: 把一个小扩展从空文件夹一路做成一个包——清单、声明式面板、事件、钩子、命令、模型工具和设置——构建、检查、加载进 Codeg、测试，最后打包。
---

# 写第一个扩展

本页从一个空文件夹开始，做出一个小扩展 **Turn log**。它统计今天智能体完成的回合数并显示在状态栏，在工作区面板里列出最近的回合，拒绝包含你在设置里指定的词的提示词，可以从命令面板把计数清零，还给智能体一个报告今天数字的工具。一路下来会用到扩展能做的大部分事情；细节见[清单](/zh/reference/extensions/manifest)、[进程协议](/zh/reference/extensions/protocol)和 [SDK](/zh/reference/extensions/sdk) 参考。

::: tip 让智能体来做
Codeg 自带一个把这些都教给智能体的技能：[编写扩展技能](/zh/reference/extensions/#let-an-agent-write-it)。先读一遍本页，仍然有助于你检查智能体写的东西。
:::

## 开始之前 {#before-you-start}

- Codeg 后端所在机器上有 **Node.js 20 或更新版本**，以及 npm。
- PATH 上有 **`codeg-cli`**——见[获取命令](/zh/guide/command-line#get-the-command)。在 Codeg 自己的终端里它已经在了。
- **扩展已打开**（默认就是开的）：设置 → 常规 → 实验性 → **扩展**。还要打开 `codeg-cli extension dev` 需要的[命令行访问](/zh/reference/settings/system#command-line-access)。

## 创建工程 {#create-the-project}

```sh
codeg-cli extension init turn-log --template panel --id acme.turn-log
cd turn-log
npm install
```

`panel` 模板写出 `codeg-extension.json`、`panels/main.json`、`src/index.ts`、`build.mjs`、`package.json`、`tsconfig.json`、`README.md` 和 `.gitignore`。工程根目录放源码；`npm run build` 在 `dist/` 里组装出**包**——Codeg 安装的就是它。清单里的每个路径都是包内的路径。删掉 `panels/main.json`：这个扩展用自己的面板。

## 写清单 {#write-the-manifest}

把 `codeg-extension.json` 换成下面的内容。如果 `init` 写的 `codeg` 范围和这里不同，保留 `init` 写的：那是你的 `codeg-cli` 的版本，范围不包含你在用的 Codeg 时检查不会通过。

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

- **`runtime`** 让扩展有一个进程：包里的 `dist/index.js`，由构建从 `src/index.ts` 生成。
- **`capabilities`** 是用户要同意的内容。`prompt.before` 钩子需要 `hooks:prompt`，`turn.completed` 事件需要 `events:turn`；面板、状态栏、命令、工具、设置和存储都不需要。
- **`onError: "pass"`** 表示钩子失败——出错、超时——时让提示词照常发出，就像扩展没有应答一样。

## 画面板 {#draw-the-panel}

新建 `panels/log.json`，一份 json-render spec。列表为状态里 `turns` 数组的每一项重复一行，按钮向进程重新要一次列表，并把应答写回 `/turns`：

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

## 写进程 {#write-the-process}

替换 `src/index.ts`：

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

要注意的地方：

- **每个处理函数都在 `activate` 里注册**，而且每个都在清单里声明过。只有其中一边的，永远不会运行。
- **`activate` 里没有 await 任何宿主调用。** `codeg.storage.get` 在那里开始、在握手之后完成，每个读写记录的处理函数都先等它（`restored`），所以先完成的回合不会丢。`activate` 里调用的 `codeg.statusBar.set` 随握手发出，所以计数立刻就能显示。
- **钩子只读取和返回。** 钩子里可以调用只读方法、`log`、`notify/*`、`ui/*`、`storage/*`、`settings/get` 和 `secrets/*`；别的都要等它返回之后再调用（见[钩子期间的调用](/zh/reference/extensions/protocol#calls-during-hooks)）。
- **什么都不写到 stdout。** 它承载协议；`codeg.log` 写入扩展的日志。

## 构建和检查 {#build-and-check}

```sh
npm run build
codeg-cli extension validate dist
```

`validate` 离线检查这个包——清单和它的规则、清单提到的文件、授权和同意指纹——并列出代码调用了、而 Codeg 没有的宿主方法。把它报告的错误全部改掉，再构建一次。这个命令和其他每个命令都要指向 `dist`：工程根目录不是包。

## 加载进 Codeg {#load-it-into-codeg}

```sh
codeg-cli extension dev dist
```

`dev` 显示授权内容，请你信任这个文件夹，然后把它链接为 `dev:acme.turn-log`——接着跟踪它的日志，直到你按 Ctrl-C，那会取消链接。在另一个终端里每改一次就重新构建：Codeg 会重启进程并刷新它的面板。授权有变化时——新的 capability、钩子、事件或工具——它会停下来，等你在[驾驭工程](/zh/guide/harness) → **扩展**里或重新运行 `dev` 时再次同意。然后试一试：

1. 状态栏显示 **Turns today: 0**。在任意会话里完成一个回合，它就会加一。
2. 在工作区侧边面板里打开 **Turn log** 标签；**Refresh** 列出最近的回合。
3. 在[驾驭工程](/zh/guide/harness) → **扩展**里打开这个扩展的**设置**，在 **Blocked words** 里填一个词，再发一条含这个词的提示词：提示词留在输入框里，并显示原因。
4. 从命令面板（`Mod+Shift+P`）运行 **Turn log: start counting again**，或者点状态栏项。
5. 在新会话里，让智能体调用 `ext_turn-log__turn-stats` 工具。

不用界面，在终端里也能做同样的事：

```sh
codeg-cli extension emit dist turn.completed --data '{"agent":"codex","origin":"prompt","stopReason":"end_turn"}'
codeg-cli extension request dist log refresh
codeg-cli extension logs dev:acme.turn-log
```

## 测试 {#test-it}

`@spacering-net/codeg-extension/testing` 让扩展在模拟的 Codeg 宿主中运行。下面的 Vitest 5 测试步骤使用 Node.js 24。

```sh
npm install --save-dev vitest@5
npm pkg set scripts.test="vitest run"
```

新建 `test/turn-log.test.ts`：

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

运行 `npm test`。测试宿主像 Codeg 那样检查调用——没授予的 capability、钩子里不许发起的调用，会和在 Codeg 里一样失败。

## 打包和发布 {#pack-and-publish}

```sh
codeg-cli extension pack dist
```

`pack` 会生成 `acme.turn-log-0.1.0.zip` 并打印包的树哈希。每次发布时，同步提高 `codeg-extension.json` 和 `package.json` 中的 `version`。已保存的设置需要迁移时，提高 `settings.version`。[发布扩展](/zh/reference/extensions/#publish-an-extension)

测试完后要继续用 Turn log，可以将 `dist` 的绝对路径传给 `codeg-cli extension install`，并在安装预览中确认。然后解除开发链接。如果之前用了 `dev --no-follow`，运行 `codeg-cli extension unlink acme.turn-log`。测试时保存的设置和数据属于开发实例，请为已安装的副本单独配置。

## 后续步骤 {#next-steps}

- [SDK](/zh/reference/extensions/sdk)——`codeg` 对象、面板构造辅助、iframe 桥和测试宿主提供的一切。
- [清单](/zh/reference/extensions/manifest)——其他贡献：iframe 面板、MCP 服务器、智能体、主题、快捷消息、自动化模板。
- [进程协议](/zh/reference/extensions/protocol)——四个钩子和十四个事件的完整说明。
- [官方示例](https://github.com/spacering-net/codeg-extension-examples)——Jira、危险命令拦截、Sentry 和一个主题。Jira 0.2.1 展示了一个用 React 和 [UI 套件](/zh/reference/extensions/sdk#codeg-extension-ui)做的整页面板：以列表或看板浏览 Jira Cloud 和 Data Center 的 issue，把 issue 作为 Codeg 看板任务开始处理，让它的状态和任务保持同步，评论和状态变更先进入待回写队列、等你确认后发布，用[顶部按钮](/zh/reference/extensions/sdk#page-actions)刷新、打开带计数的待回写队列和打开设置，给智能体的工具，以及聊天旁一个[跟随窗口](/zh/reference/extensions/sdk#following-the-window)、显示当前 issue 的声明式面板。
