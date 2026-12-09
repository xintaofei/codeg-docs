---
title: SDK
description: 写给扩展作者的 @spacering-net/codeg-extension SDK——defineExtension、codeg 对象和每个注册辅助函数、宿主调用和错误、面板 spec 构造辅助、iframe 桥和测试宿主。
---

# SDK

`@spacering-net/codeg-extension` 是用 TypeScript 或 JavaScript 写扩展代码的 SDK。它替你讲[进程协议](/zh/reference/extensions/protocol)，把[宿主 API](/zh/reference/extensions/host-api) 变成带类型的方法，还带有面板的构造辅助、iframe 面板用的桥和测试用的假 Codeg。本页列出它四个入口各提供什么；[写第一个扩展](/zh/reference/extensions/first-extension)在一个小扩展里用到了其中大部分。

每个线上类型——清单、钩子的输入和输出、事件的载荷、每个宿主方法的参数和结果——都从 `@spacering-net/codeg-extension` 导出，名字和 Codeg 源码里的一样（`PromptBeforeInput`、`SessionOpenOutput`、`TurnCompletedEvent`、`CreateConversationParams`……），由 Codeg 的 schema 生成。本页没讲到的字段，以这些类型为准。

## `defineExtension` {#defineextension}

入口模块——清单里的 `runtime.main`，通常是由 `src/index.ts` 构建出的 `dist/index.js`——默认导出 `defineExtension` 的返回值：

```ts
import { defineExtension } from "@spacering-net/codeg-extension"

export default defineExtension({
  activate(codeg) {
    // register handlers here
  },
  deactivate() {
    // optional
  },
})
```

| 成员 | 必填 | 作用 |
| --- | --- | --- |
| `activate(codeg)` | 是 | 每个进程调用一次，在握手期间。所有处理函数都在这里注册，也可以在它返回的 promise 落定之前异步注册。必须在 10 秒的握手时限内完成。迁移模式下不调用。 |
| `deactivate()` | 否 | Codeg 停止进程（`shutdown`）时调用，进程组被结束前有 2 秒清理。 |
| `migrateSettings(params, context)` | 否 | 应答 `settings/migrate`；清单写了 `settings.migrate: true` 时需要。收到 `{ fromVersion, value, setSecretKeys? }`，返回新的设置值。`context.codeg` 只提供 `log` 和 `settings.get`。 |

- **自动启动。** Codeg 启动进程时设置 `CODEG_EXTENSION_ID`，`defineExtension` 随即自己在 stdin 和 stdout 上运行 JSON-RPC 客户端。在别处——测试、打包工具——它只返回这个扩展。`extension.run({ transport? })` 在另一个行传输上运行它。
- **stdout 归协议所有。** 不要往里写（`console.log`），用 [`codeg.log`](#logging)。stderr 上的行进入扩展的日志。
- **`activate` 返回时注册了什么，Codeg 就发什么。** SDK 在 `initialize` 的应答里报告注册了的钩子、事件、命令、面板和工具；Codeg 只给进程发它的清单声明了、而且它注册了的。
- **不要在 `activate` 里 await 宿主调用。** `activate` 期间发起的调用要等握手完成才发出，await 它就会卡住握手；5 秒之后这些调用以 `invalid_state` 失败。先把工作启动，让它稍后完成。`activate` 里调用的 `codeg.statusBar.set` 和 `codeg.nav.setBadge` 作为初值随握手发出；`codeg.log` 的行和 `codeg.panels.post` 在握手完成后发出。
- `initializeParams()` 返回进程收到的 `initialize` 参数（握手之前是 `undefined`）。`EXTENSION_ID_ENV` 和 `EXTENSION_DATA_DIR_ENV` 是 Codeg 设置的两个环境变量的名字。

## `codeg` 对象 {#the-codeg-object}

`activate` 收到 `codeg` 对象：Codeg 告诉进程的信息、按命名空间分组的宿主 API，以及注册辅助函数。

| 成员 | 是什么 |
| --- | --- |
| `codeg.extension` | `id`、`instance`（`<id>`，[本地开发链接](/zh/guide/extensions#develop-locally)是 `dev:<id>`）、`activation`、`name`、`version`、`dataDir` |
| `codeg.api` | Codeg 讲的宿主 API 版本，`{ major, minor }` |
| `codeg.codegVersion` | Codeg 的版本 |
| `codeg.locale` | Codeg 的界面语言，例如 `zh-CN`：进程启动时的语言，之后随每次切换更新 |
| `codeg.onDidChangeLocale(listener)` | 用户切换 Codeg 的界面语言后，以新语言调用（SDK 1.1.0 起）。进程已经写出的文字（比如状态栏）要在这里用新语言重写一遍 |
| `codeg.platform` | 后端的平台键，例如 `linux-x86_64` |
| `codeg.mode` | `normal`，或 `migrate` |
| `codeg.grantedCapabilities` | 用户授予的 capability |
| `codeg.<namespace>.<method>(params, options?)` | 一个宿主 API 请求，例如 `codeg.conversations.sendPrompt({ id, text })`——见[宿主调用](#host-calls) |
| `codeg.has(method)` | Codeg 是否提供这个方法（`"tasks/addNote"`）：它在 Codeg 的方法表里，而且 API 的小版本不低于方法的 `since`。不检查 capability。 |
| `codeg.call(method, params, options?)` | 按名字调用一个宿主请求 |
| `codeg.notify` | `notify/*` 方法（`codeg.notify.toast({ message })`）；也可以写成 `codeg.notify(method, params)`，按名字发送任意宿主通知 |

每个注册辅助函数都返回一个 `Disposable`，它的 `dispose()` 移除处理函数：

| 辅助函数 | 处理函数 | 说明 |
| --- | --- | --- |
| `codeg.hooks.on(event, handler)` | `(input, { event, signal }) => output` | 每个钩子一个处理函数，再注册会替换。返回空、`null` 或 `{}` 表示不改动；抛错算失败，由钩子的 `onError` 决定。钩子名不认识时抛错。 |
| `codeg.events.on(event, handler)` | `(payload, event) => void` | 一个事件可以有多个处理函数。事件名不认识时抛错。 |
| `codeg.commands.register(id, handler)` | `(args, { command, signal }) => result` | 结果交回运行命令的一方；命令面板忽略它。 |
| `codeg.panels.handle(panel, name, handler)` | `(input, { panel, name, where, signal }) => result` | 面板的一个具名请求：声明式面板的 `codeg.request` 动作，或 iframe 的 `request(name, input)`。`where` 里是窗口的 `folderId` 和 `conversationId`。 |
| `codeg.panels.handle(panel, handlers)` | `{ [name]: handler }` | 一次处理面板的多个请求。 |
| `codeg.tools.handle(id, handler)` | `(input, { tool, conversationId, signal }) => result` | 一个模型工具。输入已经符合工具的 `input` schema。字符串作为文本交给智能体；对象交出它的 JSON 文本加结构化内容。 |
| `codeg.contrib.handle(kind, id, handler)` | `(input, { kind, id, signal }) => result` | 应答第二阶段挂载点的 `contrib/request`——`kind` 是 `toolRender`、`slashCommand`、`attachmentSearch`、`attachmentResolve`、`workspaceBadges`、`newWorkspaceOptions`、`newWorkspaceApply` 或 `usageReport`，`id` 是贡献的 id。输入和结果按 kind 分别有类型（`ContribKinds`）；Codeg 会按该 kind 的 schema 检查结果。它们不在握手里列出，所以在 `activate` 之后注册也可以。 |

钩子、命令、面板请求和工具处理函数的上下文里有一个 `signal`，会在 Codeg 放弃这个请求时被中止——时限到了、用户取消了，或者扩展正在停止；把它传给耗时的工作。事件处理函数没有上下文：事件不是请求。钩子运行期间只能调用部分宿主方法：见[钩子期间的调用](/zh/reference/extensions/protocol#calls-during-hooks)。从钩子处理函数里调用其他方法时，SDK 自己就会拒绝。

## 推送界面状态 {#pushing-ui-state}

这些调用发送通知，不返回值：

| 调用 | 作用 |
| --- | --- |
| `codeg.panels.post(panel, { spec?, state? })` | 替换声明式面板的整份 spec（不超过 256 KiB），和/或写入它的状态：`state` 把 JSON Pointer 映射到值（`{ "/items": [...] }`；`""` 替换整个状态）。 |
| `codeg.statusBar.set(id, { text?, icon?, tone?, tooltip?, command?, hidden? })` | 设置清单里的一个状态栏项，替换它的整个状态。`tone` 是 `neutral`、`attention`、`success`、`warning` 或 `error`；`command` 是扩展某个命令的 `{ id, args? }`；文字不超过 64 个字符，提示不超过 512 个。 |
| `codeg.nav.setBadge(panel, count, tone?)` | 声明了 `nav: { badge: true }` 的面板在侧栏那一行上的计数；`0` 隐藏它。`tone` 是 `attention` 或 `error`。 |

## 设置、存储和密钥 {#settings-storage-and-secrets}

| 调用 | 作用 |
| --- | --- |
| `codeg.settings.initial` | 进程启动时的设置，含密钥 |
| `codeg.settings.get()` | `{ values }`：现在的设置 |
| `codeg.settings.onDidChange(listener)` | 用户改了设置之后，以 `{ values }`（全部设置）调用 |
| `codeg.storage.get({ key })` | `{ found, value? }` |
| `codeg.storage.set({ key, value })` / `delete({ key })` / `keys({ prefix? })` | JSON 值，单个不超过 256 KiB、每个扩展不超过 5 MiB，以明文存在 Codeg 的数据库里 |
| `codeg.secrets.get({ key })` | `{ value? }` |
| `codeg.secrets.set({ key, value })` / `delete({ key })` | 不超过 2 KiB 的字符串，存在系统钥匙串里（服务器上是只有属主可读的文件） |

它们都不需要 capability。其他东西放进 `codeg.extension.dataDir`，那是扩展自己的目录。

## 日志 {#logging}

`codeg.log` 写入扩展的日志，Codeg 保留最近 500 行，同时写进它自己的运行日志：

```ts
codeg.log.info("synced", { count: 3 })
codeg.log.warn("rate limited")
codeg.log({ level: "debug", message: "fetched", data: { bytes: 512 } })
```

级别有 `error`、`warn`、`info`、`debug` 和 `trace`。`codeg-cli extension logs <id>` 在终端里显示日志。

## 宿主调用 {#host-calls}

每个宿主 API 请求都是它所在命名空间的一个方法——`codeg.conversations`、`codeg.permissions`、`codeg.folders`、`codeg.git`、`codeg.tasks`、`codeg.automations`、`codeg.notify`、`codeg.ui`、`codeg.storage`、`codeg.settings`、`codeg.secrets`、`codeg.agents`、`codeg.usage`——名字和[宿主 API 参考](/zh/reference/extensions/host-api#all-methods)一致：`conversations/sendPrompt` 就是 `codeg.conversations.sendPrompt(params)`。

- **选项。** 每个方法接受它的参数和可选的 `{ signal, timeoutMs }`。中止 signal 或超过 `timeoutMs`，调用就会被拒绝；如果请求已经发出，还会发送 `$/cancelRequest`。
- **错误。** Codeg 拒绝的调用以 `CodegError` 拒绝：`code` 是 `ErrorCode` 里的一个数（`ErrorCode.CapabilityDenied`、`NotFound`、`Conflict`、`Unavailable`、`Timeout`、`RateLimited`、`InvalidState`、`InvalidParams`……），`codeName` 是它的名字（`capability_denied`），另有 `message` 和 `data`。用 `isCodegError(error, ErrorCode.NotFound)` 判断。
- **以错误应答。** 处理函数抛出 `CodegError` 时，以它的错误码和消息应答——`throw new CodegError(ErrorCode.NotFound, "no such issue")`；抛出别的都应答 `internal_error`。
- **较新的方法。** 在主版本 1 之内，方法只增不减。依赖 `since` 高于 `1.0` 的方法之前，先查 `codeg.has(method)`。

## `@spacering-net/codeg-extension/spec` {#codeg-extension-spec}

[声明式面板](/zh/reference/extensions/manifest#contributes-panels)的类型和构造辅助：json-render spec 是 `{ root, elements, state? }`，每个元素是 `{ type, props, children?, slots?, visible?, on?, repeat?, watch? }`。

| 导出 | 构造什么 |
| --- | --- |
| `spec(root, elements, state?)` | 一份 spec；缺了 `root` 或某个子元素的键、或子元素成环时抛错 |
| `createSpec()` | 一个构造器：`.add(key, element)`、`.state(initial)`、`.build(root)`（检查同 `spec`） |
| `element(type, props, children?)` | 一个元素 |
| `state(path)` | `{ $state: path }`：从面板状态读的值 |
| `bindState(path)` | `{ $bindState: path }`：写回状态的表单值 |
| `item(field?)` | `{ $item: field }`：`repeat` 里当前条目的一个字段 |
| `request(name, input?, extra?)` | 一个 `codeg.request` 动作，由 `codeg.panels.handle` 应答 |
| `hostAction(name, params, extra?)` | Codeg 的任意动作，例如 `hostAction("codeg.openUrl", { url })` |
| `statePatch(entries)` | 给 `codeg.panels.post` 用的、检查过的状态补丁 |
| `panelPost(panel, update)` | 检查过的 `ui/panelPost` 参数 |

- **组件**（`KnownComponent`）：`Accordion`、`Alert`、`Avatar`、`Badge`、`Button`、`ButtonGroup`、`Card`、`Carousel`、`Checkbox`、`Collapsible`、`Dialog`、`Drawer`、`DropdownMenu`、`Grid`、`Heading`、`Image`、`Input`、`Link`、`Pagination`、`Popover`、`Progress`、`Radio`、`Select`、`Separator`、`Skeleton`、`Slider`、`Spinner`、`Stack`、`Switch`、`Table`、`Tabs`、`Text`、`Textarea`、`Toggle`、`ToggleGroup`、`Tooltip`，以及图表 `AreaChart`、`BarChart`、`LineChart`、`PieChart`、`RadarChart`、`RadialChart`、`ScatterChart`。
- **Codeg 的动作**（`HostAction`）：`codeg.request`（`{ name, input?, resultPath? }`——`resultPath` 是写入应答的 JSON Pointer）、`codeg.openConversation`（`conversationId`）、`codeg.openFolder`（`folderId`）、`codeg.openTask`（`taskId`）、`codeg.draftMessage`（`text`、`conversationId?`——填进输入框，不发送）、`codeg.openUrl`（`url`，在系统浏览器里打开）和 `codeg.copy`（`text`）。它们的参数可以是状态引用或条目引用。

```ts
import { element, item, request, spec } from "@spacering-net/codeg-extension/spec"

const board = spec(
  "list",
  {
    list: { ...element("Stack", { direction: "vertical" }, ["row"]), repeat: { statePath: "/issues" } },
    row: { ...element("Button", { label: item("title") }), on: { press: request("open", { key: item("key") }) } },
  },
  { issues: [] }
)
codeg.panels.post("board", { spec: board })
```

## `@spacering-net/codeg-extension/frame` {#codeg-extension-frame}

[iframe 面板](/zh/reference/extensions/manifest#contributes-panels)用的桥。把它打包进面板那个单独的 HTML 文件——通常打成 IIFE 脚本内联进页面，所以不能用顶层 `await`。用 `codeg-cli extension init` 建的工程开箱就这样构建：对 `"entry": "ui/board.html"`，`npm run build` 把 `src/ui/board.ts` 按浏览器打包，内联到 `src/ui/board.html` 的 `</body>` 之前（这个文件不存在时用一个带 `<div id="root"></div>` 的空白页），写成 `dist/ui/board.html`。

```ts
import { connect, type FrameContext } from "@spacering-net/codeg-extension/frame"

function render(issues: unknown, context: FrameContext): void {
  const root = document.getElementById("root")
  if (root) root.textContent = `${JSON.stringify(issues)} (${context.locale})`
}

async function main(): Promise<void> {
  const codeg = await connect()
  const issues = await codeg.request("list", { project: "PROJ" })
  render(issues, codeg.context)
  codeg.onContext((context) => render(issues, context))
  codeg.autoResize()
}

void main()
```

`connect(options?)` 向父窗口发出握手，Codeg 应答后以一个客户端兑现。选项：`timeoutMs`（默认 10 秒）、`document`、`parent`，以及 `applyTheme`（默认 `true`：把 Codeg 的主题变量设到文档上并保持更新）。客户端：

| 成员 | 是什么 |
| --- | --- |
| `request(name, input?, options?)` | 向扩展进程发一个具名请求，由 `codeg.panels.handle(<this panel>, name, …)` 应答 |
| `call(method, params, options?)` | 调用标为 iframe 可用的宿主方法，检查和进程的调用相同 |
| `has(method)` / `methods` | 这个 frame 能否调用某个方法 / 它能调用的全部方法（iframe 可用且已授权） |
| `context` / `onContext(listener)` | 当前上下文——`theme`、`locale`、`workspace?`、`conversation?`——和它的变化 |
| `onRevoked(listener)` / `revoked` | Codeg 撤销桥的时候（扩展停止或重新加载）；之后的调用都会失败 |
| `requestResize(height)` / `autoResize(element?)` | 请求一个以 CSS 像素计的高度，一次性的或跟随内容。`autoResize()` 跟随页面的 `<body>`，随它变高也随它变矮，所以 body 要保持自然高度（别给它 `height: 100%` 或 `vh` 尺寸）；想跟随别的元素就把它传进来 |
| `api`、`instance`、`panel`、`frameId` | API 版本、扩展实例、面板 id、这个 iframe 的 id |
| `close()` | 关闭桥 |

`readBootstrap(document?)` 读取 Codeg 注入页面的内容，`applyTheme(context, element?)` 手动套用一个上下文的主题。

## `@spacering-net/codeg-extension/testing` {#codeg-extension-testing}

`createTestHost(options?)` 是一个假 Codeg：它在内存连接上运行真正的 SDK 运行时，并像 Codeg 那样检查宿主调用：迁移模式、方法能从哪里调用、capability，以及钩子期间的调用规则。

```ts
import { createTestHost } from "@spacering-net/codeg-extension/testing"
import extension from "../src/index.js"

const host = createTestHost({ grantedCapabilities: ["hooks:prompt"], settings: { limit: 5 } })
await host.load(extension)
const out = await host.runHook("prompt.before", {
  agent: "claude_code",
  kind: "prompt",
  origin: { kind: "user" },
  text: "hello",
})
await host.unload()
```

选项：`extension`（默认 id `test.extension`）、`grantedCapabilities`（默认没有）、`settings`、`secrets`、`secretSettingKeys`、`locale`（默认 `en`）、`platform`、`api`、`mode`（默认 `normal`）、`codegVersion`、`timeoutMs`。宿主：

| 成员 | 作用 |
| --- | --- |
| `load(extension)` / `unload()` | 跑握手；发送 `shutdown` 和 `exit` |
| `runHook(event, input, options?)` | 运行一个钩子；以它的输出兑现，不改动时是 `null` |
| `emit(event, payload)` | 投递一个事件，并等它的处理函数跑完 |
| `invokeCommand(id, args?)`、`requestPanel(panel, name, input?, context?)`、`callTool(tool, input, conversationId?)`、`requestContrib(kind, id, input?)` | 命令、面板请求、工具和挂载点请求 |
| `setSettings(values)` / `migrateSettings(params)` | 改设置并发送 `settings/changed`；运行一次迁移（以 `mode: "migrate"` 加载） |
| `setLocale(locale)` | 改 Codeg 的界面语言并发送 `locale/changed` |
| `mock(method, valueOrFunction)` | 伪造一个宿主方法的应答。`storage/*`、`settings/get` 和 `secrets/*` 不用伪造，在内存里就能用 |
| `calls(method?)`、`assertCalled(method, params?)`、`assertNotCalled(method)` | 扩展发起的宿主调用，每个都带参数、是否在钩子期间发起、以及结果 |
| `statusBar`、`navBadges`、`panelPosts`、`logs`、`storage`、`secrets` | 扩展设置、推送、记录和存下的东西 |
| `clearRecords()` | 忘掉记录下的调用和通知 |

`assertCalled` 失败时抛出 `TestHostAssertionError`，列出这个方法的所有调用。
