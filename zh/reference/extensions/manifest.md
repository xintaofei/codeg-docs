---
title: 清单
description: codeg-extension.json 的每个字段——包的目录结构、顶层字段、十三类贡献、各个 capability 覆盖什么、包必须通过的规则、大小限制，以及带版本的设置和迁移。
---

# 清单

每个扩展包的根目录下都有一个 `codeg-extension.json`，也就是**清单**。它说明扩展是谁、需要哪个版本的 Codeg、贡献什么、可以做什么。Codeg 在你预览安装时读取它，不能完全理解的清单一律拒装，并把其中的权限整理成你要同意的清单。

Codeg 随扩展契约一起发布清单的 JSON Schema `manifest.schema.json`（draft 2020-12）；SDK 在 `schema/` 下附了一份。下面的表格以它为准。清单里的每个对象都拒绝它没定义的字段，所以拼错的键会报错，不会被悄悄忽略。主题的 [`decor`](/zh/reference/extensions/theme-decor#left-out-or-refused) 是个例外：里面有 Codeg 不认识的内容时，会跳过它并给出警告。

## 包的目录结构 {#package-layout}

```text
codeg-extension.json     the manifest (required)
dist/…                   a Node.js entry and everything it needs, bundled
bin/<platform>/…         native executables, one folder per platform
mcp/…                    MCP server entries
panels/*.json            json-render panel specs
ui/…                     iframe panels: an HTML entry each, and the files it loads
locales/<locale>.json    the extension's own text
media/…                  icons and images
README.md
```

只有清单是必需的，也只有 iframe 面板的位置是固定的（`ui/` 下）；其余都是约定，真正起作用的是清单里写的路径。

- **包根目录**是直接含有 `codeg-extension.json` 的那个文件夹：npm tarball 里的 `package/`，GitHub 仓库的根目录或你指定的子目录，或者你选的那个文件夹。
- **安装时不装任何东西。**Codeg 从不为扩展运行安装脚本，也不在线拉依赖，所以扩展运行的一切都要打包进包里。
- **平台键**沿用 ACP registry 的写法：`darwin-aarch64`、`darwin-x86_64`、`linux-aarch64`、`linux-x86_64`、`windows-aarch64`、`windows-x86_64`。
- **路径**一律是相对路径、用 `/` 分隔、不含 `.` 或 `..` 段，并且在每个平台上都能当文件名用：总长不超过 1024 字节、每段不超过 255 字节，不含 `\ : * ? " < > |` 和控制字符，任何一段都不以 `.` 或空格结尾，不是 `CON`、`NUL` 这类 Windows 设备名，包里也不能有只差大小写的两条路径。
- **符号链接**必须是相对的、解析后落在包内，并且不经过另一个链接。一个包最多 4096 个链接，每个都按一个文件计数，目标不超过 4096 字节。其他特殊文件会让包无效；空文件夹不算数。zip 顶层的 `__MACOSX/` 文件夹会被跳过。
- **树哈希**覆盖包里的每个文件和链接——路径、字节，以及是否可执行——已安装的副本在运行之前就按它核对。

## 顶层字段 {#top-level-fields}

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `format` | integer | 是 | 清单格式：`1`。 |
| `id` | string | 是 | 扩展的身份，`<publisher>.<name>`。 |
| `version` | string | 是 | 包的版本，SemVer 2.0：`1.2.0`、`2.0.0-beta.1`。 |
| `codeg` | string | 是 | 适用的 Codeg 版本：用逗号连接的比较式，例如 `>=0.53.0` 或 `>=1.2, <2`。 |
| `api` | integer | 是 | 编写时依据的宿主 API 主版本：`1`。 |
| `title` | [多语言文案](#localized-text) | 是 | 显示名称。 |
| `description` | 多语言文案 | 否 | 一句话说明。 |
| `icon` | string | 否 | 包里的图片（`media/icon.png`；png、jpg、jpeg、webp、gif 或 svg），或 [Lucide](https://lucide.dev/icons/) 图标名（`layout-dashboard`）。 |
| `runtime` | object | 否 | 扩展自己的进程。不写就不运行进程。见 [`runtime`](#runtime)。 |
| `capabilities` | string[] | 否 | 它可以经 Codeg 做什么；不能重复。见 [capability](#capabilities)。 |
| `contributes` | object | 否 | 它给 Codeg 加什么。见 [`contributes`](#contributes)。 |
| `keepPagesAlive` | boolean | 否 | API 1.6（Codeg 0.59.0）起：页面是否在后台保持打开。见[页面后台挂起](#keep-pages-alive)。 |
| `recommends` | object[] | 否 | 安装后推荐的其他 Harness 条目，写成 `{ "ref": "<publisher>/<name>" }`。从不自动安装。 |

**id** 由两段组成，每段是小写字母、数字和连字符，中间用一个点连接，总长不超过 64 个字符；两段都不能以连字符开头或结尾，publisher 段不能含点。已安装扩展的一切都以它为键：数据目录、密钥、面板（`ext:<id>:<panel>`）、智能体和工具。一个后端上每个 id 只装一份；[本地开发链接](/zh/guide/extensions#develop-locally)的文件夹以 `dev:<id>` 运行，和它分开。在官方中心，publisher 必须是条目所有者已认领的名字，首次导入后 id 不能再改；自行安装的扩展，id 由作者自定。

### 页面后台挂起 {#keep-pages-alive}

用户一离开页面（位置包含 `page` 的面板），Codeg 就会卸载它，回来时重新加载，所以需要留存的内容要放进 `storage/*` 或进程里。写上 `"keepPagesAlive": true` 后，扩展的页面会保持挂载、只是隐藏起来，直到扩展被重新加载、更新或停用。只有重新加载会让用户丢失当前位置时才需要它，例如很长的表单或实时视图：隐藏的页面仍占用内存，它的定时器和请求也会继续运行。

- 至少要有一个位置包含 `page` 的面板；工作区右侧面板里的标签页不受影响。
- 它只是默认值。用户可以在[扩展的设置](/zh/guide/extensions#manage-extensions)里更改，所以页面在两种情况下都要能正常工作。
- 0.59.0 之前的 Codeg 会拒绝带这个字段的清单：请把 `codeg` 设为 `>=0.59.0`。

### 多语言文案 {#localized-text}

类型为*多语言文案*的字段，写成按语言区分的字符串对象：

```json
{ "en": "Board", "zh-CN": "看板" }
```

键是 Codeg 的界面语言：`en`、`zh-CN`、`zh-TW`、`ja`、`ko`、`es`、`de`、`fr`、`pt`、`ar`。Codeg 显示当前语言的文案，没有就用 `en`，`en` 也没有就取第一项。其他格式合法的语言标签可以写，但会给出警告；格式不对或重复的是错误。类型是普通 `string` 的字段，例如快捷消息的 `content`、智能体的 `name`，不是多语言文案。

### `runtime` {#runtime}

扩展自己的进程，二选一：

- **Node.js**：`{ "node": ">=20", "main": "dist/index.js" }`。Codeg 用它在后端找到的 Node.js 启动 `main`，启动前先按 `node` 核对版本。不满足时扩展显示*需要 Node.js …*；Codeg 不会自动下载。
- **原生**：`{ "binary": { "darwin-aarch64": "bin/darwin-aarch64/ext", … } }`，每个[平台键](#package-layout)一个可执行文件。只用当前平台那一份；包里没有后端所在平台的可执行文件，就不能在那里安装。

扩展声明了钩子、事件、状态栏项或导航徽章时，进程是**常驻**的：随扩展启动，不会因空闲而结束。否则是**按需**的：第一次收到命令、面板请求、工具调用或 iframe 面板的调用时才启动，没有在途请求、空闲五分钟后结束。

## `contributes` {#contributes}

每个键都是可选的；Codeg 不认识的键会让它拒装这个包，并提示需要更新的 Codeg。除了 `settings`、`hooks` 和 `events`，每一类都是贡献的列表，每项有一个在同类里唯一的 `id`。除了有自己规则的[智能体](#contributes-agents)，id 以字母或数字开头，之后最多 63 个字母、数字、`.`、`_` 或 `-`。

### `settings` {#contributes-settings}

设置项，Codeg 按它生成设置表单。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | integer | 是 | 设置结构的版本，正整数。保存的设置不再适用时调大它。 |
| `migrate` | boolean | 否 | 设置来自较旧的 `version` 时，进程是否负责迁移（`settings/migrate`）。需要 `runtime`。 |
| `fields` | object[] | 否 | 各个字段，按表单里显示的顺序。 |

每个字段：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `key` | string | 是 | 1 到 128 个 `A-Z a-z 0-9 _ . -`。 |
| `type` | string | 是 | `string`、`number`、`integer` 或 `boolean`。 |
| `title` | 多语言文案 | 是 | 表单里的标签。 |
| `description` | 多语言文案 | 否 | 字段下方的帮助文字。 |
| `placeholder` | 多语言文案 | 否 | 输入框为空时的占位文字。 |
| `default` | 任意 | 否 | 没有保存值时用的值。密钥字段不能有。 |
| `enum` | array | 否 | 允许的值，显示为选择框。 |
| `enumTitles` | 多语言文案[] | 否 | `enum` 各个值的标签，一值一个，顺序相同。 |
| `secret` | boolean | 否 | 密钥字符串：存进系统密钥环（服务器上是只有所有者能访问的文件），之后不再显示，从不参与迁移，迁移模式下也不交给进程。 |
| `multiline` | boolean | 否 | 用多行文本框编辑的字符串。 |
| `required` | boolean | 否 | 这个设置有值之前，扩展不能运行。 |
| `min` | number | 否 | `number` 或 `integer` 字段允许的最小值。 |
| `max` | number | 否 | `number` 或 `integer` 字段允许的最大值。 |

密钥字段只能是没有 `default`、没有 `enum` 的 `string`；`min` 和 `max` 只用于数值字段，且 `min` 不大于 `max`；`default` 本身必须是合法的值。进程用 [`settings/get`](/zh/reference/extensions/host-api#settings-get) 读取设置，在 `initialize` 里拿到全部的值（包括密钥），通过 `settings/changed` 得知变化。能应答权限的扩展，设置页上还会有 Codeg 自己的**自动应答权限**开关；它不是清单字段。

### `tools` {#contributes-tools}

把扩展进程里的方法作为工具提供给智能体。需要 `runtime`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 工具 id，在本扩展内唯一。 |
| `description` | 多语言文案 | 是 | 工具做什么，写给模型看。 |
| `input` | JSON Schema | 是 | 输入的 schema：对象 schema（`"type": "object"`）。 |
| `output` | JSON Schema | 否 | 结构化输出的 schema：对象 schema。声明了它的工具，必须返回符合它的对象。 |

Codeg 经 `codeg-mcp`——它本来就给每个会话配的伴生进程——提供这些工具，并把每次调用作为 [`tool/call`](/zh/reference/extensions/protocol#requests-from-codeg) 交给进程。智能体看到的工具名是 `ext_<name>__<id>`，其中 `<name>` 是扩展 id 里 publisher 之后的部分，`A-Z a-z 0-9 _ -` 以外的字符换成 `_`。超过 48 个字符的名字会被截短并加上哈希后缀；同一个会话里两个工具名字撞了，两个都加上 `_<6 位十六进制>` 后缀。工具的 id、描述和 schema 都算进用户同意的范围。工具列表在会话启动时就定了：新加的工具只有新会话才拿得到。

### `commands` {#contributes-commands}

命令面板里的命令，可以带快捷键。需要 `runtime`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 命令 id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 在命令面板里的名称。 |
| `keybinding` | string | 否 | 快捷键，例如 `Mod+Shift+L`：修饰键（`Mod`、`Alt`、`Shift`）和一个键用 `+` 连接，必须有 `Mod` 或 `Alt`。`Mod` 在 macOS 上是 ⌘，在其他平台是 Ctrl。和 Codeg 自己的快捷键冲突时，Codeg 的优先。 |

命令被执行时——从命令面板、快捷键、状态栏项或页面的[顶部按钮](#contributes-panels)——进程收到 [`command/invoke`](/zh/reference/extensions/protocol#requests-from-codeg)。

### `panels` {#contributes-panels}

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 面板 id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 标签页和全页的标题。 |
| `icon` | string | 否 | 标签页和导航用的图标：包里的图片或 Lucide 图标名。 |
| `placements` | string[] | 是 | 可以出现在哪里：`workspace`（工作区右侧面板的一个标签页）、`page`（全页），或者两者都要。 |
| `nav` | object | 否 | 侧边栏导航块里打开全页的一行：`{}`，或者 `{ "badge": true }` 让进程在这一行上显示计数。需要 `page` 位置。 |
| `ui` | string | 是 | `declarative`（json-render spec）或 `frame`（沙箱 iframe）。 |
| `entry` | string | `frame` 必填 | 面板的文件：`declarative` 用 `.json` spec（可选）；`frame` 用 `ui/` 下的一个 `.html` 文件（必填）。 |
| `actions` | object[] | 否 | 自 API 1.3 起：面板以全页显示时，Codeg 右上角最多三个图标按钮，每个是 `{ id, title, icon, command? }`。需要 `page` 位置。 |

- **声明式面板**按 json-render spec 画出来——`{ "root": …, "elements": { … }, "state": { … } }`，最大 256 KiB——spec 来自 `entry`，或者由进程用 [`ui/panelPost`](/zh/reference/extensions/host-api#ui-panelpost) 推送；`ui/panelPost` 也能写入面板的状态（最大 1 MiB）。写入状态只改它指名的那几处：面板自己在别处写下的内容——`codeg.request` 的 `resultPath`、绑定的输入框——都会保留。没有 `entry` 的面板需要 `runtime`。声明式面板里凡是 Codeg 有对应组件的，Codeg 都用自己的组件来画，所以它们看起来和 Codeg 的其他部分一样。它的动作有 `codeg.request`——由进程经 [`panel/request`](/zh/reference/extensions/protocol#requests-from-codeg) 应答——以及 Codeg 自己执行的动作：`codeg.openConversation`、`codeg.openFolder`、`codeg.openTask`、`codeg.draftMessage`（只填进输入框，不发送）、`codeg.openUrl`（用系统浏览器打开）、`codeg.copy`，以及自 API 1.2 起的 `codeg.launchPanel`（打开扩展自己的某个面板，并把[启动数据](/zh/reference/extensions/sdk#launch-data)交给 iframe 面板；只在按下时执行）。自 API 1.3 起，它的状态里还有只读的 `/codeg/context`，即窗口当前的文件夹和会话，用 `watch` 盯住它，面板就能按窗口所在之处加载要显示的内容——见[跟随窗口](/zh/reference/extensions/sdk#following-the-window)。
- **iframe 面板**（`frame`）是 `ui/` 下的一个 HTML 入口，显示在沙箱 iframe 里。入口可以把一切都内联，也可以用相对地址加载 `ui/` 下的其他文件——脚本（含 module）、样式、图片、字体、用 `fetch` 取的数据：文档的基址是入口所在的目录，经一个短期能力凭证提供，所以 `/app.js` 这样的绝对路径解析不到（比如 Vite 要设 `base: "./"`）。一个面板就是一个文档：它不能导航，导航到自己的另一个文件也不行。有两种情况只有自包含的单文件能用：前面的登录代理没有放行 `GET /api/extensions/frame/*`（见[部署](/zh/getting-started/deployment#access-it-securely)），以及浏览器用 IPv6 地址打开服务器，如 `http://[::1]:3080`——这时请改用主机名或 IPv4 地址。iframe 面板通过 `@spacering-net/codeg-extension/frame` 和 Codeg 通信：`request(name, input)` 交给进程处理——所以需要 `runtime`，不过没有 `runtime` 的面板照样能显示——[宿主 API](/zh/reference/extensions/host-api#all-methods) 里标明可从 iframe 调用的方法，和进程的调用经过同样的检查。自 API 1.2 起，面板还能请窗口打开链接——在用户同意之后——或者显示对话、任务、文件夹或扩展的另一个面板（即[窗口方法](/zh/reference/extensions/sdk#window-methods)），并能在点击时复制到剪贴板。想让它看起来像 Codeg，就用 SDK 的 [UI 套件](/zh/reference/extensions/sdk#codeg-extension-ui)来做。见[安全说明](/zh/reference/extensions/#security-notes)。
- **导航行**排在 Codeg 自己的行之后，显示面板的图标和标题，后面用灰色小字写扩展名。每个扩展最多一个面板声明 `nav`。写了 `"badge": true`——需要 `runtime`——进程就用 [`ui/navBadge`](/zh/reference/extensions/host-api#ui-navbadge) 设置计数。
- **顶部按钮**（`actions`，自 API 1.3 起）是面板以全页显示时，Codeg 按声明顺序画在右上角、设置按钮左边的图标按钮（手机上在标题栏里）；面板在工作区右侧面板里显示时没有这些按钮。`id` 在面板内唯一，`title`（[多语言文案](#localized-text)，例如 `{ "en": "Refresh", "zh-CN": "刷新" }`）是按钮的提示和无障碍名称，`icon` 和面板的一样，是包里的图片或 Lucide 图标名。带 `command`——扩展的某个[命令](#contributes-commands)——的按钮，点击时不带参数执行这个命令。不带的按钮需要 `frame` 面板：点击以 `frame/action` 发给页面上的 iframe，那个 iframe 连上之前按钮是禁用的。页面上的 iframe 可以用 [`ui/setPageAction`](/zh/reference/extensions/sdk#page-actions) 给任意一个按钮显示计数、禁用它或让它显示忙碌。

### `statusBar` {#contributes-statusbar}

状态栏项，最多三项。需要 `runtime`：进程用 [`ui/statusBar`](/zh/reference/extensions/host-api#ui-statusbar) 设置每一项的文字、图标、颜色、提示和点击命令。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 状态栏项 id，在本扩展内唯一。 |
| `alignment` | string | 否 | `left` 或 `right`（默认）。这个版本里所有项都显示在右侧。 |
| `popover` | string | 否 | API 1.5（Codeg 0.57.0）起：扩展某个面板的 `id`。点击时在该项上方以弹出面板打开它，不再执行该项的 `command`。面板的 `ui` 不限，自身可以没有位置。旧版 Codeg 会拒绝带这个字段的清单，所以要把 `codeg` 设为 `>=0.57.0`。 |

### `hooks` {#contributes-hooks}

扩展处理的钩子。每个都需要 `runtime` 和对应的 [`hooks:*` capability](#capabilities)。钩子怎样运行见[协议参考](/zh/reference/extensions/protocol#hooks)。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `event` | string | 是 | `session.open.before`、`prompt.before`、`permission.request` 或 `hostTool.before`。 |
| `onError` | string | 否 | 出错、超时或返回无效结果时怎么算：`pass`（默认——当作这个扩展没有应答，继续）或 `deny`。 |
| `timeoutMs` | integer | 否 | 时限，毫秒，1 到 10000。默认 3000。 |

### `events` {#contributes-events}

扩展要订阅的事件名，例如 `["turn.completed", "task.changed"]`。每个都需要 `runtime` 和对应的 [`events:*` capability](#capabilities)。事件和载荷列在[协议参考](/zh/reference/extensions/protocol#events)里。

### `mcp` {#contributes-mcp}

包里的 MCP 服务器，提供给智能体的会话。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 服务器 id，在本扩展内唯一。 |
| `command` | string | 是 | `node`——用 Codeg 找到的 Node.js 运行脚本（脚本写在 `args` 里）——或者包里某个可执行文件的路径。 |
| `args` | string[] | 否 | 参数，原样传递。工作目录是已安装包的根目录，所以 `mcp/server.js` 指的是包里的文件。 |
| `env` | object | 否 | 环境变量。值里可以写 `${setting:<key>}`，会替换成那个设置的值，包括密钥。以 `CODEG_` 开头的名字和其它名字一样生效，只有 `CODEG_EXTENSION_ID` 和 `CODEG_EXTENSION_DATA_DIR` 始终是 Codeg 给的值。 |
| `agents` | `"all"` 或 string[] | 否 | 哪些智能体拿到这个服务器：`"all"`（默认），或者智能体 id 列表，例如 `["claude_code", "codex"]`。 |

每个拿到它的会话，都由 Codeg 自己启动一份服务器，智能体经 `codeg-cli` 连到它——`codeg-cli` 中继服务器的标准输入输出；停用扩展会结束这些服务器。[`session.open.before`](/zh/reference/extensions/protocol#hooks) 钩子可以为某个会话启用或停用扩展自己的服务器、追加环境变量，但不能加清单里没有声明的服务器。命令、参数、环境变量名和智能体都算进用户同意的范围。

### `agents` {#contributes-agents}

智能体，用 [ACP 注册表的条目格式](/zh/guide/custom-agents#the-distribution-json)，每个恰好一种分发方式。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 智能体 id，在本扩展内唯一：字母、数字、`.`、`_` 和 `-`，不以 `.` 开头。 |
| `name` | string | 是 | 显示名称。 |
| `version` | string | 否 | 显示用的版本标签；实际运行什么由 `distribution` 钉死。 |
| `description` | string | 否 | 一句话说明。 |
| `icon` | string | 否 | 包里的图片或 Lucide 图标名。 |
| `repository` | string | 否 | 源码仓库 URL，仅供显示。 |
| `website` | string | 否 | 网站 URL，仅供显示。 |
| `authors` | string[] | 否 | 作者，仅供显示。 |
| `license` | string | 否 | 许可证，仅供显示。 |
| `distribution` | object | 是 | 怎样获取和启动这个智能体：下面的键恰好写一个。 |

| 分发方式 | 字段 | 运行什么 |
| --- | --- | --- |
| `npx` | `package`（必填）、`args`、`env`、`cmd` | 确切版本的 npm 包 `@scope/adapter@1.2.3`——范围、dist-tag 和 git 地址都拒绝——运行它的 `bin` 入口（有多个时用 `cmd` 选一个） |
| `uvx` | `package`（必填）、`args`、`env`、`cmd` | 确切版本的 Python 包 `fast-agent-acp==0.9.24`，用 uv 运行 |
| `binary` | 按平台键分别写：`archive`、`sha256`、`cmd`（都必填）、`args`、`env` | 从 `archive` 下载的压缩包，解包或复用之前先按 `sha256`（64 位十六进制）校验，然后运行其中的 `cmd` |
| `bundled` | `node`（包里的脚本）和 `binary`（每个平台键一个可执行文件）二选一，另有 `args`、`env` | 本包里的文件 |

Codeg 把这个智能体命名为 `ext~<extension id>~<agent id>`——总长不超过 64 个字符——在 Codeg 列出智能体的地方，它显示为 `custom:ext~<extension id>~<agent id>`。每个智能体装进自己的文件夹，从不退回使用机器上已有的同名命令。`npx` 包安装时不运行安装脚本，JavaScript 的 `bin` 用 Codeg 的 Node.js 运行；见[已知限制](/zh/guide/extensions#known-limitations)。分发方式算进用户同意的范围，所以换版本就要重新同意。智能体不能在后端所在平台运行，只是警告，不是错误。

例如，一个来自 npm、一个随包附带——这时包里还得有 `agents/local.js` 这个文件：

```json
"agents": [
  {
    "id": "reviewer",
    "name": "Reviewer",
    "description": "An ACP adapter from npm, pinned to one version.",
    "distribution": { "npx": { "package": "@acme/reviewer-acp@1.4.2", "args": ["--acp"] } }
  },
  {
    "id": "local",
    "name": "Local agent",
    "distribution": { "bundled": { "node": "agents/local.js" } }
  }
]
```

扩展 id 是 `acme.agents` 时，它们的名字是 `ext~acme.agents~reviewer` 和 `ext~acme.agents~local`。

### `themes` {#contributes-themes}

界面主题。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 主题 id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 在主题选择里的名称。 |
| `light` | object | 否 | 浅色模式下的 token 值。 |
| `dark` | object | 否 | 深色模式下的 token 值。 |
| `decor` | object | 否 | API 1.7（Codeg 0.61.0）起：主题在颜色之外设的内容，例如工作区背后的场景和每类组件的样式。见[主题装饰](/zh/reference/extensions/theme-decor)。旧版 Codeg 会拒绝带这个字段的清单，请把 `codeg` 设为 `>=0.61.0`。 |

主题至少要设一个值，或者带有 `decor`。token 有 `background`、`foreground`、`card`、`card-foreground`、`popover`、`popover-foreground`、`primary`、`primary-foreground`、`secondary`、`secondary-foreground`、`muted`、`muted-foreground`、`accent`、`accent-foreground`、`destructive`、`border`、`input`、`ring`、`chart-1` 到 `chart-5`、`sidebar`、`sidebar-foreground`、`sidebar-primary`、`sidebar-primary-foreground`、`sidebar-accent`、`sidebar-accent-foreground`、`sidebar-border`、`sidebar-ring` 和 `radius`。`radius` 是长度，例如 `0.625rem`；其余 token 都是颜色——`#rgb`、`#rrggbb`、`#rrggbbaa`，或者只含数字、`%`、`deg`、空格和 `/` 的 `rgb()`、`hsl()`、`oklch()`——最多 64 个字符。

### `terminalThemes` {#contributes-terminalthemes}

终端配色。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 配色 id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 在终端配色设置里的名称。 |
| `light` | object | 否 | 浅色模式下的颜色。 |
| `dark` | object | 否 | 深色模式下的颜色。 |

键沿用 xterm 的：`foreground`、`background`、`cursor`、`cursorAccent`、`selectionBackground`、`selectionForeground`、`selectionInactiveBackground`、`scrollbarSliderBackground`、`scrollbarSliderHoverBackground`、`scrollbarSliderActiveBackground`、`overviewRulerBorder`，八种颜色 `black`、`red`、`green`、`yellow`、`blue`、`magenta`、`cyan`、`white`，以及它们的 `bright…` 形式（`brightBlack` 到 `brightWhite`）。值是 `#rgb`、`#rrggbb` 或 `#rrggbbaa`。

### `quickMessages` {#contributes-quickmessages}

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 在列表里的名称。 |
| `content` | string | 是 | 填进输入框的文字。 |

### `automationTemplates` {#contributes-automationtemplates}

自动化模板库里的模板。选中后打开已填好的自动化编辑器；它自己从不保存任何东西。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | id，在本扩展内唯一。 |
| `title` | 多语言文案 | 是 | 在模板库里的名称。 |
| `description` | 多语言文案 | 否 | 这个自动化做什么。 |
| `icon` | string | 否 | 包里的图片或 Lucide 图标名。 |
| `prompt` | string | 是 | 自动化发出的提示词。 |
| `trigger` | string | 是 | `schedule`（按 cron 计划）或 `manual`（只在手动运行时）。 |
| `cron` | string | 否 | 五段 cron 表达式；`schedule` 必填。 |
| `isolation` | string | 否 | `worktree`（每次运行一个新的 worktree，默认）或 `shared`（就在文件夹本身里）。 |

## capability {#capabilities}

一个 capability 允许扩展使用 Codeg 的一部分。没有授予对应 capability 的宿主 API 调用会被拒绝（`capability_denied`），每个钩子和事件也都需要自己的 capability。

| capability | 允许做什么 |
| --- | --- |
| `conversations:read` | 列出会话，读取单个会话和它的消息 |
| `conversations:write` | 新建会话、发提示词、取消 |
| `permissions:respond` | 用 `permissions/respond` 应答权限请求 |
| `folders:read` | 列出文件夹，读取单个文件夹、它的 git 状态和当前分支 |
| `tasks:read` | 列出和读取看板任务 |
| `tasks:write` | 新建、启动、取消看板任务，添加备注 |
| `automations:read` | 列出自动化 |
| `automations:write` | 新建自动化、立即运行 |
| `notify` | 系统通知、toast 和聊天频道消息 |
| `agents:read` | 列出已安装的智能体和它们的模型 |
| `usage:read` | Token 用量汇总 |
| `hooks:session` | 处理 `session.open.before` |
| `hooks:prompt` | 处理 `prompt.before` |
| `hooks:permission` | 处理 `permission.request` |
| `hooks:hostTool` | 处理 `hostTool.before` |
| `events:session` | `session.started`、`session.closed`、`session.error` |
| `events:turn` | `turn.completed` |
| `events:tool` | `tool.called`、`tool.updated` |
| `events:permission` | `permission.requested`、`permission.resolved` |
| `events:task` | `task.changed` |
| `events:automation` | `automation.run.started`、`automation.run.finished` |
| `events:git` | `git.committed`、`git.pushed` |
| `events:conversation` | `conversation.changed` |
| `events:workspace` | `workspace.opened`、`workspace.closed`、`workspace.archived`、`worktree.created`、`worktree.archived`、`conversation.created` |

有些宿主方法不需要 capability：`ui/*`、`storage/*`、`settings/get`、`secrets/*` 和 `log`。每个方法需要哪个 capability，列在[宿主 API 参考](/zh/reference/extensions/host-api#all-methods)里。

## 规则 {#rules}

预览时 Codeg 按这些规则检查包，`codeg-cli extension validate` 离线做同样的检查：

- **不认识就拒装。**更新的 `format` 或 `api`，或者它不认识的贡献类型、capability、钩子、事件、平台键，都会拒装并提示*需要更新的 Codeg*。任何未知字段都是错误；只有主题的 [`decor`](/zh/reference/extensions/theme-decor#left-out-or-refused) 里的未知字段是警告。
- **`format` 和 `api` 是 `1`，`codeg`** 必须包含安装它的那个 Codeg 的版本。
- **只有带 `runtime` 的扩展**才能声明钩子、事件、命令、工具、状态栏项、导航徽章、没有 `entry` 的声明式面板，或 `settings.migrate`。
- **钩子和事件需要对应的 capability**：`prompt.before` 需要 `hooks:prompt`，`turn.completed` 需要 `events:turn`，以此类推。声明了却没用上的 `hooks:*` 或 `events:*` capability 只是警告。
- **id 在同类里唯一**，设置键、钩子和事件也一样。
- **面板**至少有一个位置（只由状态栏项的 `popover` 打开的面板可以没有），且不重复；`nav` 需要 `page` 位置，每个扩展最多一个面板声明它；`actions` 同样需要 `page` 位置，每个面板最多三个，id 在面板内不重复，`command` 必须是扩展的某个命令，不带 `command` 的按钮只能用在 `frame` 面板上；`frame` 面板的 `entry` 是 `ui/` 下的 `.html` 文件，`declarative` 面板的是 `.json` 文件。
- **钩子时限**是 1 到 10000 毫秒；**状态栏项**最多三项。
- **设置**：`version` 是正整数，键只用允许的字符，每个字段自洽（见 [`settings`](#contributes-settings)）。
- **工具**的 `input` 和 `output` 是对象 schema。
- **MCP 服务器**：环境变量名合法，每个 `${setting:<key>}` 都指向已声明的设置，`agents` 列表不为空。
- **智能体**：id 合法且总长在 64 个字符以内，`npx` 和 `uvx` 写确切版本，`binary` 的每个平台都有压缩包 URL、`sha256` 和 `cmd`，`bundled` 恰好一个入口，环境变量名合法。
- **主题**至少设一个值，并符合[允许的写法](#contributes-themes)，或者带有[符合规则](/zh/reference/extensions/theme-decor#left-out-or-refused)的 `decor`；`schedule` 的**自动化模板**有合法的五段 cron 表达式；**推荐**写成 `<publisher>/<name>`。
- 清单引用的**文件**存在且是文件（会顺着包内的链接找），`runtime.binary` 有后端所在平台的可执行文件。
- **包**作为一棵树是合法的——见[包的目录结构](#package-layout)——来自官方中心的，还要在[大小限制](#size-limits)之内。
- Codeg 不认识的语言写的**文案**只是警告。

## 大小限制 {#size-limits}

- **来自官方扩展中心**的包，按 SRN 公布的数字限制，Codeg 安装时读取并再查一遍。目前是暂定值：整包和单个平台的运行时都是 **24 MiB**，文件 **2000** 个，单个面板 spec **256 KiB**。 `codeg-cli extension validate --official` 离线检查时用内置的同一组数字。
- **自行安装**的包不设大小上限，只检查能否安全解包——没有逃出包的路径、没有绝对路径、没有指向包外的链接、没有设备文件——并在写入时边写边计数，磁盘写满按普通错误处理。
- **运行时**对所有扩展都适用：面板 spec 最大 256 KiB、状态最大 1 MiB，状态栏文字最多 64 个字符、提示最多 512 个字符，单个存储值最大 256 KiB、每个扩展合计 5 MiB，单个密钥最大 2 KiB，单条协议消息最大 4 MiB。

## 设置的版本和迁移 {#settings-versions-and-migration}

`settings.version` 是设置结构的版本。每次更新和每次替换来源——不论版本号变大、不变还是变小——Codeg 都按**新**版本的字段校验保留下来的设置：

1. 符合的设置原样保留。
2. 不符合、新的 `version` 更大且写了 `"migrate": true` 的，进行迁移：Codeg 以[迁移模式](/zh/reference/extensions/protocol#migration-mode)启动新版本的进程，发送带旧版本号和旧值的 `settings/migrate`，按新字段校验返回的结果，再一步同时切换到新版本和迁移后的设置。进程看不到任何密钥的值，也不能返回密钥。
3. 其他情况——没有迁移、`version` 没变或变小、迁移失败——新版本保持停用，状态为**设置需要修复**，直到用户在表单里改好设置或恢复默认。

新值写入成功之前，旧值一直保留，所以失败的更新可以重试。设置里的密钥从不迁移：按键名保留原值，包括新版本不再声明的键，只在卸载时删除。新版本要求、但还没人设置过的密钥，同样算**设置需要修复**。

## 示例 {#examples}

一个纯声明式扩展——什么都不运行：

```json
{
  "format": 1,
  "id": "acme.dusk",
  "version": "1.0.0",
  "codeg": ">=0.52.0",
  "api": 1,
  "title": { "en": "Dusk", "ja": "夕暮れ" },
  "description": { "en": "A calm dusk palette." },
  "icon": "palette",
  "contributes": {
    "themes": [
      {
        "id": "dusk",
        "title": { "en": "Dusk" },
        "light": { "background": "#fafafa", "primary": "hsl(250deg 60% 50%)", "radius": "0.625rem" },
        "dark": { "background": "#1b1d2b", "primary": "oklch(0.7 0.15 260 / 90%)", "radius": "10px" }
      }
    ],
    "terminalThemes": [
      {
        "id": "dusk",
        "title": { "en": "Dusk" },
        "dark": { "background": "#1b1d2b", "foreground": "#e5e7eb", "brightBlue": "#93c5fd" }
      }
    ],
    "quickMessages": [
      { "id": "explain", "title": { "en": "Explain" }, "content": "Explain this code step by step." }
    ],
    "automationTemplates": [
      {
        "id": "daily-summary",
        "title": { "en": "Daily summary" },
        "icon": "calendar",
        "prompt": "Summarize yesterday's commits.",
        "trigger": "schedule",
        "cron": "0 9 * * *"
      }
    ]
  }
}
```

一个带进程、设置、带导航行的面板、状态栏项、工具和命令的扩展——包里还要有它引用的文件 `dist/index.js` 和 `panels/board.json`：

```json
{
  "format": 1,
  "id": "acme.issues",
  "version": "1.0.0",
  "codeg": ">=0.52.0",
  "api": 1,
  "title": { "en": "Issues", "zh-CN": "问题" },
  "icon": "ticket",
  "runtime": { "node": ">=20", "main": "dist/index.js" },
  "capabilities": ["conversations:write", "hooks:prompt", "events:turn"],
  "contributes": {
    "settings": {
      "version": 1,
      "fields": [
        { "key": "baseUrl", "type": "string", "title": { "en": "Server URL" }, "required": true },
        { "key": "token", "type": "string", "title": { "en": "API token" }, "secret": true, "required": true }
      ]
    },
    "panels": [
      {
        "id": "board",
        "title": { "en": "Issues" },
        "icon": "layout-dashboard",
        "placements": ["workspace", "page"],
        "nav": { "badge": true },
        "ui": "declarative",
        "entry": "panels/board.json"
      }
    ],
    "statusBar": [{ "id": "assigned" }],
    "tools": [
      {
        "id": "search",
        "description": { "en": "Search issues by text." },
        "input": {
          "type": "object",
          "properties": { "query": { "type": "string" } },
          "required": ["query"]
        }
      }
    ],
    "commands": [{ "id": "sync", "title": { "en": "Sync issues" }, "keybinding": "Mod+Shift+I" }],
    "hooks": [{ "event": "prompt.before", "onError": "pass" }],
    "events": ["turn.completed"]
  }
}
```

第二个扩展会运行代码，所以它的安装弹窗会标出**运行代码**、**可改写提示词**和**给 agent 加工具**。
