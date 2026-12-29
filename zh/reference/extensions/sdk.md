---
title: SDK
description: 写给扩展作者的 @spacering-net/codeg-extension SDK——defineExtension、codeg 对象和每个注册辅助函数、宿主调用和错误、面板 spec 构造辅助、iframe 桥及其窗口方法和页面顶部按钮、iframe 面板用的 UI 套件和测试宿主。
---

# SDK

`@spacering-net/codeg-extension` 是用 TypeScript 或 JavaScript 写扩展代码的 SDK。它替你讲[进程协议](/zh/reference/extensions/protocol)，把[宿主 API](/zh/reference/extensions/host-api) 变成带类型的方法，还带有面板的构造辅助、iframe 面板用的桥、iframe 面板用的 Codeg 自己的组件和测试用的假 Codeg。本页列出它各个入口提供什么；[写第一个扩展](/zh/reference/extensions/first-extension)在一个小扩展里用到了其中大部分。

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
| `codeg.notify` | `notify/*` 方法（`codeg.notify.toast({ message })`），每个扩展一次最多连发 5 条、之后每秒 1 条（超出返回 `rate_limited`）；也可以写成 `codeg.notify(method, params)`，按名字发送任意宿主通知 |

每个注册辅助函数都返回一个 `Disposable`，它的 `dispose()` 移除处理函数：

| 辅助函数 | 处理函数 | 说明 |
| --- | --- | --- |
| `codeg.hooks.on(event, handler)` | `(input, { event, signal }) => output` | 每个钩子一个处理函数，再注册会替换。返回空、`null` 或 `{}` 表示不改动；抛错算失败，由钩子的 `onError` 决定。钩子名不认识时抛错。 |
| `codeg.events.on(event, handler)` | `(payload, event) => void` | 一个事件可以有多个处理函数。事件名不认识时抛错。 |
| `codeg.commands.register(id, handler)` | `(args, { command, signal }) => result` | 结果交回运行命令的一方；命令面板忽略它。 |
| `codeg.panels.handle(panel, name, handler)` | `(input, { panel, name, where, signal }) => result` | 面板的一个具名请求：声明式面板的 `codeg.request` 动作，或 iframe 的 `request(name, input)`。`where` 里是窗口的 `folderId` 和 `conversationId`（窗口没有显示的那一项不出现——聊天模式下没有 `folderId`）。 |
| `codeg.panels.handle(panel, handlers)` | `{ [name]: handler }` | 一次处理面板的多个请求。 |
| `codeg.tools.handle(id, handler)` | `(input, { tool, conversationId, signal }) => result` | 一个模型工具。输入已经符合工具的 `input` schema。字符串作为文本交给智能体；对象交出它的 JSON 文本加结构化内容。 |
| `codeg.contrib.handle(kind, id, handler)` | `(input, { kind, id, signal }) => result` | 应答第二阶段挂载点的 `contrib/request`——`kind` 是 `toolRender`、`slashCommand`、`attachmentSearch`、`attachmentResolve`、`workspaceBadges`、`newWorkspaceOptions`、`newWorkspaceApply` 或 `usageReport`，`id` 是贡献的 id。输入和结果按 kind 分别有类型（`ContribKinds`）；Codeg 会按该 kind 的 schema 检查结果。它们不在握手里列出，所以在 `activate` 之后注册也可以。 |

钩子、命令、面板请求和工具处理函数的上下文里有一个 `signal`，会在 Codeg 放弃这个请求时被中止——时限到了、用户取消了，或者扩展正在停止；把它传给耗时的工作。事件处理函数没有上下文：事件不是请求。钩子处理函数——以及它在返回之前发起的一切——只能调用部分宿主方法：见[钩子期间的调用](/zh/reference/extensions/protocol#calls-during-hooks)。从钩子处理函数里调用其他方法时，SDK 自己就会拒绝。SDK 1.4.0 起（宿主提供 API 1.4 及以上时）这条规则按调用判断：钩子运行期间，事件处理函数或命令照常调用（更早的 SDK 下，只要有钩子在运行，Codeg 就对整个进程拒绝这些方法）。

## 推送界面状态 {#pushing-ui-state}

这些调用发送通知，不返回值：

| 调用 | 作用 |
| --- | --- |
| `codeg.panels.post(panel, { spec?, state? })` | 替换声明式面板的整份 spec（不超过 256 KiB），和/或写入它的状态：`state` 把 JSON Pointer 映射到值（`{ "/items": [...] }`；`""` 替换整个状态）。 |
| `codeg.statusBar.set(id, { text?, compactText?, icon?, tone?, tooltip?, command?, hidden? })` | 设置清单里的一个状态栏项，替换它的整个状态。`tone` 是 `neutral`、`attention`、`success`、`warning` 或 `error`；`command` 是扩展某个命令的 `{ id, args? }`；文字不超过 64 个字符，提示不超过 512 个。`compactText`（API 1.5，不超过 24 个字符）是状态栏变窄时代替单独图标显示的文字。 |
| `codeg.nav.setBadge(panel, count, tone?)` | 声明了 `nav: { badge: true }` 的面板在侧栏那一行上的计数；`0` 隐藏它。`tone` 是 `attention` 或 `error`。 |

## 设置、存储和密钥 {#settings-storage-and-secrets}

| 调用 | 作用 |
| --- | --- |
| `codeg.settings.initial` | 进程启动时的设置，含密钥 |
| `codeg.settings.get()` | `{ values }`：现在的设置 |
| `codeg.settings.onDidChange(listener)` | 用户改了设置之后，以 `{ values }`（全部设置）调用 |
| `codeg.storage.get({ key })` | `{ found, value? }` |
| `codeg.storage.set({ key, value })` / `delete({ key })` / `keys({ prefix? })` | JSON 值，单个不超过 256 KiB（超出返回 `invalid_params`）；每个扩展最多 5 MiB——键的字节数和值的 JSON 字节数合计——和 10,000 个键，超出任一项的 `set` 以 `rate_limited` 失败，什么也不改。以明文存在 Codeg 的数据库里 |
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
- **Codeg 的动作**（`HostAction`）：`codeg.request`（`{ name, input?, resultPath? }`——`resultPath` 是写入应答的 JSON Pointer，不能在 `/codeg` 之下）、`codeg.openConversation`（`conversationId`）、`codeg.openFolder`（`folderId`）、`codeg.openTask`（`taskId`）、`codeg.draftMessage`（`text`、`conversationId?`——填进输入框，不发送）、`codeg.openUrl`（`url`，在系统浏览器里打开）、`codeg.copy`（`text`），以及自 API 1.2 起的 `codeg.launchPanel`（`panel`、`placement?`、`launch?`——在当前窗口打开扩展自己的某个面板，和 [`ui/launchPanel`](#window-methods) 一样）。它们的参数可以是状态引用或条目引用。`codeg.launchPanel` 只有绑定在元素的 `press` 上才会执行：绑定在 `watch`、别的事件或 `onSuccess` / `onError` 后续动作上时，Codeg 会拒绝它，所以状态变化永远不会打开面板。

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

### 跟随窗口 {#following-the-window}

自 API 1.3 起，Codeg 在每个声明式面板的状态里 `/codeg/context` 处放着窗口当前所在之处：`{ folderId, conversationId }`，即面板请求拿到的 `where` 所说的位置——各是一个字符串，窗口没有显示文件夹或会话时为 `null`（`where` 里则是不带这个键）。在[聊天模式](/zh/guide/conversations#start-a-session-—-the-composer)下——聊天会话或聊天草稿——`folderId` 为 `null`，会话照样给出。

- **什么时候变。** 面板第一次画到屏幕上时 Codeg 把它放进去，之后每切换一次就换成一个新对象——切到另一个文件夹和会话的标签页，只算一次切换——没有切换时始终是同一个对象。面板不在屏幕上时（它在右侧面板里的标签页不是当前显示的那个）不更新；面板重新显示时，如果期间位置变了，再换一次。`watch` 在它盯住的路径上的值变化时执行，所以盯住 `/codeg/context` 的 `watch` 会在面板出现时执行一次，之后每切换一次执行一次：

  ```ts
  import { element, hostAction, spec, state } from "@spacering-net/codeg-extension/spec"

  const current = spec(
    "issue",
    {
      issue: {
        ...element("Text", { text: state("/issue/title") }),
        watch: { "/codeg/context": hostAction("codeg.request", { name: "current", resultPath: "/issue" }) },
      },
    },
    { issue: { title: "" } }
  )
  codeg.panels.post("current-issue", { spec: current })

  // `where` 是发出请求时的位置，和当时的 /codeg/context 相同。
  codeg.panels.handle("current-issue", "current", async (_input, { where }) => ({
    title: await issueTitleFor(where.conversationId),
  }))
  ```

- **只读。** `/codeg` 归 Codeg 所有：面板往里写——`setState`、绑定的输入框、`codeg.request` 的 `resultPath`——都会被拒绝；进程推送的、spec 带来的，或 `resultPath: ""` 的请求答复的整份状态，其中的 `codeg` 键会被换成 Codeg 自己的。
- **为旧位置发出的请求，应答会被丢弃。** `codeg.request` 属于发出它时的文件夹和会话：应答回来时窗口如果已经换了地方，应答——或失败——就被丢弃，绑定的 `onSuccess` 和 `onError` 也不执行。位置变化或面板离开屏幕时，还开着的确认框（`confirm`）会被收起，不执行动作。窗口的位置还不确定时——Codeg 还在恢复标签页——面板里还没有 `/codeg/context`，动作不执行，这期间回来的应答也被丢弃。
- **再次推送 spec**——比如换了语言——时，如果进程没有带状态，或带来的状态和它上次带来的按值相等，等待中的请求的应答照样写到 `resultPath`，只是旧 spec 的绑定接下来要做的（`onSuccess`、`onError`）不再执行。如果进程带来的状态不同，应答就被丢弃，免得盖掉更新的状态。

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
| `call(method, params, options?)` | 调用 iframe 获授权的宿主方法、[窗口方法](#window-methods)或[挂载点方法](#mount-point-methods) |
| `has(method)` / `methods` | 检查或列出 Codeg 向这个 iframe 公布的方法。对于挂载点，具体对象决定哪些已公布的方法能成功调用 |
| `context` / `onContext(listener)` | 当前上下文——`theme`、`locale`、`workspace?`（聊天模式下没有）、`conversation?`、`launch?`——和它的变化 |
| `onAction(listener)` | 自 SDK 1.3.0 起：用户点击页面上某个不带 `command` 的[顶部按钮](#page-actions)时，以按钮的 `id` 调用 |
| `onRevoked(listener)` / `revoked` | Codeg 撤销桥的时候（扩展停止或重新加载）；之后的调用都会失败 |
| `requestResize(height)` / `autoResize(element?)` | 请求一个以 CSS 像素计的高度，一次性的或跟随内容。`autoResize()` 跟随页面的 `<body>`，随它变高也随它变矮，所以 body 要保持自然高度（别给它 `height: 100%` 或 `vh` 尺寸）；想跟随别的元素就把它传进来 |
| `api`、`instance`、`panel`、`frameId` | API 版本、扩展实例、面板 id、这个 iframe 的 id |
| `close()` | 关闭桥 |

`readBootstrap(document?)` 读取 Codeg 注入页面的内容，`applyTheme(context, element?)` 手动套用一个上下文的主题。

### 窗口方法 {#window-methods}

frame 还能 `call` 由显示它的 Codeg 窗口自己应答的方法：三个自 API 1.2 起提供，`ui/setPageAction` 自 1.3 起提供。它们不是宿主 API 方法——既不会到达扩展进程，也不会到达 Codeg 的后端，也不需要 capability——而且只作用于那一个窗口。`frame/ready` 把它们和宿主方法一起列在 `methods` 里，SDK 里则由 `FRAME_WINDOW_METHODS` 列出。

| 方法 | 参数 | 结果 | 作用 |
| --- | --- | --- | --- |
| `ui/openUrl` | `{ url }` | `{ opened }` | 在用户同意后，在 Codeg 之外打开一个 `http`、`https`、`mailto:` 或 `tel:` 地址；其他协议以 `invalid_params` 失败 |
| `ui/open` | `{ kind, id }` | `{}` | 显示一个对话（`kind: "conversation"`，在它所属文件夹的标签页里）、一个看板任务（`"task"`，并打开它的详情）或一个文件夹（`"folder"`，并在其中新建一个对话）；`id` 是它的 id |
| `ui/launchPanel` | `{ panel, placement?, launch? }` | `{}` | 在这个窗口打开扩展**自己的**某个面板：`panel` 是它在清单里的 id，`placement` 是它的某个位置（省略时用第一个），`launch` 是最多 4096 字节的 JSON 值（`FRAME.maxLaunchBytes`），作为 [`context.launch`](#launch-data) 交给这次启动打开的 iframe 面板；`null` 视为没有启动数据 |
| `ui/setPageAction` | `{ id, badge?, disabled?, busy? }` | `{}` | 自 API 1.3 起：设置页面某个[顶部按钮](#page-actions)的计数、禁用和忙碌状态；只有作为扩展页面显示的那个 frame 能调用 |

- **`ui/openUrl` 会先询问。** 沙箱里的面板自己打不开窗口，所以由 Codeg 来打开：它弹出自己的对话框，写明扩展名和完整地址，按钮是**打开**和**取消**。对网页地址，对话框还提供「**总是允许打开**」这个网站——即它的 origin，例如 `https://acme.atlassian.net`——只对这个扩展有效；之后指向这个 origin 的链接直接打开，不再询问。`mailto:` 和 `tel:` 地址没有可记住的网站，每次都会询问。用户可以在扩展的详情页查看并移除这些总是允许的网站（[管理扩展](/zh/guide/extensions#manage-extensions)）；扩展无法通过扩展 API 读取或修改它们——不过和所有扩展一样，它的进程以用户自己的身份运行，能访问后端机器上用户能访问的文件（见[安全说明](/zh/reference/extensions/#security-notes)）。结果是 `{ opened: true }`；用户取消时是 `{ opened: false }`——同一个 frame 又发来一个更新的 `ui/openUrl`、取代了这次询问时也是：一个 frame 同时最多只有一个询问在屏幕上。`opened: true` 表示 Codeg 已经让系统打开这个地址，并不保证真的打开了标签页或程序：在浏览器里，用户总是允许的网站会不经 Codeg 的对话框、直接用 `window.open` 打开，而浏览器仍可能拦下这个弹窗。
- **`ui/open` 和 `ui/launchPanel` 不询问**：它们只改变窗口显示的内容。`ui/launchPanel` 在扩展没有这个面板时以 `not_found` 失败，`launch` 太大时以 `invalid_params` 失败，面板在这个窗口里没法在那个位置打开时以 `unavailable` 失败。[`ui/openPanel`](/zh/reference/extensions/host-api#ui-openpanel) 会在每个 Codeg 窗口里打开面板，而它不同：它只在 frame 所在的窗口打开，还能交给面板一个 `launch`。
- **在旧版 Codeg 上**这几个方法不在 `methods` 里：`has("ui/openUrl")` 为 `false`，调用以 `capability_denied` 失败。提供依赖它们的功能之前，先用 `has` 检查。
- frame 被撤销之后，所有调用都会失败。

### 挂载点方法 {#mount-point-methods}

从 SDK 1.4.2 起，`connect()` 返回的 iframe 客户端会为 `call()` 的挂载点调用提供类型。在文件查看器中，以 `{}` 调用 `fileViewer/read` 读取编辑器缓冲区。返回 `writable: true` 时，可用 `fileViewer/write` 写入新的 `content`，并把读取时的 `revision` 作为 `baseRevision`。遇到 `conflict` 时，重新读取缓冲区再编辑。加 `save: true` 会走 Codeg 的常规文件保存流程，包括冲突提示。如果保存失败并返回 `unavailable`，编辑内容仍留在缓冲区。在时间线条目的 iframe 中，以 `{}` 调用 `timelineItem/read` 读取当前条目。

Codeg 在这两类挂载点 iframe 中都会公布三个方法。调用另一类挂载点的方法会返回 `method_not_found`，从普通面板调用会返回 `capability_denied`。

### 页面顶部按钮 {#page-actions}

以全页显示的面板可以在 Codeg 右上角带最多三个图标按钮，在清单的 [`actions`](/zh/reference/extensions/manifest#contributes-panels) 里声明（自 API 1.3 起）。作为扩展页面显示的那个 iframe 用 `onAction` 收到不带 `command` 的按钮的点击，用 `ui/setPageAction` 设置任意一个按钮的状态：

```ts
codeg.onAction((id) => {
  if (id === "refresh") void refresh()
  if (id === "queue") showQueue()
})

async function refresh(): Promise<void> {
  await codeg.call("ui/setPageAction", { id: "refresh", busy: true })
  try {
    render(await codeg.request("list"))
  } finally {
    await codeg.call("ui/setPageAction", { id: "refresh", busy: false })
  }
}

void codeg.call("ui/setPageAction", { id: "queue", badge: pending.length })
```

- **点击。** 带 `command` 的按钮在进程里执行这个命令（[`command/invoke`](/zh/reference/extensions/protocol#requests-from-codeg)），frame 收不到任何东西。不带的按钮以 `frame/action { id }` 发给页面上的 iframe，由 `onAction` 转给你；那个 iframe 连上之前，按钮是禁用的。
- **状态。** `ui/setPageAction` 只改给出的字段：`badge` 是计数——`0` 或 `null` 去掉它，超过 99 显示 `99+`；`disabled`；`busy` 把图标换成转圈，此时也不能点。它对面板的任何按钮都有效，带 `command` 的也一样。每个按钮一开始都没有计数、可用、不忙碌，frame 每次重建、被撤销或关闭后又回到这个样子：状态只存在那个窗口里，和 frame 同生同灭，从不保存——`connect()` 之后要重新设置。
- **只有页面的 frame 能调用。** 从别的 frame——比如右侧面板里的同一个面板——调用会以 `unavailable` 失败；面板没有声明的 id 以 `not_found` 失败；计数不是非负整数、或开关既不是布尔值也不是 `null` 时以 `invalid_params` 失败（`null` 和不写一样，保持原样）。在应答它的 Codeg 上，每个 frame 的 `has("ui/setPageAction")` 都是 `true`，所以不能用它判断这个 frame 是不是页面。

### 启动数据 {#launch-data}

被 `ui/launchPanel` 或声明式动作 `codeg.launchPanel` 打开的面板，会在 `context.launch` 里拿到 `launch` 值，形如 `{ id, data }`——只在这个值不是 `null` 时才有。它交给这次启动打开的那个面板，也就是该位置的侧边面板标签页或扩展页面里的面板，而不是别处显示的同一个面板：如果是这次启动打开了面板，就在第一个上下文里；如果面板已经开着，就在一次 `frame/context` 更新里。每次启动都有新的 `id`，同一次启动也可能在之后的上下文更新里再次出现，所以每个 `id` 只处理一次：

```ts
let handled: string | undefined
const onLaunch = (launch: FrameContext["launch"]) => {
  if (!launch || launch.id === handled) return
  handled = launch.id
  openIssue(launch.data)
}
onLaunch(codeg.context.launch)
codeg.onContext((context) => onLaunch(context.launch))
```

### 复制到剪贴板 {#copying-to-the-clipboard}

自 API 1.2 起，iframe 创建时带有 `allow="clipboard-write"`，所以面板自己用 `navigator.clipboard.writeText(text)` 复制——没有对应的宿主方法。浏览器只在用户操作期间允许复制，所以要在点击处理函数里调用；其他方式发起的复制会被拒绝。`navigator.clipboard` 还需要安全上下文：在桌面应用里、以及浏览器经 HTTPS 或本机回环地址（`localhost`、`127.0.0.1`，即「仅本机」模式显示的地址）访问 Codeg 时可用，但经普通 HTTP 用其他地址访问时不可用——例如用局域网地址访问的服务器。

### 主题 {#theme}

`connect()` 把 Codeg 的外观套用到页面上并保持更新，除非你传入 `applyTheme: false`；`applyTheme(context, element?)` 则是手动做同样的事。它默认在 `<html>` 上设置：

- **CSS 变量**：`context.theme.variables` 里的变量——Codeg 的颜色、`--radius`，以及界面字体 `--font-sans`——并移除 Codeg 不再发送的那些；
- **浅色或深色**：根据 `theme.mode` 设置 `dark` class 和 `color-scheme`；
- **根字号**：根据 `theme.zoom`，即 Codeg 的缩放百分比（80–300），设为 `16px × zoom / 100`，这样 `rem` 尺寸会跟着 Codeg 的缩放变化。旧版 Codeg 不发送 `zoom`，这时页面保持自己的字号（默认 16px）。页面在那之后自己设置的字号，在 `zoom` 消失时不会被动；
- **`data-ws-surface`**：Codeg 显示工作区背景时设在元素上，也就是变量里有 `--ws-surface-alpha`（面板的不透明度，0.3–1）的时候；关掉背景后会被移除。[UI 套件](#codeg-extension-ui)的样式会用到它：页面变为透明，让 Codeg 的面板和后面的图片透出来，卡片也变得和 Codeg 自己的面板一样半透明；弹出层、菜单和对话框仍保持不透明；
- **界面字体**：根据 `theme.font`。沙箱 iframe 加载不了 Codeg 自带的字体，所以界面字体是其中之一（Inter、Geist……）时，Codeg 会把字体文件发过来：`theme.font` 是 `{ family, data }`，即 `--font-sans` 开头的字体族名（如 `Inter Variable`），以及该字体拉丁子集的 `data:font/woff2;base64,…` URL。它会以 `FontFace` 注册到页面的 document 里，每款字体一次，这样 `--font-sans` 就能用上。用户选的是系统字体或自己安装的字体时没有 `font`——面板里本来就有——旧版 Codeg 也不发送它。中日韩文字和 Codeg 一样落到系统字体；
- **扩展主题的样式**：根据 `theme.decor`，自 API 1.7（Codeg 0.61.0）和 SDK 1.7.0 起。选中的主题带有 [`decor`](/zh/reference/extensions/theme-decor) 时，它是当前模式下的一份样式表；`applyTheme` 会把它放进页面，并在根元素上设置 `data-theme-decor`；如果你传入的是别的元素，则不会这样做。[UI 套件](#codeg-extension-ui)的组件会自动用上这些样式。想让自己画的元素也有同样的样式，用 `data-decor-part` 标出它是 `button`、`field`、`menu`、`menuItem`、`card` 还是 `notice`。主题没有 `decor` 时不会有它，旧版 Codeg 也不发送它。

## `@spacering-net/codeg-extension/ui` {#codeg-extension-ui}

UI 套件，SDK 1.2.0 新增：Codeg 自己的 React 组件——和 Codeg 界面相同的结构和 Tailwind class——让 iframe 面板看起来和 Codeg 的其他部分一样，并跟随它的外观：主题颜色、浅色或深色、界面字体、缩放和工作区背景，全部由 `connect()` 套用（见[主题](#theme)）。React 19（`react` 和 `react-dom`）是可选的 peer 依赖：用到套件的面板需要安装；没有这类面板的扩展不需要。

| 导入 | 内容 |
| --- | --- |
| `@spacering-net/codeg-extension/ui` | 组件，以及拼接 class 名用的 `cn` |
| `@spacering-net/codeg-extension/ui/markdown` | `Markdown`，单独一个入口，这样不用它的面板就不会打包解析器 |
| `@spacering-net/codeg-extension/ui/styles.css` | 编译好的 CSS：Tailwind 的 preflight、Codeg 的主题和组件用到的 class——给自己不跑 Tailwind 的面板用 |
| `@spacering-net/codeg-extension/ui/theme.css` | 给自己跑 Tailwind CSS v4 的面板用的 Codeg 主题：`@theme`、dark variant、shadcn 的自定义 variant、默认颜色、基础样式和滚动条；不含 preflight，也不含 utility |

**组件**：`AlertDialog`、`Avatar`、`Badge`、`Button`、`ButtonGroup`、`Card`、`Checkbox`、`Collapsible`、`Command`、`Dialog`、`Drawer`、`DropdownMenu`、`Empty`、`Field`、`Input`、`InputGroup`、`Item`、`Label`、`Pagination`、`Popover`、`Progress`、`RadioGroup`、`Select`、`Separator`、`Skeleton`、`Switch`、`Table`、`Tabs`、`Textarea` 和 `Tooltip`，各自带有 shadcn/ui 那样的组成部分（`Card`、`CardHeader`、`CardContent`……）。

```tsx
import { connect } from "@spacering-net/codeg-extension/frame"
import { Badge, Button, Card, CardContent } from "@spacering-net/codeg-extension/ui"
import { Markdown } from "@spacering-net/codeg-extension/ui/markdown"
import "@spacering-net/codeg-extension/ui/styles.css"

const codeg = await connect()

function openLink(href: string, base: string): void {
  let url: string
  try {
    // Links in the text may be relative (`/browse/WEB-142`); `ui/openUrl` needs an absolute URL.
    url = new URL(href, base).href
  } catch {
    return
  }
  codeg.call("ui/openUrl", { url }).catch((error: unknown) => console.warn(error))
}

function Issue({ issue }: { issue: { key: string; body: string; siteUrl: string } }) {
  return (
    <Card>
      <CardContent>
        <Badge variant="secondary">{issue.key}</Badge>
        <Markdown onOpenLink={(href) => openLink(href, issue.siteUrl)}>
          {issue.body}
        </Markdown>
        <Button onClick={() => codeg.request("start", { key: issue.key })}>Start</Button>
      </CardContent>
    </Card>
  )
}
```

这个例子用了顶层 `await`，适合打包成 ES module 的面板；打包成 IIFE 时，像 [frame 的例子](#codeg-extension-frame)那样把它包进一个函数。

- **CSS：二选一。** 自己不跑 Tailwind 构建时，导入 `ui/styles.css`，页面自己的布局用普通 CSS 写——它只含套件组件用到的 class。想像 Codeg 那样用 Tailwind class 写布局，就自己跑 Tailwind CSS v4，入口改为导入 `ui/theme.css`，并让 Tailwind 也扫描套件的组件，因为它们的 class 要由你的构建生成。SDK 不会替你带上 Tailwind：把 `tailwindcss` 和 `@tailwindcss/cli`（或你的打包工具的 Tailwind 集成）以及 `tw-animate-css` 加进你自己的开发依赖。

  ```css
  @import "tailwindcss";
  @import "tw-animate-css";
  @import "@spacering-net/codeg-extension/ui/theme.css";

  /* relative to this CSS file */
  @source "../node_modules/@spacering-net/codeg-extension/dist/ui/components";
  ```

- **字体**不用你操心：Codeg 随主题发来界面字体，由 `connect()` 注册（见[主题](#theme)）。
- **`Markdown`** 像 Codeg 的消息那样渲染 GitHub 风格的 Markdown——不支持原始 HTML、语法高亮、公式和图表。图片只画 `data:` URL 的；其他图片变成链接。沙箱里的面板自己打不开链接：像上面那样传入 `onOpenLink`，经 Codeg 打开。`onOpenLink` 拿到的是链接里原样写的 `href`——包括 `/browse/WEB-142` 这样的相对地址——而 `ui/openUrl` 只接受绝对地址，其他的会以 `invalid_params` 拒绝：先按来源系统的地址把它解析成绝对地址，并处理被拒绝的情况。
- **套件里没有的**：toast——调用 [`notify/toast`](/zh/reference/extensions/host-api#notify-toast)（需要 `notify` capability）；本地存储——iframe 面板没有自己的源，`localStorage` 在里面会抛错：用 [`storage/*`](/zh/reference/extensions/host-api#storage-get) 保存，经进程或用 `call`；覆盖式滚动条——用原生滚动条，画成 Codeg 的样子；combobox——把 `Command` 放进 `Popover`。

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
