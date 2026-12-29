---
title: 进程协议
description: Codeg 和扩展进程怎样通信——基于 stdio 的 JSON-RPC 2.0，每行一条消息；握手和迁移模式；Codeg 向进程发出的请求和通知；取消和时限；钩子处理期间能调用什么；事件和钩子；以及错误码。
---

# 进程协议

带 [`runtime`](/zh/reference/extensions/manifest#runtime) 的扩展有自己的进程，由 Codeg 在后端那台机器上启动。Codeg 和这个进程通过进程的标准输入输出，用 **JSON-RPC 2.0** 通信。SDK `@spacering-net/codeg-extension` 替你处理这套协议；本页用来核对线上到底传了什么，也供用其他语言写扩展的人参考。

Codeg 把协议发布为 JSON Schema `protocol.schema.json`，和[清单](/zh/reference/extensions/manifest)、[宿主 API](/zh/reference/extensions/host-api) 的 schema 放在一起。主版本 1 之内，消息只会增加方法和字段：不认识的字段忽略，不认识的枚举值当作「其他」。

## 传输 {#transport}

- **每行一条消息。**每条 JSON-RPC 消息是一行 JSON，以换行结尾，走 stdin（Codeg 到扩展）和 stdout（扩展到 Codeg）——和 MCP 的 stdio 传输一样。单条消息最大 **4 MiB**（4194304 字节）。
- **stdout 只走协议。**进程往 stdout 写的任何东西都必须是协议消息；过长、不是 JSON 或不是 JSON-RPC 消息的行会记日志后跳过，不会收到错误应答。进程往 **stderr** 写的每一行，都会成为扩展日志里的一行。
- **请求的 id** 是整数或字符串，双方各自选取。
- **双方都发请求。**Codeg 请进程运行钩子、执行命令等等；进程调用 Codeg 的[宿主 API](/zh/reference/extensions/host-api)。双方都可以同时有很多个在途请求。
- **怎样启动。**Node.js 扩展由 Codeg 找到的 Node.js 运行 `runtime.main`；原生扩展直接运行当前平台的可执行文件。进程拿到的是清理过的环境，另加 `CODEG_EXTENSION_ID`（它的实例：`<id>`，本地开发链接是 `dev:<id>`）和 `CODEG_EXTENSION_DATA_DIR`（它的数据目录）——见[安全说明](/zh/reference/extensions/#security-notes)。

## 握手 {#handshake}

1. Codeg 发送 `initialize` 请求。
2. 进程回复它能处理什么，还可以附上状态栏项和导航徽章的初始值。
3. Codeg 发送 `initialized` 通知。从这时起，双方才能发送其他消息。

**10 秒**内没有完成握手，Codeg 就结束进程。下面是一次握手，每条一行——第一、三行由 Codeg 发出，第二行由扩展发出：

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"api":{"major":1,"minor":0},"codegVersion":"0.52.0","extension":{"id":"acme.jira","instance":"acme.jira","activation":"6f1c2d3e-4b5a-4c7d-8e9f-0a1b2c3d4e5f","name":"Jira","version":"1.2.0","dataDir":"/home/me/.local/share/codeg/extensions/data/acme.jira"},"grantedCapabilities":["conversations:read","hooks:prompt","events:turn"],"settings":{"baseUrl":"https://acme.atlassian.net"},"locale":"en","platform":"linux-x86_64","mode":"normal"}}
{"jsonrpc":"2.0","id":1,"result":{"handlers":{"panels":["board"],"hooks":["prompt.before"],"events":["turn.completed"]},"statusBar":[{"id":"assigned","text":"3","icon":"ticket","tone":"attention"}],"navBadges":[{"panel":"board","count":3}]}}
{"jsonrpc":"2.0","method":"initialized"}
```

`initialize` 的参数：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `api` | `{ major, minor }` | Codeg 提供的宿主 API 版本。 |
| `codegVersion` | string | Codeg 的版本。 |
| `extension` | object | `id`（清单 id）、`instance`（`<id>` 或 `dev:<id>`）、`activation`（本次激活的 id，每次启用、重载、更新都会换新）、`name`（按 Codeg 界面语言取的标题）、`version`、`dataDir`（它的数据目录，绝对路径）。 |
| `grantedCapabilities` | string[] | 用户授予的 capability。 |
| `settings` | object | 扩展的设置，按键——包括密钥，迁移模式除外。 |
| `setSecretKeys` | string[] | 仅迁移模式：已经设置了值的密钥设置项；一个都没有时省略。 |
| `locale` | string | Codeg 的界面语言，例如 `zh-CN`。语言设为跟随系统时，是 Codeg 窗口实际显示的语言（开了多个窗口时，取最后打开或最后切换语言的那个）。之后语言变了会发 `locale/changed`。 |
| `platform` | string | 后端的[平台键](/zh/reference/extensions/manifest#package-layout)。 |
| `mode` | string | `normal`，或者[设置迁移](#migration-mode)时的 `migrate`。 |

应答里的 `handlers` 按种类列出进程能处理的 id：`commands`、`panels`（它应答哪些面板的请求）、`hooks`、`events` 和 `tools`。Codeg 只会把清单声明过、**并且** `handlers` 里列出的东西发给进程。`statusBar` 和 `navBadges` 的对象格式和 [`ui/statusBar`](/zh/reference/extensions/host-api#ui-statusbar)、[`ui/navBadge`](/zh/reference/extensions/host-api#ui-navbadge) 相同，扩展一激活就会显示。`hookScopedCalls: true`（API 1.4 起；SDK 从 1.4.0 起发送）表示进程会给钩子处理函数发起的调用打标记——见[钩子处理期间的调用](#calls-during-hooks)。

## 迁移模式 {#migration-mode}

更新需要[迁移设置](/zh/reference/extensions/manifest#settings-versions-and-migration)时，Codeg 以 `mode: "migrate"` 启动新版本的进程。在这个模式下：

- `initialize` 只带非密钥的设置，`setSecretKeys` 列出已经设置了值的密钥设置项（一个都没有时省略）。应答里的 `handlers` 被忽略：进程不贡献任何东西，不运行钩子，也收不到事件。
- 之后唯一的迁移请求是 `settings/migrate`：`{ fromVersion, value, setSecretKeys? }`，其中 `value` 是保留下来的非密钥值。应答是 `{ value }`，即新版本下的设置。
- 进程只能调用 `log` 和 `settings/get`（只返回非密钥的值）；其他调用一律以 `invalid_state` 失败。
- 应答通不过新的设置 schema，或者含有密钥字段，迁移就算失败，旧值保留。无论成败，Codeg 之后都照常用 `shutdown` 和 `exit` 停止进程。

## Codeg 发出的请求 {#requests-from-codeg}

| 方法 | 参数 | 应答 | 时限 |
| --- | --- | --- | --- |
| `initialize` | 见[握手](#handshake) | `{ handlers, statusBar?, navBadges? }` | 10 秒 |
| `hook/run` | `{ event, payload }`：哪个钩子和它的输入 | 钩子的输出；`null` 或 `{}` 表示不改任何东西 | 3 秒，或钩子的 `timeoutMs`（最多 10 秒） |
| `command/invoke` | `{ id, args? }` | 任意；原样交回执行命令的一方 | 30 秒 |
| `panel/request` | `{ panel, name, input?, context? }` | 任意；原样交回面板 | 30 秒 |
| `tool/call` | `{ tool, input, conversationId? }` | 没有 `output` schema 时：字符串作为文本交给智能体；对象交给智能体的是它的 JSON 文本加结构化内容；其他值是它的 JSON 文本。有 `output` schema 时：符合它的对象 | 30 秒 |
| `settings/migrate` | `{ fromVersion, value, setSecretKeys? }` | `{ value }` | 30 秒 |
| `contrib/request` | `{ kind, id, input? }` | 取决于 `kind` | 30 秒 |
| `shutdown` | `{}` | `{}` | 2 秒 |

- **`command/invoke`** 执行清单里的某个命令——来自命令面板、它的快捷键、状态栏项或页面的顶部按钮。
- **`panel/request`** 来自声明式面板的 `codeg.request` 动作，或 iframe 面板的 `request(name, input)`。`name` 是请求名，由扩展自己定；`context` 说明窗口当前显示的文件夹和会话（`folderId`、`conversationId`）；自 API 1.3 起，在[聊天模式](/zh/guide/conversations#start-a-session-—-the-composer)下——即没有工作区文件夹的会话——不带 `folderId`（窗口没有显示文件夹或会话时，相应的键都不出现）。
- **`tool/call`** 来自使用扩展[工具](/zh/reference/extensions/manifest#contributes-tools)的智能体；`input` 已经符合工具声明的输入 schema。
- **`contrib/request`** 服务第二阶段需要数据的挂载点——工具输出渲染、斜杠命令、附件来源、工作区徽章、新建工作区表单项、额度来源。`kind` 是 `toolRender`、`slashCommand`、`attachmentSearch`、`attachmentResolve`、`workspaceBadges`、`newWorkspaceOptions`、`newWorkspaceApply`、`usageReport` 之一；`id` 是清单里贡献的 id；结果先按该 kind 的 schema 和上限检查，才会被使用。用 SDK 时：`codeg.contrib.handle(kind, id, handler)`。
- **`shutdown`** 请进程在停止之前做清理。

## 通知 {#notifications}

通知没有应答。

| 通知 | 方向 | 参数 |
| --- | --- | --- |
| `initialized` | Codeg → 扩展 | 无；结束握手 |
| `event/deliver` | Codeg → 扩展 | `{ event, payload }`：扩展订阅的某个[事件](#events) |
| `settings/changed` | Codeg → 扩展 | `{ values }`：用户修改之后扩展的全部设置 |
| `locale/changed` | Codeg → 扩展 | `{ locale }`：Codeg 的界面语言，和上次告诉进程的不同时发送。`migrate` 模式下不发 |
| `exit` | Codeg → 扩展 | 无；进程应当立即退出，接着 stdin 会关闭 |
| `log` | 扩展 → Codeg | `{ level, message, data? }`：写进扩展日志的一行 |
| `ui/panelPost` | 扩展 → Codeg | 声明式面板新的 spec 和/或状态 |
| `ui/statusBar` | 扩展 → Codeg | 某个状态栏项的完整状态 |
| `ui/navBadge` | 扩展 → Codeg | 面板导航行上的计数 |
| `$/cancelRequest` | 双向 | `{ id }`：发送方放弃自己的某个请求 |

`log` 和 `ui/*` 这几个通知属于宿主 API；参数见[宿主 API 参考](/zh/reference/extensions/host-api#ui-methods)。扩展发给 Codeg 的其他消息都是宿主 API 请求。

## 调用 Codeg {#calls-to-codeg}

进程用普通的 JSON-RPC 请求调用 Codeg，`method` 是宿主 API 方法，例如 `conversations/sendPrompt`；[宿主 API 参考](/zh/reference/extensions/host-api)列出了全部方法，以及每次调用要经过的检查。

- 握手完成后，Codeg 才处理宿主调用。更早发起的调用——在 `activate` 里发起的——由 SDK 先存着，到那时再发出。
- 每个进程最多 **32** 个在途的宿主调用，另有 **256** 个排队；再多就以 `rate_limited` 失败。
- `notify/toast`、`notify/system` 和 `notify/channel` 共用每个扩展一份的频率限制：一次最多连发 **5** 条，之后**每秒 1 条**；超出的调用以 `rate_limited` 失败，什么也不显示。
- Codeg 分别应答每个调用；一个慢调用不会拖住其他调用的应答，也不会拖住 `$/cancelRequest`。
- 调用发起的东西都以扩展为来源：它新建的会话、发出的提示词，都标记为来自 `extension:<instance>`。

## 取消和超时 {#cancellation-and-timeouts}

双方都用 `$/cancelRequest { id }` 取消自己的请求。接收方能停就停，并且仍然应答这个请求——通常是一个错误；取消之后才到的应答会被忽略。请求的时限到了，Codeg 就发出取消；宿主调用发出之后、传给它的 `signal` 被中止时，SDK 发出取消（还在等握手的调用直接 reject）。

| 什么 | 时限 |
| --- | --- |
| 握手 | 10 秒 |
| 单个钩子 | 默认 3 秒；钩子的 `timeoutMs`，最多 10 秒 |
| 一整条钩子链，跨所有扩展 | 10 秒 |
| 运行钩子前，等待还在启动的常驻进程 | 5 秒，之后这个钩子按失败处理 |
| `command/invoke`、`panel/request`、`tool/call`、`settings/migrate`、`contrib/request` | 30 秒 |
| `shutdown` | 2 秒 |

超时的请求会被取消，调用方得到 `timeout`。

## 进程的生命周期 {#process-lifetime}

- **常驻**进程——属于带钩子、事件、状态栏项或导航徽章的扩展——在扩展启用时启动，一直运行到扩展停用。**按需**进程在第一次收到命令、面板请求、工具调用或 iframe 调用时启动，没有在途请求、空闲 **5 分钟**后结束。
- **停止**：Codeg 发送 `shutdown`，最多等 2 秒的应答，然后发送 `exit` 并关闭 stdin，再结束进程所在的整个进程组（Windows 上是 Job 对象），所以它启动的子进程不会留下来。
- **崩溃**：自己退出的进程会被重启，最多三次，间隔 0.5、2 和 5 秒；仍然失败的话，扩展显示错误并保持停止。
- **激活**：扩展每次启用、重载或更新，都会得到新的激活 id（`initialize` 里的 `extension.activation`）。旧激活之后再发来的东西——迟到的钩子应答、状态栏更新——一律丢弃。

## 钩子处理期间的调用 {#calls-during-hooks}

钩子处理期间发起的调用按这条规则检查。哪些调用算在内，取决于进程：

- `initialize` 应答里声明了 `hookScopedCalls: true` 的进程——SDK 从 1.4.0 起——会在钩子处理函数应答之前，给它发起的每个宿主请求标上那个 `hook/run` 的 `id`，放在请求的 `hookRun` 成员里（和 `id`、`method` 并列，不在 `params` 里）。只有 `hookRun` 指向 Codeg 仍在等应答的 `hook/run` 时，调用才受检查；同时在运行的事件处理函数、命令或面板请求发起的调用不受检查。
- 其他进程——包括 SDK 1.3 及更早版本——在 Codeg 等它应答某个 `hook/run` 的期间，发起的每个宿主调用都受检查，不只是钩子处理函数发起的调用。

一个打了标记的调用，发于 Codeg 等待 `hook/run` 3 的应答期间：

```json
{"jsonrpc":"2.0","id":7,"method":"storage/get","params":{"key":"cache"},"hookRun":3}
```

允许的有：

- 只读方法——`conversations/list`、`conversations/get`、`conversations/messages`、`folders/*`、`git/*`、`tasks/list`、`tasks/get`、`automations/list`、`agents/list`、`usage/summary`；
- `log`、`notify/*` 和 `ui/*`；
- `storage/*`、`settings/get` 和 `secrets/*`。

所有被宿主 API 标为 `allowedInHook: false` 的方法——`conversations/create`、`conversations/sendPrompt`、`conversations/cancel`、`permissions/respond`、`tasks/create`、`tasks/start`、`tasks/cancel`、`tasks/addNote`、`automations/create`、`automations/runNow`——都立即以 `invalid_state` 失败（在 capability 检查之后，所以没有 capability 的调用得到的是 `capability_denied`），在方法执行、拿它的任何锁之前就做这个判断。它们按方法表整组拒绝，不按每次调用逐个判断：其中好几个可能启动智能体或发出提示词，而这可能要等钩子调用方正持有的锁。其他有副作用的方法，例如 `ui/*`、`notify/*` 和 `storage/set`，是允许的。需要在钩子之后做事，就先应答钩子，再调用。扩展发出的提示词会经过所有扩展的 `prompt.before`——包括它自己的——但钩子里不能发提示词，所以不会递归。

[宿主 API 参考](/zh/reference/extensions/host-api#all-methods)标明了每个方法适用的规则。在钩子处理函数里发起这类调用时，SDK 自己也会拒绝。

## 事件 {#events}

扩展在 [`contributes.events`](/zh/reference/extensions/manifest#contributes-events) 里列出要订阅的事件，持有每个事件对应的 capability，并在 `event/deliver { event, payload }` 里处理它们。事件**尽力投递**、从不重放：每个扩展有一个 256 条的队列，满了就丢掉最旧的一条并记一行日志。消息正文不以流式事件提供。下面载荷里标 `?` 的字段可能缺省。

| 事件 | capability | 载荷 |
| --- | --- | --- |
| `session.started` | `events:session` | `conversationId?`、`agent`、`folderId?`、`origin?`——智能体会话启动了 |
| `session.closed` | `events:session` | `conversationId?`、`agent`、`folderId?`、`origin?`——智能体会话结束了 |
| `session.error` | `events:session` | 同 `session.started`，另有 `message`、`code?` 和 `fatal`（会话是否因此结束） |
| `turn.completed` | `events:turn` | `conversationId?`、`agent`、`folderId?`、`origin`（`prompt`、`agentInitiated` 或 `agentInitiatedSuperseded`）、`stopReason`（`end_turn`、`max_tokens`、`max_turn_requests`、`refusal`、`cancelled`，或 Codeg 的 `rejected`），自 API 1.7 起还有 `failure?`（智能体说明了的失败原因——失败的回合，`stopReason` 也可能仍是 `end_turn`）、`usage?`（`inputTokens`、`outputTokens`、`cacheCreationTokens`、`cacheReadTokens`） |
| `tool.called` | `events:tool` | `conversationId?`、`toolCallId`、`kind`、`title`、`status`、`locations`、`rawInput?`、`rawInputTruncated`——原始输入截到 16 KiB |
| `tool.updated` | `events:tool` | `conversationId?`、`toolCallId`，以及变化了的 `title?`、`status?`、`locations?`、`rawInput?`，另有 `rawInputTruncated` |
| `permission.requested` | `events:permission` | `conversationId?`、`folderId?`、`agent`、`requestId`、`toolCall`（原始输入截到 16 KiB）、`options` |
| `permission.resolved` | `events:permission` | `conversationId?`、`requestId`、`optionId?`、`optionKind?`、`answeredBy?`——请求被撤回而不是被应答时，后三个缺省 |
| `task.changed` | `events:task` | `taskId`、`folderId`、`change`（`updated` 或 `deleted`）、`status`、`previousStatus?`，以及自 API 1.2 起的 `createdBy?`（`{ extension, instance }`）——扩展用 `tasks/create` 建的每个任务都有——和 `source?`——只在那个扩展给了来源时才有；两者都和 [`Task`](/zh/reference/extensions/host-api#tasks-get) 里的一样，这样扩展不必每个事件都调一次 `tasks/get` 就能挑出自己建的任务 |
| `automation.run.started` | `events:automation` | `automationId`、`runId`、`trigger`（`schedule` 或 `manual`） |
| `automation.run.finished` | `events:automation` | `automationId`、`runId`、`status`（`succeeded`、`failed` 或 `cancelled`）、`conversationId?`、`error?` |
| `git.committed` | `events:git` | `folderId?`、`path`、`commit?`、`branch?`、`files`——Codeg 做的一次提交 |
| `git.pushed` | `events:git` | `folderId?`、`path`、`remote`、`branch?`、`commit?`、`commits`——Codeg 做的一次推送 |
| `conversation.changed` | `events:conversation` | `conversationId`、`change`（`updated`、`statusChanged` 或 `deleted`）、`status?` |
| `workspace.opened` | `events:workspace` | `folderId`、`path`、`origin?`——文件夹在工作区里打开了 |
| `workspace.closed` | `events:workspace` | 同 `workspace.opened`——文件夹从打开的工作区里移除了 |
| `workspace.archived` | `events:workspace` | 同 `workspace.opened`——文件夹从文件夹历史里移除了 |
| `worktree.created` | `events:workspace` | `folderId?`、`repositoryFolderId?`、`path`、`branch?`、`origin`——Codeg 建了一个 git 工作树 |
| `worktree.archived` | `events:workspace` | 同 `worktree.created`——Codeg 删掉了一个工作树 |
| `conversation.created` | `events:workspace` | `conversationId`、`folderId?`、`agent`、`kind`（`regular` 或 `delegation`）、`parentConversationId?`、`title?`、`origin?`——保存了一个新会话 |

会话类事件的 `origin` 和 `answeredBy` 是带 `kind` 的对象：`user`、`automation`、`task`、`chatChannel`、`assistant`、`delegation`、`cli`，或者带扩展 `instance` 的 `extension`；`turn.completed` 的 `origin` 是它那一行列出的字符串之一。git 事件只覆盖 Codeg 自己做的提交和推送——来自它的 git 面板，或待办任务的合并——不包括智能体自己运行 `git` 命令做的，也不包括 Codeg 之外的操作。

`conversation.created` 报告每一个新会话，不论是谁开的：你开的或发提示词时自动建的、对选中内容的提问（`origin` 为 `user`）、自动化的、待办任务的、聊天频道的（`chatChannel`）、助手的会话（`assistant`）、委派出去的子会话、`codeg-cli run` 的，以及扩展建的。Codeg 为保住历史从已有会话里拆出的那一行不算，从智能体自己的历史里导入的会话也不算。工作树事件同样只覆盖 Codeg 自己做的：它建的工作树，以及它从分支菜单、待办任务的清理或失败的 `codeg-cli run` 里删掉的工作树——别处运行的 `git worktree` 命令不算。

## 钩子 {#hooks}

钩子让扩展在 Codeg 动手之前插一句话。扩展在 [`contributes.hooks`](/zh/reference/extensions/manifest#contributes-hooks) 里声明每个钩子并持有对应的 capability，用钩子的输出应答 `hook/run { event, payload }`。

| 钩子 | capability | 输入 | 输出 |
| --- | --- | --- | --- |
| `session.open.before` | `hooks:session` | `agent`、`folderId?`、`conversationId?`、`workingDir?`、`reason`（`new`、`resume`、`load` 或 `fork`）、`origin` | `env?`、`mcp?`、`instructions?`、`deny?` |
| `prompt.before` | `hooks:prompt` | `conversationId?`、`folderId?`、`agent`、`kind`（`prompt`、`steer` 或 `feedback`）、`origin`、`text`、`attachments?` | `replace?`、`removeAttachments?`、`append?`、`deny?` |
| `permission.request` | `hooks:permission` | `conversationId?`、`folderId?`、`agent`、`requestId`、`toolCall`、`options` | `decision?`、`reason?` |
| `hostTool.before` | `hooks:hostTool` | `conversationId?`、`folderId?`、`agent`、`tool`（`{ kind: "writeFile", path }` 或 `{ kind: "terminal", command, args?, cwd? }`） | `deny?` |

钩子怎样运行：

- **链式执行。**处理这个钩子的扩展按扩展 id 的顺序依次运行，每一个都看得到前面的扩展改过的结果。`deny`——`{ "reason": "…" }`，原因会显示给用户——会让整条链和这个操作都停下。
- **只采纳列出的输出字段。**钩子不认的字段丢弃并记日志；认的字段格式不对，算这个钩子失败。
- **失败**——出错、超时、返回无效结果——按钩子的 `onError` 处理：`pass`（默认）当作这个扩展没有应答、继续，`deny` 让操作停下。对 `permission.request`，`deny` 用这次请求的拒绝选项来拒绝——恰好有一个 `reject_once` 就用它，否则用唯一的 `reject_always`——两者都对不上唯一一个选项时交给用户。
- **时限**：每个钩子默认 3 秒、最多 10 秒，整条链 10 秒，等待还在启动的常驻进程最多 5 秒。
- **`prompt.before` 运行期间点停止**立刻生效：什么都不发送，草稿还给用户，还在运行的钩子调用由 Codeg 取消（`$/cancelRequest`）。
- **过期激活的应答会被丢弃**：钩子运行期间扩展被停用、重载或更新，它的应答不会改变任何东西。
- **每次改动都看得见。**改写、拒绝和自动应答，都会在会话里留一条记录。

各个钩子的输出起什么作用：

- **`session.open.before`** 在每次为会话真正启动智能体进程之前运行，也在已运行的智能体内部 fork 之前运行（`reason: "fork"`）——复用已在运行的会话时不运行，Codeg 自己的探测和一次性会话也从不运行。`env` 给智能体进程加环境变量；两个扩展设了同一个名字时，id 顺序靠后的生效，以 `CODEG_` 开头的名字也一样；fork 和父会话共用进程，所以忽略 `env`。`mcp` 是 `{ id, enabled?, env? }` 的列表，只作用于扩展**自己**声明的服务器：为这个会话启用（`true`）或停用（`false`），并追加环境变量——但对服务器 `agents` 列表里没有的智能体不起作用。`instructions` 是给智能体的文字，每条最多 8 KiB，每次启动所有扩展合计最多 32 KiB；放不下的那条会被丢弃。
- **`prompt.before`** 看得到发给智能体的每一条提示词：你亲手输入的，自动化、待办任务、聊天频道、助手、委派和扩展发出的——以及回合进行中输入的插话、智能体拉取的反馈。`replace` 替换文本；`removeAttachments` 列出要去掉的附件 `id`（不能新增附件）；`append` 追加 `{ text, visible? }` 块——`visible` 默认 `true`；为 `false` 时，文字放进隐藏的扩展上下文块交给智能体，每个扩展最多 32 KiB。`deny` 会把用户的文字留在输入框里，并显示原因。
- **`permission.request`** 在 Codeg 自己的自动应答之后运行；处在显式策略之下的会话——`codeg-cli run` 的权限策略、一次性会话、聊天频道——完全不运行它。`decision` 取 `allow_once`、`allow_always`、`reject_once`、`reject_always`，或 `ask`（和不写一样：由用户决定）——用 Agent Client Protocol 的拼法，没有 `deny`。[`permissions/respond`](/zh/reference/extensions/host-api#permissions-respond) 用同样的拼法，但会以 `invalid_params` 拒绝 `ask`，因为它什么也没应答。Codeg 在这次请求的选项里找那一种；找不到或者不止一个，就交给用户。多个扩展之间，第一个拒绝的优先，其次是第一个允许的，否则由用户决定。链上任何一个扩展失败过——不论它的 `onError` 是什么——或者请求的原始输入被截断（`rawInputTruncated`，超过 1 MiB），允许就降为 `ask`。用户可以按扩展用**自动应答权限**开关关掉它的应答。
- **`hostTool.before`** 在 Codeg 对路径或命令做完自己的检查之后、即将代智能体写文件或在终端里执行命令时运行。它只能拒绝：Codeg 自己的策略拒绝了的，仍然拒绝。

## 错误码 {#error-codes}

请求失败时，应答是一个 JSON-RPC 错误对象 `{ code, message, data? }`。Codeg 的宿主 API 返回的也是这些错误码；扩展的处理函数失败时，Codeg 读的也是它们。这里没有列出的错误码，按「操作失败」处理。

| 错误码 | 名称 | 含义 |
| --- | --- | --- |
| `-32700` | `parse_error` | 消息不是合法的 JSON |
| `-32600` | `invalid_request` | 消息不是合法的请求，或者请求被当成通知发、通知被当成请求发 |
| `-32601` | `method_not_found` | 没有这个方法——或者方法存在，但不能从调用所在的地方调用 |
| `-32602` | `invalid_params` | 参数不符合方法的 schema |
| `-32603` | `internal_error` | 处理函数因为自己的原因失败了 |
| `-32001` | `capability_denied` | 扩展没有被授予方法需要的 capability |
| `-32002` | `not_found` | 调用指定的东西不存在 |
| `-32003` | `conflict` | 调用输给了并发的改动：已经应答过、已经存在、之后被改过 |
| `-32004` | `unavailable` | 对方现在没法处理：进程没在运行、激活已被撤销、扩展开关关着 |
| `-32005` | `timeout` | 调用超时 |
| `-32006` | `rate_limited` | 在途或排队的调用太多 |
| `-32007` | `invalid_state` | 当前状态下不允许这个调用，例如钩子运行期间调用会改变状态的方法 |

扩展开关关着时，所有宿主调用都以 `unavailable` 失败，`data` 是 `{ "extensionsDisabled": true }`。
