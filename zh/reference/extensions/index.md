---
title: 扩展参考
description: 写给扩展作者——用模板新建扩展、构建和发布、SDK 的各个入口、codeg-cli extension 命令、安全模型，以及版本如何保持兼容。
---

# 扩展参考

本节讲怎样写一个[扩展](/zh/guide/extensions)。两个页面帮你动手写，三个页面描述扩展和 Codeg 之间的契约，本页讲它们周边的事：

- [**写第一个扩展**](/zh/reference/extensions/first-extension)——一步步把一个小扩展从空文件夹做成一个包。
- [**SDK**](/zh/reference/extensions/sdk)——`@spacering-net/codeg-extension`：`codeg` 对象、面板构造辅助、iframe 桥、UI 套件和测试宿主。
- [**清单**](/zh/reference/extensions/manifest)——`codeg-extension.json`：每个字段、包的目录结构、capability、包必须通过的规则和大小限制。
- [**主题装饰**](/zh/reference/extensions/theme-decor)——主题在颜色之外还能设什么：工作区背后的场景、每类组件的样式，以及它们用到的图形。
- [**进程协议**](/zh/reference/extensions/protocol)——Codeg 和扩展进程怎样通信：基于 stdio 的 JSON-RPC 2.0、握手、钩子和事件、取消、超时和错误码。
- [**宿主 API**](/zh/reference/extensions/host-api)——扩展能调用的每个 Codeg 方法，由 Codeg 的方法表生成。

::: warning 实验性
扩展是 **0.54.0** 新增的实验性功能，默认开启（[开关在哪](/zh/guide/extensions#turn-extensions-on)）。清单和宿主 API 的第 1 版之内，这里的内容只增不改，但整个功能仍可能调整。
:::

## 新建扩展 {#start-an-extension}

`codeg-cli extension init` 可以用 `panel`（默认）、`frame`、`hook`、`mcp` 或 `theme` 模板创建工程。生成的 `package.json` 从 npm 安装 `@spacering-net/codeg-extension`，版本范围为 `^1.7.0`。声明式面板用 `panel`。需要自定义 iframe 时，用 `--template frame`，模板自带 React 19 和 Codeg 的界面组件库。[界面组件库](/zh/reference/extensions/sdk#codeg-extension-ui)

```sh
codeg-cli extension init my-board --template panel --id acme.my-board
cd my-board
npm install
npm run build
codeg-cli extension dev dist
```

最后一行把包[以本地开发方式加载](/zh/guide/extensions#develop-locally)进正在运行的 Codeg，并跟随它的日志；重新构建后 Codeg 会自动重载。`dev` 和所有作用于正在运行的 Codeg 的 `codeg-cli extension` 命令一样，必须在 Codeg 运行的那台机器上执行：它走 Codeg 的本机通道，不走 `--url` 或 `CODEG_URL`，并且要求**扩展**开关和[命令行访问](/zh/reference/settings/system#command-line-access)都已打开。

`frame` 模板的构建会将 `src/ui/main.tsx` 和它导入的 CSS 打包进 `dist/ui/main.html`。SDK 预构建的样式覆盖组件本身，面板布局可以用自己的 CSS。

要使用自己构建的 SDK，在运行 `init` 时设置 `CODEG_EXT_SDK_SPEC`。例如 `file:/absolute/path/to/the.tgz` 会替换 `package.json` 中的 npm 版本范围。

工程和包是两个不同的文件夹：

- **工程根目录**放源码：`codeg-extension.json`、`src/`，以及可能有的 `panels/`、`media/` 和 `locales/`。
- **`dist/` 才是包**——Codeg 安装的就是这个文件夹，根目录下有 `codeg-extension.json`。`npm run build` 把清单、`README.md`、`panels/`、`media/` 和 `locales/` 复制进去，把 `src/index.ts` 打包成 `dist/dist/index.js`，把每个 `src/mcp/<name>.ts` 打包成 `dist/mcp/<name>.js`。清单里的路径都是包内路径，所以 `"main": "dist/index.js"` 在工程里指的是 `dist/dist/index.js`。
- **把一切都打包进去。**Codeg 从不为扩展运行 `npm install` 或任何安装脚本：包里有什么就运行什么，同意指纹覆盖的也正是这些。模板的构建把所有依赖打包成面向 Node 20 的 CommonJS。
- **工程的 `package.json` 里不要写 `"type": "module"`。**打包产物是 CommonJS，而 Node 按它上方最近的 `package.json` 决定怎样加载 `.js` 文件。模板的构建会写一份不带 `type` 的 `dist/package.json`，所以包在哪里运行都按 CommonJS 加载；如果布局里没有这个文件，工程 `package.json` 里的 `"type": "module"` 会让 Node 在原地运行包时——`codeg-cli extension dev dist` 就是这样——把产物当成 ES 模块加载而失败。

`codeg-cli extension validate dist` 会离线检查清单、文件、大小限制、授权和同意指纹。它也会提示未知的宿主方法。如果包里有 `package.json`，版本不一致时会给出提示。模板构建要求 `package.json` 和 `codeg-extension.json` 的版本一致，`pack --npm` 也会在验证 tarball 时强制检查。`--official` 会应用 Codeg 内置的官方扩展中心大小限制。[大小限制](/zh/reference/extensions/manifest#size-limits)

## 让智能体来写 {#let-an-agent-write-it}

Codeg 自带一个技能 **`codeg-extension-authoring`**，把这几页的内容教给智能体：工程布局、清单、钩子、事件、命令、面板、工具、MCP 服务器、设置和测试——并要求它在交差之前先用 `codeg-cli extension validate` 检查、用 `codeg-cli extension dev` 加载。

1. 打开**扩展**开关后，进入[驾驭工程](/zh/guide/harness) → **技能包** → **界面**：这个技能是 **编写扩展** 那一行。
2. 像技能包里的其他技能一样，为需要的智能体打开它。之后新建的会话里，智能体才有这个技能。
3. 在会话里输入 `/codeg-extension-authoring`，后面写上扩展要做的事——Codex 里用 `$codeg-extension-authoring`。

智能体在自己的 shell 里运行 `codeg-cli`，所以 `dev` 需要打开[命令行访问](/zh/reference/settings/system#command-line-access)。加载一个文件夹就等于同意运行它的代码：技能要求智能体先把授权内容给你看、问过你，才用 `--yes` 链接这个文件夹，或者把 `dev` 留给你来运行。

如果你要继续使用扩展，技能会让智能体通过单独的预览安装构建产物，之后解除开发链接。在测试时保存的设置、存储和密钥属于开发实例。

## 发布扩展 {#publish-an-extension}

每一种[安装扩展](/zh/guide/extensions#install-an-extension)的方式，都对应一种发布方式：

- **npm。**构建时还会写一份 `dist/package.json`——工程的 `name` 和 `version`，以及覆盖 `dist/` 里全部内容的 `files`——所以发布的是包，而不是工程：

  ```sh
  npm run build
  npm pack ./dist
  codeg-cli extension pack dist --npm my-board-0.1.0.tgz
  npm publish ./dist
  ```

  第二、三行是可选的检查，确认 tarball 里有清单引用的文件，以及 MCP 服务器 `args` 里以规范包内路径写出（如 `mcp/server.js`，而不是 `./mcp/server.js`）、且 `dist/` 中存在的脚本——`--npm` 后面写 `npm pack` 打印出的文件名。发布带 scope 的包名时加 `--access public`。这样 tarball 的 `package/` 正好就是这个包，也就是 Codeg 安装的内容；工程自己的 `package.json` 保持 `private`，所以在工程根目录执行 `npm publish` 会被拒绝。
- **GitHub。**把 `codeg-cli extension pack` 生成的 zip 作为名为 `codeg-extension.zip` 的 Release 资产上传——既没写 ref 也没写子目录的安装，会从最新的 Release 里取它——或者把构建好的包提交进仓库，安装时带上子目录，例如 `github:acme/my-board/dist#v1.0.0`。
- **压缩包或索引。**`codeg-cli extension pack dist` 生成 `<id>-<version>.zip` 并打印包的树哈希（`contentSha256`）。zip 放在哪里都行，也可以写进[索引](/zh/guide/extensions#extension-sources)。压缩包 URL（`#sha256=…`）或索引条目可以带的 `sha256`，是下载到的文件本身的 SHA-256，64 位十六进制——即 `shasum -a 256` 打印的值——不是树哈希。
- **官方扩展中心。**由 SRN 的维护者上架；会运行代码的扩展，每个修订都要维护者批准后用户才能安装。

## SDK {#the-sdk}

SDK 是 `@spacering-net/codeg-extension`，有这些入口：

| 导入 | 运行在 | 内容 |
| --- | --- | --- |
| `@spacering-net/codeg-extension` | 扩展进程（Node 20 及以上） | `defineExtension`、`codeg` 对象——按命名空间分组的宿主 API，以及 `hooks`、`events`、`commands`、`panels`、`tools`、`statusBar`、`nav`、`settings`、`log`——错误类型和生成的线上类型 |
| `@spacering-net/codeg-extension/frame` | iframe 面板 | 和 Codeg 的桥接：握手、`request(name, input)`、面板可以调用的宿主方法、窗口方法（打开链接，显示对话、任务或文件夹，打开它的另一个面板；设置页面顶部按钮的状态）、这些按钮的点击、上下文更新、主题、调整尺寸 |
| `@spacering-net/codeg-extension/ui`、`/ui/markdown`，以及 CSS `/ui/styles.css`、`/ui/theme.css` | iframe 面板（React 19） | UI 套件：Codeg 自己的组件和 `Markdown`，带 Codeg 的主题和字体 |
| `@spacering-net/codeg-extension/spec` | 任何地方 | json-render 面板 spec 的类型和构造辅助，以及面板动作 `codeg.request`、`codeg.openConversation`、`codeg.openFolder`、`codeg.openTask`、`codeg.draftMessage`、`codeg.openUrl`、`codeg.copy`、`codeg.launchPanel` |
| `@spacering-net/codeg-extension/testing` | 测试 | `createTestHost()`：一个假的 Codeg，能运行你的钩子、事件、命令、面板请求和工具，伪造宿主方法并记录调用 |

入口模块的默认导出是 `defineExtension(…)` 的返回值。清单是这样时：

```json
{
  "format": 1,
  "id": "acme.command-guard",
  "version": "0.1.0",
  "codeg": ">=0.54.0",
  "api": 1,
  "title": { "en": "Command guard" },
  "runtime": { "node": ">=20", "main": "dist/index.js" },
  "capabilities": ["hooks:permission", "events:turn"],
  "contributes": {
    "hooks": [{ "event": "permission.request", "onError": "pass" }],
    "events": ["turn.completed"]
  }
}
```

进程可以这样写：

```ts
import { defineExtension } from "@spacering-net/codeg-extension"

export default defineExtension({
  activate(codeg) {
    codeg.hooks.on("permission.request", (input) => {
      const command = JSON.stringify(input.toolCall.rawInput ?? "")
      if (/\brm\s+-rf\s+\//.test(command)) {
        return { decision: "reject_once", reason: "rm -rf / is blocked" }
      }
    })

    codeg.events.on("turn.completed", (event) => {
      codeg.log.info(`${event.agent} finished a turn (${event.stopReason})`)
    })
  },
})
```

- **所有处理函数都在 `activate` 里注册。**它返回时，SDK 告诉 Codeg 这个进程能处理什么；Codeg 只会把清单声明过、*并且*注册了的东西发给进程。
- **不要在 `activate` 里 `await` 宿主调用。**`activate` 在握手期间运行，而 Codeg 要等握手完成才处理宿主调用：在 `activate` 里发起的调用会等到那时才发出。await 它会卡住握手——握手总共只有 10 秒——而且 5 秒后这类调用会以 `invalid_state` 失败。先把事情发起，让它之后再完成。在 `activate` 里调用的 `codeg.statusBar.set` 和 `codeg.nav.setBadge` 会随握手一起发出，立刻显示。
- **钩子处理期间会被拒绝的方法，要等钩子返回之后再调用**——即宿主 API 标为 `allowedInHook: false` 的方法，例如 `conversations/sendPrompt`、`tasks/start`、`tasks/addNote`。见[钩子处理期间的调用](/zh/reference/extensions/protocol#calls-during-hooks)。
- 如果定义了 **`deactivate`**，Codeg 停止进程时会调用它，留 2 秒，然后结束进程。**`migrateSettings`** 负责[设置迁移](/zh/reference/extensions/manifest#settings-versions-and-migration)。
- 每个宿主**请求**方法都接收参数和一个可选的 `{ signal, timeoutMs }`；中止 signal 会让调用以 signal 的 reason reject；如果请求已经发出，还会发送 `$/cancelRequest`。Codeg 用错误应答的调用会 reject 一个 `CodegError`，它的 `code` 是[错误码](/zh/reference/extensions/protocol#error-codes)之一。通知——`codeg.log`、`codeg.panels.post`、`codeg.statusBar.set`、`codeg.nav.setBadge`——没有返回值。

扩展不一定要用 SDK 或 Node：[协议](/zh/reference/extensions/protocol)就是普通的 JSON-RPC，`runtime.binary` 的扩展按平台提供原生可执行文件。

## 命令行 {#the-command-line}

`codeg-cli extension` 提供写扩展用的工具，也能在没有界面的地方管理扩展。`init`、`validate` 和 `pack` 离线工作。其余命令作用于正在运行的 Codeg，所以要在 Codeg 运行的那台机器上执行：它们经本机通道连接——不能用 [`--url` 或 `CODEG_URL`](/zh/guide/command-line#choose-which-codeg-to-use)——并且要求**扩展**开关和[命令行访问](/zh/reference/settings/system#command-line-access)已打开。

| 命令 | 作用 |
| --- | --- |
| `init [DIR] [--template panel\|frame\|hook\|mcp\|theme] [--id ID] [--force]` | 按模板新建工程。用 `--force` 可写入已有文件的目录 |
| `validate DIR [--official]` | 离线检查包：清单、文件、大小限制、授权和指纹、调用的宿主方法 |
| `pack DIR [--out FILE]` | 生成用来上传或托管的 zip（默认 `<id>-<version>.zip`），并打印它的树哈希 |
| `pack DIR --npm TARBALL` | 检查 npm tarball 的版本是否与清单一致，以及它是否包含引用的文件和 MCP 脚本 |
| `dev DIR [--yes] [--no-follow]` | 将目录链接为 `dev:<id>`，跟随日志直到按 Ctrl-C。加 `--no-follow` 时，命令退出后保留链接 |
| `unlink ID` | 通过 ID 或 `dev:<id>` 移除开发链接，恢复因此暂停的已安装扩展 |
| `logs ID [--follow]` | 查看扩展的日志（链接用 `dev:<id>`） |
| `emit DIR\|ID EVENT [--data JSON]` | 给扩展投递一个事件，就像它真的发生了一样 |
| `request DIR\|ID PANEL NAME [--input JSON]` | 调用面板的某个请求处理函数 |
| `install SOURCE [--yes]` | 从 npm、GitHub、压缩包 URL 或后端那台机器上的目录安装 |
| `update ID [--yes]` | 从来源更新已安装的扩展 |
| `list` | 已安装的扩展和本地开发链接 |
| `uninstall ID [--yes]` | 卸载扩展，连同它的数据和密钥 |

每个命令都支持 `--json`。`--yes` 可以写成 `-y`，`--follow` 写成 `-f`，`--out` 写成 `-o`。`--data` 和 `--input` 接收 JSON，也可以写 `@FILE` 从文件读取。

## 安全说明 {#security-notes}

- **capability 是声明，不是隔离边界。**Codeg 的网关只在用户授予的 capability 范围内响应扩展的调用，也只运行它声明过的钩子和事件，所以扩展*经 Codeg* 做的事是可预期的。但扩展进程以用户身份在后端那台机器上运行：它可以直接读取 Codeg 的数据目录和令牌文件、运行程序、访问网络。防恶意扩展靠的是分发这一端——官方中心在安装时核对的审核与批准记录；自行安装的来源，靠用户自己选择信任的来源——以及停用扩展。
- **进程环境。**扩展进程只继承 `PATH`、`HOME`、`USERPROFILE`、`LANG`、`LC_ALL`、`TMPDIR`、`TEMP`、`TMP`、`SYSTEMROOT` 和代理相关的变量，另加 `CODEG_EXTENSION_ID` 和 `CODEG_EXTENSION_DATA_DIR`。Codeg 的令牌一个都不会传下去——这能让它们不出现在子进程和日志里，但并不能让扩展够不着它们。
- **包校验。**确认安装时会核对暂存文件的树哈希和同意指纹。代码类扩展的指纹覆盖每个字节，安装或更新时包有变化就需重新同意。启动时使用已保存的安装和清单。对于开发链接，用户同意运行链接目录中的代码，申请的权限变化时需再次同意。[本地开发](/zh/guide/extensions#develop-locally)
- **密钥。**凭据请用 `secrets/*` 或 `secret` 设置项保存，它们存进系统密钥环（服务器上是只有所有者能访问的文件）。`storage/*` 的值不加密地放在 Codeg 的数据库里。MCP 服务器 `env` 里的 `${setting:<key>}` 会把这个值——包括密钥——交给那个服务器的进程。
- **权限应答。**钩子链上任何一个扩展出错、超时或返回无效结果，以及请求的输入被截断时，扩展的*允许*都不被接受；*拒绝*照常生效。用户可以按扩展关掉**自动应答权限**。
- **iframe 面板。**Codeg 从不让窗口导航到扩展的 HTML：它取回面板文档，作为 iframe 的 `srcdoc` 放进去，带 `sandbox="allow-scripts allow-forms"`——不同源、不能导航顶层、不能弹窗——和 `allow="clipboard-write"`（因此能在点击时复制），以及它注入的 Content Security Policy。面板经桥接只能调用 `request(name, input)` 和[宿主 API](/zh/reference/extensions/host-api#all-methods) 里标明可从 iframe 调用的方法，一律经过网关；另外还有四个由窗口自己应答的[窗口方法](/zh/reference/extensions/sdk#window-methods)：打开链接——只在用户同意后，或者是用户为这个扩展设为总是允许的网站——显示对话、任务、文件夹或扩展自己的另一个面板，以及设置它的页面顶部按钮的徽章和状态。文件查看器和时间线条目的 iframe 也可调用各自挂载点的方法。[挂载点方法](/zh/reference/extensions/sdk#mount-point-methods)

  面板在文档之外加载的文件，地址里都带着一个只属于那一个打开的面板的短期能力凭证：它只能读那个修订 `ui/` 下的文件，面板关掉、扩展停用、更新或重新加载时就失效；每个响应都是一个沙箱文档，直接打开时什么也不会运行。面板不能导航，导航到这些文件也不行。
- **Windows 上的 iframe 面板。**Codeg 桌面应用在 Windows 上使用的 WebView 会把桌面应用的 IPC 也注入子 frame，所以在 **Windows 桌面应用**里，iframe 面板有可能绕过网关直接调用 Codeg 的命令——不管这个扩展有没有进程。对本机的工作区，这是接受的：iframe 面板是用户同意运行的代码（有它就算代码类扩展），以用户身份运行在用户自己的机器上，而 capability 本来就不是隔离边界。**远程工作区**不一样——它的扩展来自服务器，面板却由桌面客户端画出来，而客户端的 IPC 可能够得着它为其他远程工作区保存的令牌——所以在确认这条路被挡住之前，Windows 桌面应用不显示远程工作区的 iframe 面板，改为提示在浏览器里打开这个工作区。声明式面板、浏览器，以及 macOS 和 Linux 的桌面应用都不受影响。

## 版本与兼容 {#versions-and-compatibility}

- **清单**声明 `format: 1` 和 `api: 1`，并在 `codeg` 里写明适用的 Codeg 版本。凡是 Codeg 不认识的——更新的 format 或 API 版本、贡献类型、capability、钩子、事件或平台——都会让它拒绝安装，并提示需要更新的 Codeg。
- **宿主 API** 的版本是 **1.7**，由 Codeg **0.61.0** 及以后的版本提供（0.59.0 和 0.60.0 提供 1.6，0.57.0 到 0.58.x 提供 1.5，0.54.0 到 0.56.x 提供 1.4）。主版本 1 之内，方法和字段只增不改；方法的 `since` 是加入它的那个小版本。不认识的字段忽略，不认识的枚举值当作「其他」，依赖比 1.0 新的方法之前先用 `codeg.has(method)` 确认——在 iframe 面板里用 frame 客户端的 `has(method)`。
- **1.2 新增的**：iframe 面板的[窗口方法](/zh/reference/extensions/sdk#window-methods) `ui/openUrl`、`ui/open` 和 `ui/launchPanel`，启动数据（`FrameContext.launch`）和声明式动作 `codeg.launchPanel`，面板主题里 Codeg 的缩放和界面字体文件（`FrameTheme.zoom`、`FrameTheme.font`），以及看板任务方面 [`tasks/create`](/zh/reference/extensions/host-api#tasks-create) 的 `source`、`branchHint` 和 `deliverable`、`Task` 的新字段和 [`task.changed`](/zh/reference/extensions/protocol#events) 的 `source` 与 `createdBy`。需要它们的扩展在清单的 `codeg` 里写明具备它们的 Codeg 版本（`>=0.54.0`），或者先检查：窗口方法用 `has`，字段则看 API 版本——`codeg.api`，或 frame 客户端的 `api`——因为旧版 Codeg 会忽略 `tasks/create` 里它不认识的字段（`deliverable: "report"` 的任务在那里会变成普通任务），它的 `Task` 也没有这些新字段。
- **1.3 新增的**：页面的[顶部按钮](/zh/reference/extensions/manifest#contributes-panels)（`contributes.panels[].actions`），配套的 frame 通知 `frame/action` 和窗口方法 [`ui/setPageAction`](/zh/reference/extensions/sdk#page-actions)；以及声明式面板状态里 [`/codeg/context`](/zh/reference/extensions/sdk#following-the-window) 处窗口当前的文件夹和会话，面板可以据此跟随窗口。同时，聊天模式下的会话在面板上下文里不再有文件夹：面板请求里不带 `folderId`，`/codeg/context` 里的 `folderId` 为 `null`，iframe 面板的 `workspace` 不出现。1.2 和 1.3 在同一个版本里发布，所以清单 `codeg` 里写 `>=0.54.0` 就两者都包括了。
- **1.4 新增的**：[钩子处理期间的调用规则](/zh/reference/extensions/protocol#calls-during-hooks)按调用判断——在 `initialize` 应答里声明 `hookScopedCalls` 的进程，会给钩子处理函数发起的调用标上该钩子的请求（`hookRun`），只有这些调用受检查；以及 [`git/status`](/zh/reference/extensions/host-api#git-status) 的 `truncated`，工作区的条目超过结果列出的 10,000 条时为 `true`。没有新方法；它和 1.2、1.3 在同一个版本里发布。
- **1.5 新增的**（Codeg 0.57.0）：状态栏项的 [`popover`](/zh/reference/extensions/manifest#contributes-statusbar)（`contributes.statusBar[].popover`），点击时在该项上方以弹出面板打开扩展的某个面板；以及 [`ui/statusBar`](/zh/reference/extensions/host-api#ui-statusbar) 的 `compactText`，状态栏变窄时显示的简短文字。没有新方法。旧版 Codeg 会拒绝带 `popover` 的清单，所以声明了它的扩展要在清单的 `codeg` 里写 `>=0.57.0`；`compactText` 在旧版里会被忽略。
- **1.6 新增的**（Codeg 0.59.0）：清单的 [`keepPagesAlive`](/zh/reference/extensions/manifest#keep-pages-alive)，让扩展的页面在用户去往其他页面时保持挂载。没有新方法。旧版 Codeg 会拒绝带它的清单，所以要在清单的 `codeg` 里写 `>=0.59.0`。
- **1.7 新增的**（Codeg 0.61.0）：主题的 [`decor`](/zh/reference/extensions/theme-decor)（`contributes.themes[].decor`）和它的图形，让主题在颜色之外装扮整个界面；iframe 面板收到的主题里也有同样的样式（[`FrameTheme.decor`](/zh/reference/extensions/sdk#theme)），面板自己画的元素用 `data-decor-part` 标出；以及事件 [`turn.completed`](/zh/reference/extensions/protocol#events) 的 `failure`。没有新方法。旧版 Codeg 会拒绝带 `decor` 的清单，所以要在清单的 `codeg` 里写 `>=0.61.0`；它也不会发送 `FrameTheme.decor` 和 `failure`。
- **SDK** 的主版本号跟随 API 的主版本号。SDK **1.7.0** 新增 API 1.7 类型（`ThemeDecor`、`failure`）和主题图形的 schema，并在使用 UI 套件的面板里套用主题的样式；这样的面板用它重新构建即可，代码不用改。SDK **1.6.0** 新增 API 1.6 类型（`keepPagesAlive`）。SDK **1.5.0** 新增 API 1.5 类型（`popover`、`compactText`）。SDK **1.4.2** 为文件查看器和时间线条目 iframe 通过 `call()` 发出的调用提供类型。SDK **1.4.0** 新增 API 1.4 类型，并为钩子处理函数的调用加上标记。SDK 1.3.0 新增 `onAction`，1.2.0 引入 [UI 套件](/zh/reference/extensions/sdk#codeg-extension-ui)。
