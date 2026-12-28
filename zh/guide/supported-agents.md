---
title: 支持的智能体
description: Codeg 驱动的二十一个编程智能体——每一个是什么、它如何来到你的机器上、在那里需要什么，Codeg 运行的是哪一份 Claude Code、Codex、Pi 和 OpenCode，以及每个智能体把会话保存在磁盘的什么位置——以及如何注册一个不在名单上的智能体。
---

# 支持的智能体

Codeg 驱动**二十一个编程智能体**，一旦其中一个开始运行，它们的使用感受都是一样的——同一个 composer、同样的 diff、同样的 git 和终端——因为 Codeg 把它们都放进同一个工作区。**Claude Code**、**Codex**、**Pi**、**OpenCode** 和 **ZCode** 直接运行厂商自己的程序，其余十六个通过 **Agent Client Protocol（ACP）** 与 Codeg 通信。不同之处在底层：智能体由谁构建、它在你的机器上需要什么运行时，以及它把自己的历史保存在哪里。本页就是这张地图。

启用一个智能体、它的预检健康检查，以及开启一个会话，都在[使用智能体](/zh/guide/agents)中介绍；登录和选择模型在[认证与模型](/zh/guide/authentication)中；而每个智能体自己的设置和脾性，见[各智能体配置](/zh/guide/agent-setup)。这里我们只专注于名单本身——以及在页面末尾，[如何为它添加新成员](#beyond-the-built-in-roster)。

## 名单 {#the-roster}

其中十七个可以由 Codeg 为你安装。对 **Claude Code**、**Codex**、**Pi** 和 **OpenCode**，Codeg 会使用你已有的那一份，或者安装一份自己的。**Kiro CLI**、**ZCode**、**TRAE CLI** 和 **MiniMax Code** 只使用你从厂商那里装好的版本。请在运行 Codeg 的机器上准备相应运行环境：

| 智能体 | 是什么 | 运行环境 |
| ----- | ---------- | ------- |
| **Claude Code** | Anthropic 的 Claude 编程智能体 | 你自己的 `claude`，或 Codeg 安装的一份 |
| **Codex** | OpenAI 的编程助手 CLI | 你自己的 `codex`，或 Codeg 安装的一份 |
| **Gemini** | Google 官方的 Gemini CLI | Node.js |
| **OpenClaw** | 可自托管的个人 AI 助手 | Node.js **24.16+** |
| **OpenCode** | 一个开源编程智能体 | 你自己的 `opencode`，或 Codeg 安装的一份 |
| **Cline** | 一个自主编程智能体 CLI | Node.js |
| **Hermes** | Nous Research 的自我改进智能体 | Node.js |
| **CodeBuddy** | 腾讯云的 AI 编程助手 | Node.js |
| **Kimi Code** | Moonshot AI 的 CLI 编程助手 | Node.js **24.15.0+** |
| **Pi** | 一个可自我扩展的编程智能体 | 你自己的 `pi`，或 Codeg 安装的一份 |
| **Grok** | xAI 的编程智能体与 CLI | Node.js |
| **Cursor** | Anysphere 的 Cursor 编程智能体 | 捆绑二进制文件 |
| **DeepSeek Harness** | DeepSeek 自家的编程 harness | Node.js **22.19+** |
| **Qoder** | 阿里巴巴的 Qoder 编程智能体 CLI | Node.js **20.9+** |
| **Google Antigravity** | Google 的智能体优先编程工具 | 捆绑二进制文件（Google 的 Antigravity CLI），或你自己的 `agy` |
| **Kiro CLI** | Amazon 的终端版 Kiro 智能体 | 你自己的 `kiro-cli`，来自 Kiro 的安装程序 |
| **ZCode** | Z.ai 的桌面编程智能体 | 你自己的 ZCode 应用 **4.2.1+**（已登录或配置了 Coding Plan 密钥），以及 Node.js **22.16+** |
| **TRAE CLI** | 字节跳动的 TRAE CLI 2.0，面向 TRAE 企业版旗舰版套餐 | 你自己的 `traecli`，来自 TRAE 的安装程序 |
| **Command Code** | Command Code 的终端编程智能体 | Node.js **22+** |
| **MiniMax Code** | MiniMax 原生编程智能体 | 通过 MiniMax 安装程序安装的 `mcode` |
| **GitHub Copilot** | GitHub 的编程智能体，即 Copilot CLI | Node.js **20.6+** |

最后一列背后有四条交付路径：

- **厂商自己的 CLI，你的或 Codeg 的。** **Claude Code**、**Codex**、**Pi** 和 **OpenCode**。如果你已经在终端里用着其中某个，Codeg 就运行那一份；没有的话，它会从厂商那里下载一份，不需要 Node.js。→ [四个智能体运行它们自己的 CLI](#own-cli)
- **Node.js（npm）。** 二十一个中有十一个以 npm 包的形式交付，Codeg 用 `npx` 运行它们，因此它们需要安装 Node.js。Codeg 会为每一个固定一个已知可用的版本，并为你升级它。Codeg 为每个包记录了最低 Node 版本——取自包自己的声明，包没有声明时则用一个经过测试的下限——预检会拿你的版本去比对——有几个要求 **Node 22**，Command Code 就在其中；DeepSeek Harness 自 **0.45.0** 起要求 **22.19.0**，Kimi Code 自 **0.54.0** 起要求 **24.15.0**，OpenClaw 要求 **24.16.0**，Qoder 自 **0.55.0** 起要求 **20.9.0**。最低版本可能像这样落在某个主版本的中间，所以**诊断**也会比对完整的版本号。
- **捆绑二进制文件。** **Cursor**，以及自 **0.50.2** 起的 **Google Antigravity**，是原生二进制文件，Codeg 会为你确切的平台下载它们——无需安装其他任何东西。Cursor 的下载体积更大，因为它自带 Node 运行时和工具，所以它同样不需要你的机器上有 Node.js。对 Antigravity 来说，下载的是 Google 自己发布的 Antigravity CLI，覆盖 macOS、Linux 和 Windows 的 x64 与 ARM64，并用 Codeg 内置的 SHA-256 摘要校验；你用 Google 安装程序装的 `agy` 仍然会被使用，但仅限于 Codeg 自己还没有一份的时候。→ [Google Antigravity](/zh/guide/agent-setup#google-antigravity)
- **自行安装。** **Kiro CLI**、**ZCode**、**TRAE CLI** 和 **MiniMax Code** 由你从厂商那里安装，Codeg 直接运行 `kiro-cli`、ZCode 应用里的程序、`traecli` 或 `mcode`，不再安装或固定另一份。Kiro 与 TRAE 从 `PATH` 或 `~/.local/bin` 查找，**升级**运行各自的更新器。ZCode 会自己更新。MiniMax 还会检查安装程序目录，更新仍由官方安装程序完成。Antigravity 只在 **0.50.0** 和 **0.50.1** 走过这条路，夹在 Codeg 下载 Google 独立 ACP 服务器的时期与自 0.50.2 起直接下载 Antigravity CLI 本身之间。→ [MiniMax Code 配置](/zh/guide/agent-setup#minimax-code)

最新的几个还很年轻：到目前为止，ZCode 只在 Windows 上测试过，TRAE CLI 和 Command Code 只在 macOS 上测试过——不过 Codeg 在其他平台上并不会拒绝它们中的任何一个。每个智能体各自的特别之处——从 macOS 27 上的 Cline 到 Antigravity 的免浏览器登录——见[各智能体配置](/zh/guide/agent-setup)。

::: info 版本固定可以停在最新版之前，也可以再解开
「Codeg 固定一个已知可用的版本」偶尔意味着*不是最新的那一个*。**Kimi Code** 曾被压在 0.36.1 上整整三个版本：从 0.37 到 0.38，它会拒绝任何带着 stdio MCP 服务器的 ACP 会话，而对 Kimi 来说那总是包含 Codeg 自己的伴生服务器 —— 于是[多智能体委派](/zh/guide/multi-agent)**以及**你添加的每一个 MCP 服务器都跟着一起倒下。0.39.0 恢复了对 stdio 的处理，所以这个固定**已经解开**，Kimi Code 重新跟上了当前版本。
:::

上面的顺序是设置 → 智能体中**默认的智能体列表顺序**。它是一种偏好设置，而非排名——拖动智能体即可重新排序，而当没有其他方式为一段对话选定智能体时，第一个已启用的智能体就成为 Codeg 的后备选择。→ [使用智能体](/zh/guide/agents#start-a-session)

<a id="acp-adapters"></a>

## 四个智能体运行它们自己的 CLI {#own-cli}

Codeg 启动 **Claude Code**、**Codex**、**Pi** 和 **OpenCode** 的方式和你的终端一样：运行厂商自己的程序——`claude`、`codex`、`pi` 或 `opencode`——并直接与它通信。中间没有适配器包，也不需要额外安装什么，所以**你已有的那一份会原样使用**，它的登录、设置和历史都在。Codeg 安装的那几份也不需要 Node.js——只有 Alpine 等基于 musl 的 Linux 上的 Pi 例外，它通过 npm 安装，需要 Node.js **22.19.0** 或更高版本。

| 智能体 | 程序 | Codeg 能运行的最低版本 |
| ----- | ------- | ------------------------- |
| **Claude Code** | `claude` | 2.1.280 |
| **Codex** | `codex` | 0.166.0 |
| **Pi** | `pi` | 1.5.1 |
| **OpenCode** | `opencode` | 2.6.6 |

没有上限：比 Codeg 推荐版本更新的那一份同样会被使用。Codeg 只会跳过两种版本：过旧的，以及已知无法与它配合使用的——后者来自一份带签名的清单，Codeg 每六小时刷新一次。

### Codeg 使用哪一份 {#which-copy}

Codeg 按下面的顺序查找，使用第一个能运行、版本够新、且不在已知问题清单里的：

1. **你指定的程序**，用**选择已安装的程序…**指定，见下文。在启动 Codeg 本身的环境里设置 `CODEG_CLAUDE_PATH`、`CODEG_CODEX_PATH`、`CODEG_PI_PATH` 或 `CODEG_OPENCODE_PATH` 变量，效果相同（那里的 `CLAUDE_CODE_EXECUTABLE`、`CODEX_PATH` 和 `PI_ACP_PI_COMMAND` 也会读取）。这样指定的程序是唯一会考虑的一个：如果它不存在或过旧，Codeg 会直接说明，而不会悄悄改用别的。
2. **你的 `PATH`**，然后是**登录 shell** 设置出来的 `PATH`——所以从程序坞启动的桌面应用，也能找到你终端里能找到的东西。
3. **厂商的安装文件夹**——`~/.local/bin`、Claude Code 的版本文件夹、Codex 的独立安装以及 ChatGPT 或 Codex 桌面应用里自带的 Codex、Pi 自己的文件夹、OpenCode 的 `~/.opencode/bin`、Homebrew 和 WinGet。
4. **版本管理器和包管理器**——nvm、fnm、volta、mise、asdf、pnpm、bun、yarn、Nix 以及 npm 的全局文件夹。
5. **Codeg 自己的那一份**，如果你安装过。

想知道正在用的是哪一种，在**设置 → 智能体**中打开该智能体，看它的**版本**标签页：用的是你那一份时，会写着*你自己安装的*和它的位置；没有这一行，用的就是 Codeg 的那一份。同一页里的**诊断**会列出找到的每一份、它的版本，以及它为什么被使用或跳过。

想自己决定的话，用那里的按钮：

- **选择已安装的程序…** 让 Codeg 使用某一个指定的程序。Codeg 会先运行一次，检查版本之后才接受它。
- **使用 Codeg 的版本**从你自己的那一份切换到由 Codeg 安装和管理的一份，还没有时会下载。你自己的那一份仍留在原处，供终端使用。
- **自动检测**在你做过以上任一选择之后出现。它会撤销那个选择，Codeg 重新按上面的顺序查找。

你的选择会一直生效，直到你另选一个。它对该智能体的每个[接入方式](/zh/guide/connections)都有效。

### 更新、更换或移除 {#update-cli}

**Codeg 从不改动你自己安装的那一份。** 有新版本时，面板里会显示*有可用更新：…*，**更新我的版本**则给出按它当初的安装方式更新的命令——`claude update`、Homebrew、WinGet、npm、`codex update`、`pi update`、`opencode upgrade` 等等——带复制按钮和**在终端中运行**。更新结束后，Codeg 会重新检查这个智能体。你的那一份过旧、无法使用时，也会出现同一个按钮，旁边是**使用 Codeg 的版本**。

**Codeg 的那一份**从厂商下载——Claude Code 来自 `downloads.claude.ai`，Codex 来自 `releases.openai.com`（或它的 GitHub 发布页），Pi 和 OpenCode 来自各自的 GitHub 发布页——并用厂商的校验和核对。Claude Code 还要带有 Anthropic 的签名且签名正确，才会安装。它保存在 Codeg 的数据文件夹里，与你终端使用的一切互不相干。

- **安装**会打开一个窗口，说明将下载什么、从哪里下载、装到哪个文件夹、有多大。可以关掉它，安装会继续进行，智能体所在的行会显示进度。失败时会提供**重试**、**复制日志**和**选择已安装的程序…**。
- **更新会自动进行。** Codeg 启动约两分钟后，以及此后每六小时，会检查正在使用的每一份 Codeg 副本有没有更新的版本，等新版本发布满一天后自动安装。正在运行的会话保持它们启动时的版本，新会话使用新版本。
- **升级**会立即安装 Codeg 推荐的版本，不必等待。**自定义安装**可以填入你想要的版本号，只要它不是过旧或已知无法使用的版本。如果退回较旧的版本，自动更新不会再换回你刚离开的那个版本，之后有更新的版本时才会继续更新。
- **如果新版本第一次就启动失败**，Codeg 会退回到之前的版本，并显示*已从 … 回退到 …*。*暂缓更新到 …* 表示有一个 Codeg 不采用的更新版本：它已知无法使用、Codeg 还不支持它，或者在这里已经失败过。
- **卸载**只移除 Codeg 的那些副本。没有会话使用的旧版本会在一周后清理。

::: tip 从较早的 Codeg 版本升级而来？
Codeg 以前通过单独的 npm 包运行 Claude Code、Codex 和 Pi，OpenCode 则是捆绑二进制文件；那时下载的 OpenCode 如果是 2.6.6 或更高版本，会直接接着用。你的设置、对话和程序路径都会沿用。→ [升级时会发生什么](/zh/getting-started/upgrading#native-agents)
:::

## 安装最新发布版本，而不是推荐版本 {#unreviewed-latest}

上面 Kimi 的故事有两面：一个经过审核的固定版本，既是把坏版本挡在外面的东西，也是横在你和今早刚上线的新模型之间的东西。从 **0.32.4** 起，这笔账变成了一个按钮，而不再是一项设置。当某个智能体的最新发布**领先于 Codeg 推荐的版本**时，它在**设置 → 智能体**里的**版本**标签页会显示一个琥珀色的**升级到未经审查的最新版本 …**。它在安装任何东西之前都会先问你，对话框会讲明你要承担什么：这个版本未经 Codeg 审查，可能让这个智能体在 Codeg 里不可用——偶尔还有已知是坏的版本——而要回退，就得用**自定义安装**重装推荐版本，对话框会写出这个版本号。确认之后，Codeg 安装的恰好就是那个版本；如果安装失败，也不会回退到推荐版本。

- **「最新」从哪里来。** 对 Codeg 自己那份 Claude Code、Codex、Pi 或 OpenCode，是厂商自己的发布源。对 npx 类智能体，是这个包在 npm 上的 `latest` 标签。对下载的二进制文件——Cursor，或者从注册表添加的自定义智能体——是 ACP 注册表里当前适用于你平台的那份归档，前提是它仍然符合 Codeg 认得的下载模式。对 Google Antigravity（自 **0.50.2** 起），是 Google 在 GitHub 上发布的 Antigravity CLI 最新版本——从不取草稿或预发布版本，而且要等它带上适用于你平台的归档之后——所以 Google 一发布新版本，这里就会提供。通过 `uvx` 安装的智能体不会出现这个提议，你手写出来的自定义智能体也不会，Kiro CLI、ZCode、TRAE CLI 和 MiniMax Code 同样不会——它们自己的安装程序和更新程序会让它们保持最新。
- **推荐版本之外没有校验和。** Codeg 为 Antigravity 归档内置的 SHA-256 摘要属于推荐版本，所以未经审查的最新版本或 Antigravity 的**自定义安装**都会在没有这项校验的情况下安装。
- **它什么时候去查。** 每次打开这个智能体的页面时查一次。后台不会轮询；查询进行中、或查询失败之后，都不会提供它。
- **装了之后**，本地版本领先于推荐版本，这一行会显示*已是最新版本*，没有警告，也没有退回去的按钮。**安装**和**升级**始终指的是推荐版本，所以要回到它，就得用**自定义安装**填入那个版本号——正如对话框所说。
- **它取代了一项设置。** 从 **0.30.3** 到 **0.32.4**，每个 npx 类智能体都有一个**适配器版本**下拉框——*固定版本*或*最新版（未经审查）*——在安装时读取。这个下拉框已经去掉了：你设成*最新版*的智能体恢复为安装和升级到推荐版本，而现在要够到最新发布，靠的就是这个按钮。

同一标签页里的版本就是该信的那个号码——它报告的是本地探测到的结果；Codeg 推荐的版本不同时，会写在旁边。对 Claude Code、Codex、Pi 和 OpenCode，它是 Codeg 实际运行的那一份的版本，用的是你自己的那份时还会给出路径。对 npx 类智能体来说那次探测是 `npm list`，而它本身也可能因为别的原因失败；失败时会退回到上一次记录下来的版本，而不是宣称什么都没装。所以一个在升级失败之后仍然存在的读数，值得再确认一遍。

## 有一个智能体通过桥接器运行 {#bridges}

使用 ACP 的智能体大多自带这个协议：Codeg 运行的就是厂商自己的 CLI，所以你手动装过的那一份一般会直接认出来。**Hermes** 差一点就是例外——自从上游不再发布到 PyPI，托管的那个包就成了一层固定版本的薄壳，它的 `hermes` 命令运行的是它装下来的那个真正的上游程序。自 **0.50.0** 起，Antigravity 以 CLI 自己的 ACP 服务器（`agy acp`）运行。只有一个智能体需要社区维护的桥接器。

### DeepSeek Harness {#deepseek-harness}

**DeepSeek Harness** 自 **0.26** 起加入。DeepSeek 自己也发布了一个 ACP 传输层——`@deepseek-ai/dsh-acp`——但它是为自动化场景设计的：不支持流式输出、不呈现工具调用，而且干脆拒绝 MCP 服务器，因此通过它跑起来的会话只会给你一整块写完的文本，工作区的一切都不在。Codeg 转而驱动**社区维护的 `deepseek-acp` 桥接**，并像其他每一个托管安装那样固定在确切版本上。

多出这一跳换来的是一个完整保真的会话：流式回复、工具卡片，还有 MCP。

| 什么 | 在哪里 |
| ---- | -------------- |
| **用什么运行** | 一个[接入方式](/zh/guide/connections)：DeepSeek 的 API 密钥，或提供 Anthropic Messages 的[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)。自 **0.45.0** 起，harness 使用 DeepSeek 兼容 Anthropic 的 Messages API |
| **模型与思考强度** | 在 **composer** 里，而不是设置里——适配器把它们作为普通的会话选项通告出来，因此它们是按对话生效的。选择器里提供*哪些*模型，则在它的**默认值**标签里设定：它的**模型列表**，以及自 **0.47.0** 起额外的**模型提供方** → [DeepSeek Harness 配置](/zh/guide/agent-setup#deepseek-harness-models) |
| **技能** | 上游的技能链，包括 `$DSH_HOME/skills` → [技能](/zh/guide/skills) |
| **MCP 服务器** | 通过协议本身投送 → [MCP 服务器](/zh/guide/mcp) |

如果你已经在终端里用 `deepseek-acp --setup` 设置过，那个密钥会直接沿用，也就是和终端共用的那个接入方式。→ [端点与密钥](/zh/guide/agent-setup#deepseek-harness-endpoint-and-key)

## ZCode 用它自己的应用运行 {#zcode}

**ZCode** 随 Z.ai 的桌面应用提供，Codeg 驱动的就是这个应用。你自己安装它，在里面登录或填入 Coding Plan API 密钥，Codeg 会找到它：需要 **4.2.1** 或更高版本，机器上还要有 Node.js **22.16** 或更高版本。它会自己更新。你在 ZCode 应用或它的终端里的对话可以[导入](/zh/guide/aggregation)。

Codeg 以前通过社区桥接器 `zcode-acp-server` 接入它。现在不再需要桥接器，通过它开始的对话仍然能读，也能继续。启动这个桥接器的[自定义智能体](/zh/guide/custom-agents)照常可用。Codeg 到哪里找这个应用、如何指定另一个，见[各智能体配置](/zh/guide/agent-setup#zcode)。

## 每个智能体把会话保存在何处 {#where-each-agent-keeps-its-sessions}

早在 Codeg 出现之前，每个智能体就以自己的位置和格式存储着自己的对话历史。这正是[对话聚合](/zh/guide/aggregation)在导入你过往工作时所读取的内容：Codeg 会在每个智能体的原生存储中查找你在所导入文件夹里运行过的会话，并列出它找到的内容。

以下就是"每个智能体的原生存储"实际所在的位置：

| 智能体 | 默认位置 | 格式 | 重定位变量 |
| ----- | ---------------- | ------ | ------------- |
| **Claude Code** | `~/.claude/projects/` | JSONL | `CLAUDE_CONFIG_DIR` |
| **Codex** | `~/.codex/sessions/` | JSONL | `CODEX_HOME` |
| **Gemini** | `~/.gemini/` | JSON 文件 | `GEMINI_CLI_HOME` |
| **OpenClaw** | `~/.openclaw/agents/` | JSONL | — |
| **OpenCode** | `~/.local/share/opencode/opencode.db` | SQLite | `XDG_DATA_HOME`, `OPENCODE_DB` |
| **Cline** | `~/.cline/data/` | JSON 文件 | `CLINE_DIR` |
| **Hermes** | `~/.hermes/state.db` | SQLite | `HERMES_HOME` |
| **CodeBuddy** | `~/.codebuddy/projects/` | JSONL | `CODEBUDDY_CONFIG_DIR` |
| **Kimi Code** | `~/.kimi-code/sessions/` | JSONL | `KIMI_CODE_HOME` |
| **Pi** | `~/.pi/agent/sessions/` | JSONL | `PI_CODING_AGENT_SESSION_DIR` |
| **Grok** | `~/.grok/sessions/` | JSONL | `GROK_HOME` |
| **Cursor** | `~/.cursor/chats/` | SQLite（blob 存储） | `CURSOR_CONFIG_DIR` |
| **DeepSeek Harness** | `~/.dsh/sessions/` | 压缩的 JSONL | `DSH_HOME` |
| **Qoder** | `~/.qoder/projects/` | JSONL | `QODER_CONFIG_DIR` |
| **Google Antigravity** | `~/.gemini/antigravity-cli/conversations/`（0.50.0 之前为 `antigravity-acp/conversations/`） | SQLite（每个会话一个文件） | `GEMINI_HOME` |
| **Kiro CLI** | `~/.kiro/sessions/cli/` | JSONL 事件日志，外加每个会话一个 JSON 元数据文件 | `KIRO_HOME` |
| **ZCode** | `~/.zcode/cli/db/db.sqlite` | SQLite | `ZCODE_DATA_BASE_DIR` |
| **GitHub Copilot** | `~/.copilot/session-state/` | JSONL（每个会话一个文件夹） | `COPILOT_HOME` |

**OpenCode 2** 还支持 `OPENCODE_DB`：绝对路径直接指定数据库，相对名称则基于其数据目录解析。`:memory:` 不会留下可导入的磁盘历史。Codeg 读取已保存会话时会使用同一设置。

大多数智能体写入一份 **JSONL 对话记录**——一种纯文本日志，每行一个事件——而 OpenCode、Hermes 和 ZCode 把一切保存在单个 **SQLite** 数据库中，Cursor 和 Antigravity 把每段对话存为各自的 SQLite 文件，Gemini 和 Cline 使用它们自己的 JSON 文件，Kiro 则把一份事件日志和一个每回合结束后都会重写的元数据文件配成一对。Codeg 会原生读取每一种格式；你从不需要转换任何东西。

::: warning `GEMINI_HOME` 和 `GEMINI_CLI_HOME` 不是同一个变量
它们在那张表里隔着几行，含义却不同。**`GEMINI_CLI_HOME`**（Gemini CLI）指的是*父*目录，`.gemini` 会被拼接到它后面；**`GEMINI_HOME`**（Antigravity）指的就是 `.gemini` 目录**本身**，正如 **`KIRO_HOME`** 指的就是 `.kiro` 本身（按原样取值，不展开 `~`）。把想设的那一个按另一个的规则去设，会把存储挪到两个工具都不会去找的地方。
:::

被压缩的是 DeepSeek 那一份：它的会话日志——当前版本是 `session.v4.jsonl.zstd`，更早几代的格式仍然能读——并不是单个 Zstandard 归档，而是**一批一批追加上去的一串帧**，正是这一点让 harness 能一直往里写。Codeg 会按顺序解码这些帧，并保留到最后一个完整帧为止的全部内容——因此一个**还在被写入**的会话照样能列出、能打开，而不是读成一个损坏的文件。

::: tip 移动过存储位置？Codeg 会跟随同一个变量。
用上面某个环境变量把智能体指向一个非默认位置，Codeg 也会遵从它，因此重定位后的历史仍能打开，也仍能导入。自 **0.35.2** 起，无论这个变量是在 Codeg 自己的环境里，还是在设置 → 智能体中该智能体的**环境变量**里，都是如此——后者优先，而且在那里把值留空就是取消这个变量，回到该智能体的默认位置。在此之前，只设在智能体上的变量会让它的对话打开后一片空白。设在那里的 `HOME` 则不会被跟随。OpenClaw 是例外：它的存储无法重定位。
:::

有三个内置智能体没有列在上表中：**TRAE CLI**、**Command Code** 和 **MiniMax Code**。Codeg 会自行记录它们的对话历史，暂不能导入各自终端中的会话。TRAE 的原生记录会另行读取，用于补充 Codeg 会话的用量。→ [Token 用量](/zh/guide/token-usage)

[自定义智能体](/zh/guide/custom-agents)与上述三个内置智能体的记录，由 Codeg 以追加式 JSONL 保存在[数据目录](/zh/getting-started/configuration#where-codeg-stores-its-data)的 `acp-transcripts/<registry-id>/` 下。三个内置 ID 分别为 `codeg-trae-cli`、`codeg-command-code` 和 `codeg-minimax-code`；Codeg 直接运行 ZCode 应用之前的 ZCode 对话在 `codeg-zcode-acp` 下。这些记录跟随 `CODEG_DATA_DIR` 移动，设置了 `CODEG_HOME` 时则优先使用它。

## 智能体之间有何不同 {#how-agents-differ}

界面是完全一样的，但有几处会因智能体而异——值得了解，以免有什么让你措手不及：

- **模型和模式来自智能体，而非 Codeg。** composer 的[智能体设置按钮](/zh/guide/conversations#start-a-session-—-the-composer)里的模型、模式（计划优先、接受编辑等）以及其他选项，列出的都是所连接智能体报告的内容。两个智能体会提供不同的模型和不同的模式——那是智能体在说话，而不是 Codeg 的某项设置。→ [认证与模型](/zh/guide/authentication)
- **能用什么运行也不同。** 有些智能体用它们自己的订阅登录，另一些接受模型供应商的 API 密钥，还有很多两样都行。**添加接入方式**里只列出适用于那个智能体的。→ [各智能体支持什么](/zh/guide/connections#what-each-agent-takes)
- **OpenClaw 不通过 ACP 接收 MCP。** 它拒绝通过 ACP 交给会话的 Model Context Protocol 服务器，因此你添加的 MCP 服务器不会到达 OpenClaw 会话——Codeg 不会向它转发任何一个。Pi 会自己读取它的 `mcp.json` 里的服务器，Codeg 把那个文件留给你管理。所以[驾驭工程](/zh/guide/harness) → **MCP** 以只读方式列出 OpenClaw 和 Pi 的服务器，两边的文件都不改动，于是二十一个智能体中有十九个可以分配服务器。它们会正常接收你的 MCP 服务器，只是传输方式上有两条限制：ZCode 只接受 **stdio** 服务器，而 OpenCode 2、Codex、DeepSeek Harness、Kiro CLI、TRAE CLI 和 Command Code 不接受 **SSE** 服务器。对于 Hermes，Codeg 会把服务器写进它的 `config.yaml`；它们需要 Hermes **1.0.8**（Codeg 自 **0.57.0** 起固定使用的版本），因为在更早的版本上，只要会话里同时挂着 Codeg 自己的伴生程序，对这些服务器的每次调用都会失败。→ [MCP 服务器](/zh/guide/mcp)
- **有两个智能体永远拿不到 Codeg 自己的工具。** 委派、实时反馈、提问卡片、浏览器和电脑操作工具，都是通过 Codeg 的伴随 MCP 服务器递给智能体的。**OpenClaw** 拒绝它，而 **Cline** 从不连接以这种方式递给它的 MCP 服务器——所以自 **0.36.0** 起，Codeg 不再把它提供给 Cline，而 Cline 自己设置里的服务器照常工作。**Pi** 则通过 Codeg 启动它时加载的一个小扩展拿到这些工具。→ [多智能体协作](/zh/guide/multi-agent#how-delegation-works)
- **换接入方式时，各智能体的做法不一样。** 有些换了账号或密钥还能接着同一个会话，有些会开一个新会话，只知道最近的几条消息。→ [换的时候带过去什么](/zh/guide/connections#what-goes-along)

## 内置名单之外 {#beyond-the-built-in-roster}

上面的名单是 Codeg **手工适配**的那一批——其中每个智能体都有自己的设置、针对其会话文件的解析器（只要 Codeg 能读取那些文件），以及应对其种种怪癖所需的各种小改动。正是这些工作才换来表中的一席之地。

不过，这并不是 Codeg 能驱动的边界。ACP 是一项开放标准，所以从 **0.22** 起，你可以注册任何其他会说这门语言的智能体：从该协议的公开注册表中挑一个，或粘贴它的 distribution JSON。Codeg 会安装它、运行同样的预检、替它记录历史，并在其余各处都把它当作内置智能体对待——选择器、状态栏、搜索和委派。→ [自定义智能体](/zh/guide/custom-agents)

## 后续步骤 {#next-steps}

- [**使用智能体**](/zh/guide/agents)——启用其中一个，运行它的预检，然后开启一个会话。
- [**自定义智能体**](/zh/guide/custom-agents)——添加一个不在这份名单上的兼容 ACP 的智能体。
- [**认证与模型**](/zh/guide/authentication)——为你所选的智能体登录并挑选一个模型。
- [**对话聚合**](/zh/guide/aggregation)——从上面列出的存储中导入会话。
