---
title: MCP 服务器
description: 用 Model Context Protocol 服务器为你的智能体提供额外的工具和数据源——在一个列表里看到每个智能体的服务器，手动添加、粘贴配置添加或从 SRN Harness 目录添加，并按智能体逐个开启，每次编辑在写入前都会先预览。
---

# MCP 服务器

**Model Context Protocol（MCP）** 是一项开放标准，用于向编码智能体交付额外的工具和数据——一个 GitHub 服务器、一个 Postgres 连接、一个无头浏览器、你公司的内部 API。Codeg 驱动的任何智能体都可以使用 MCP 服务器；问题在于，每一个智能体都用它*各自*的配置文件、各自的格式保存自己的 MCP 设置。Codeg 是统一管理它们的唯一入口：它读取每个智能体的文件，给你展示一个列表，再按每个智能体的格式把改动写进它的文件。

Codeg 并不运行这些工具——MCP 是*智能体*的功能，服务器与智能体通信，而非与 Codeg 通信。Codeg 提供给你的是其上的管理层：每个智能体的服务器并排呈现，每个服务器都有按智能体的开关，有几种方式添加更多服务器——手动添加、粘贴配置，或从 [SRN Harness](/zh/guide/harness#discover) 目录添加——而对于编辑，在写入任何东西之前，先让你确切看到将要写入的内容。

## MCP 服务器在何处管理 {#where-mcp-servers-are-managed}

从工作区侧边栏打开[驾驭工程](/zh/guide/harness) → **MCP**。自 **0.46.0** 起，MCP 就在这里；它以前是**设置 → MCP**，带有*本地*和*市场*两个标签页，如今两者都已移除。

工具栏上有：

- **视图**——默认是**服务**，每个服务器名称一行，汇总所有智能体；或者**智能体**，每个智能体一行，附带它的文件。
- **按名称搜索**，以及**显示**——**全部服务**、**有问题的**，以及在适用时出现的**来自 SRN Harness** 和**可更新**。
- **添加**——**手动添加**、**粘贴配置**，以及**从 SRN Harness 发现**，后者会在「发现」中打开它的 MCP 服务器（在[目录开启](/zh/guide/harness#turn-the-catalog-off)时提供）。

窗口较宽时，列表和所选服务器的详情并排显示。自 **0.54.0** 起，详情会铺满列表右侧的可用空间。窗口较窄时，详情单独显示，点**返回列表**可回到列表。在 Codeg 之外编辑过某个文件后，要重新读取这些文件，请使用页面右上角的**刷新**（*重新读取配置*）——这个分区在你每次打开它以及 Codeg 自己保存时都会读取这些文件，但不会监视它们。

## 在 Codeg 眼中服务器是什么样的 {#what-a-server-looks-like-to-codeg}

一个服务器就是一个**名称**，加上每个拥有它的智能体文件里的一个条目。条目有两种形态：

- **stdio**——智能体启动并通过 stdin/stdout 与之通信的本地命令：
  ```json
  {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@modelcontextprotocol/server-github"],
    "env": { "GITHUB_TOKEN": "ghp_…" }
  }
  ```
- **remote**——智能体连接到的 **HTTP**（可流式传输的 HTTP）或 **SSE** 端点：
  ```json
  {
    "type": "http",
    "url": "https://mcp.example.com/mcp",
    "headers": { "Authorization": "Bearer …" }
  }
  ```

**不做合并。** 当两个智能体以同一个名称持有定义不同的服务器时——命令、参数、环境变量、地址、请求头；智能体自己的额外字段不算——这个服务器会显示 *2 份定义*，它的详情会把它们分开，作为**定义 A** 和**定义 B**，各自列出自己的智能体，编辑时也只作用于那些智能体。**智能体**视图会把这样的条目标为*别处定义不同*。

**智能体自己的字段仍归它自己。** 智能体在条目上保存、而 Codeg 编辑器不显示的字段——Cursor 的 `envFile`、`auth`、`tls` 或 `skills`（自 **0.51.0** 起不再被丢弃），以及自 **0.56.0** 起的 `envSecretKeys`、`headerSecretKeys` 和 `connectFrom`，Kiro 的 `autoApprove` 或 `disabledTools`——会在详情里列在*它自己的字段，保持原样*下面，每次保存都会保留，也绝不会被复制到其他智能体的文件里。例外是把条目在 stdio 和远程传输方式之间切换时：只有另一种服务器才用的字段，在智能体会拒绝它们的地方会被移除，预览会说明是哪些。

## 从 SRN Harness 安装 {#install-from-a-registry}

带有官方 MCP 注册表和 Smithery 两个目录的*市场*标签页，自 **0.46.0** 起已经移除。目录里的服务器如今来自 **SRN Harness**：**添加 → 从 SRN Harness 发现**，或者[发现](/zh/guide/harness#discover) → **MCP**，然后在服务器页面上点**安装**。对话框会就那个确切的版本询问 SRN Harness，并依次显示：

1. **SRN Harness 目前的说法**——状态、风险、审核、检查发现、包以及这些包是否在安装时运行脚本，还有**它要求的权限**。→ [从「发现」安装](/zh/guide/harness#install-from-discover)
2. **运行方式**——**由 Codeg 启动的包**或**托管的服务**，附带它的传输方式，下面是**将运行的内容**或**将访问的地址**：也就是将被写入的确切定义。Codeg 只写入 **npm** 包（以 `npx -y <package>@<version>` 的形式启动）或 **PyPI** 包（`uvx <package>==<version>`），版本就是 SRN Harness 钉死的那个——启动它的是智能体，而不是 Codeg；托管的服务器则只接受 **HTTPS** 地址，且其主机不能是这台机器、私有或保留网络，也不能是仅限本地的名称，这一点只根据地址本身判断（不会去解析它）。其他任何情况都会被标为**无法使用**，并说明原因。默认选中这一项其他安装所用的选项，否则就是第一个可用的选项，按 stdio、HTTP、SSE 的顺序。
3. **设置**——这个选项需要的东西：必填和可选的值、密钥，每一项都写明它放在哪里（环境变量、请求头、地址、参数）。*密钥会以明文写入每个勾选的智能体的配置文件，不会发送给 SRN Harness。*
4. **名称**——条目的名称；如果已被占用，则是 `<name>-<publisher>`（再往后是 `-2`、`-3`……）。
5. **安装到**——能使用这个服务器的已安装智能体会被勾选；已经从 SRN Harness 装了它更新版本的智能体则不会。
6. **替换**——当某个勾选的智能体已经有同名服务器时，你要逐个勾选来替换它。只有这一项自己之前的安装会默认勾选；你手动添加的服务器永远不会。

按下**安装**，Codeg 会再向 SRN Harness 确认一次，并检查自对话框读取以来没有文件被改动，然后才写入。装好的服务器列在**来自 SRN Harness** 下面，并附上版本。

**之后**，服务器详情里会有一张**来自 SRN Harness** 卡片，带有它的状态——**与安装时一致**、**本地改过**、**已是最新**、**可更新**，或者某个目录标记，比如**版本已撤回**——以及**更新**、**管理智能体**（把它添加到更多智能体）和**在 SRN Harness 中查看**。更新时，会在能判断的地方根据智能体现在持有的内容把你的设置重新填回去——Codeg 不保存它们的副本——并替换你在这里改过的条目；对话框会在这种情况下说明。原本标题栏会显示 **移除…** 的地方，来自 SRN Harness 的服务器显示的是**卸载…**：勾选要把它移出的智能体；在这里改过的条目会保留，除非你勾选**仍然移除，连同在这里做的改动**。

## 手动添加一个 {#add-one-by-hand}

对于任何不在任何目录中的服务器——内部工具、你正在开发的东西、一次性的用途——使用**添加 → 手动添加**：

1. **名称**——字母、数字、`-` 和 `_`，最多 64 个字符（Claude Code 等智能体会用它来构造工具名）。`codeg-mcp` 这个名称保留给 Codeg 自己的伴随服务器。
2. **编辑方式**选**表单**或 **JSON**——两者保持同步。JSON 接受 `type`、`command`、`args`、`env`、`url` 和 `headers`，也就是[上文](#what-a-server-looks-like-to-codeg)的那些形态。
3. **传输方式**——**stdio**（默认）、**HTTP** 或 **SSE**。stdio 服务器有**命令**、**参数**和**环境变量**；远程服务器有**地址**和**请求头**。`env` 属于 stdio，请求头属于远程，所以在 JSON 里出现另一种传输方式的字段会报错。不是 HTTPS 的地址会得到一条警告，除非它是主机上的回环地址。
4. **应用到**——勾选智能体。能使用这种传输方式的已安装智能体默认勾选；用不了的智能体会变灰，并说明原因。
5. **检查改动**，然后**保存**。

**从已知的服务开始**会在你输入任何东西之前替你把表单填好。自 **0.31.0** 起，这里包含 Google 官方的 **Chrome DevTools** 服务器 `chrome-devtools-mcp@latest`，通过 `npx` 运行——是真正的那个包，而目录里存在同名的仿冒条目。`npx` 会在第一次运行时把它下载下来。

::: info 它不是内置浏览器
DevTools 服务器驱动的是**另一个** Chrome，Codeg 管不到。你会拿到[内置浏览器工具](/zh/guide/browser#let-an-agent-work-on-the-page)没有的网络与性能数据——也拿不到它们的那套防护：没有按标签页共享、标签页上没有活动条、也没有逐段代码的确认。两样工具，两件事。
:::

### 粘贴配置 {#paste-a-configuration}

**添加 → 粘贴配置**接受 README 或其他智能体文件里给出的内容：一个 `mcpServers` 块（或 VS Code 的 `servers`、OpenCode 的 `mcp`）、单个服务器的条目，或者 Codex 的 `[mcp_servers.<name>]` 表。它的读法很宽松——任何智能体对传输方式、URL 或环境变量的写法都能认，也接受带注释的 JSON。**识别**会列出找到的服务器，每个都已命名——粘贴时没带名称的单个条目会留给你来命名——并且除非 Codeg 无法把它识别为服务器，否则都已勾选；你可以取消勾选或改名，在**添加到**下面选择智能体，然后以同样的方式检查并保存。识别文本本身不会写入任何东西。

## 查看已有的内容 {#scan-what-s-already-there}

这个分区不只显示你*在* Codeg 中添加的内容：它会列出每个智能体自己文件里的每一个服务器，所以你通过手动编辑 `~/.claude.json` 设置的服务器，或者另一个工具安装的服务器，也都在这里，随时可以编辑、改名、移除，或为*更多*智能体开启。

**智能体**视图一次显示一个智能体：它的**配置文件**（带有**复制路径**）、是否可读、它的格式、它的服务器如何到达会话，以及它的服务器，每个都带一个开关。它还会显示 Codeg 自己的伴随服务器 `codeg-mcp`（内置），它不在任何文件里——**打开设置**会跳到[设置 → 协作](/zh/reference/settings/collaboration)，在那里开关它。

**Codeg 读不了的文件只会让它自己的智能体出局。** 那个智能体会显示*文件读不了*，其他每个智能体都照常列出、照常可编辑。Codeg 无法理解的条目会连同问题一起列出。内部有重复键的条目会以只读方式显示，而重复了存放服务器的那个键（比如 `mcpServers`）的文件则整个都是只读的，直到你手动修好。放在智能体旧版本存放位置的服务器——OpenCode 1.x 的 `mcp.<id>`，或旧版 Codeg 在 Codex `config.toml` 里写的 `[mcp.servers.<id>]`——会显示*旧位置*，编辑它就会把它移到当前位置。

## 选择哪些智能体获得某个服务器 {#choose-which-agents-get-a-server}

服务器详情里有一个**智能体**列表：每个智能体一行，带一个**开关**和它的状态——**已启用**、**已停用**、**未配置**，或者它为什么做不到（*不支持 SSE 服务*、*只读*）。没有安装、也没有东西可显示的智能体会收在**显示全部智能体**后面。开关一拨就保存，不经过预览：

- **开启**一个还没有这个服务器的智能体，会把定义复制进它的文件。如果拥有它的那些智能体之间定义不一致，Codeg 会问你这个智能体该得到哪一份定义。
- **停用**会设置智能体自己的关闭标志，并保留条目。**Claude Code**、**Gemini**、**Cursor** 和 **Google Antigravity** 在它们的用户配置里没有这样的标志，所以对它们来说，停用会在确认后**移除条目**——其他智能体保留各自的条目。

每个智能体的文件，默认情况下如下——除了 Cursor 和 OpenClaw 的固定路径以及 Codeg 自己的记录，位置都跟随该智能体的启动环境，所以在[智能体界面](/zh/guide/agents#configure-an-agent)里该智能体的**环境变量**中设置 `CODEX_HOME`、`CLAUDE_CONFIG_DIR`、`KIRO_HOME` 或 `TRAE_HOME`，会改变 Codeg 读写的那个文件：

| 智能体 | 文件 |
| ----- | ---- |
| **Claude Code** | `~/.claude.json`（如果设置了 `CLAUDE_CONFIG_DIR`，则为其下的 `.claude.json`；配置目录里如果存在旧的 `.config.json`，则以它为准） |
| **Codex** | `~/.codex/config.toml` |
| **Gemini** | `~/.gemini/settings.json` |
| **OpenCode** | `~/.config/opencode/opencode.json` 或 `opencode.jsonc` |
| **Cline** | `~/.cline/data/settings/cline_mcp_settings.json` |
| **Hermes** | 它主目录（`HERMES_HOME`）下的 `config.yaml` |
| **CodeBuddy** | `~/.codebuddy/.mcp.json`、`~/.codebuddy/mcp.json`、`~/.codebuddy.json` 中第一个存在的 |
| **Kimi Code** | `~/.kimi-code/mcp.json` |
| **Grok** | `~/.grok/config.toml` |
| **Cursor** | `~/.cursor/mcp.json`，或 `CURSOR_CONFIG_DIR` 指向的位置 |
| **Qoder** | `~/.qoder/settings.json` |
| **Google Antigravity** | `<GEMINI_HOME>/config/mcp_config.json` |
| **Kiro CLI** | `~/.kiro/settings/mcp.json` |
| **TRAE CLI** | `~/.trae/traecli.toml` |
| **Command Code** | `~/.commandcode/mcp.json` |
| **GitHub Copilot** | `~/.copilot/mcp-config.json` |
| **DeepSeek Harness** | `~/.dsh/mcp.json`（`DSH_HOME`）——Codeg 自己的记录，因为该智能体不读取任何属于自己的文件 |
| **ZCode**、**MiniMax Code** | Codeg [数据目录](/zh/getting-started/configuration#where-codeg-stores-its-data)中的 `mcp/zcode.json` 和 `mcp/minimax_code.json`——Codeg 自己的记录；MiniMax Code 的原生配置不会被改动 |
| **OpenClaw** | `~/.openclaw/openclaw.json`——仅列出 |
| **Pi** | Pi 智能体目录（`~/.pi/agent`）中的 `mcp.json`——仅列出 |

Codeg 会写入的智能体共有**十九个**。**OpenClaw** 和 **Pi** 被列出来，是为了让你看到它们的服务器，但 Codeg 不会修改它们的文件（*Codeg 只列出这个智能体的服务。*）；那个文件由 Pi 自己读取，请直接在其中修改；Codeg 不会向这两个智能体发送你的任何服务器。对于 **Claude Code** 和 **CodeBuddy**，Codeg 还会在它们的 `settings.json` 里添加或移除这个服务器的 `<name>@local` 开关，两个 CLI 都需要它才能加载用户级服务器；预览会把它列为*插件开关*。→ [智能体之间有何不同](/zh/guide/supported-agents#how-agents-differ)

**服务器如何到达会话。** **智能体**视图会在每个智能体的**会话**下说明这一点。对于 **Claude Code**、**Codex**、**Gemini**、**CodeBuddy**、**DeepSeek Harness**、**ZCode** 和 **MiniMax Code**，Codeg 会在会话开始时发送已启用的服务器；其他每个智能体都在启动时自己读取文件。Codeg 不会发送被智能体自己的标志关闭的服务器，不会发送名为 `codeg-mcp` 的服务器，也不会发送智能体无法运行其传输方式的服务器。

**并非每个智能体都能承载每一种传输方式。** ZCode 只接受 **stdio** 服务器，而 OpenCode 2、Codex、DeepSeek Harness、Kiro CLI、TRAE CLI 和 Command Code 都不接受 **SSE** 服务器。无法承载某个服务器传输方式的智能体不能被勾选，并保留它已有的内容。保存至少需要有一个能承载它的智能体。

**Kimi Code** 已经退役了 `kaos` 执行器。Codeg 会按条目的原样保留字段，所以残留的 `kaos` 会一直留着，直到你把它删掉；自 Kimi Code 2.5.0 起只有那一个服务器会加载失败，所以如果升级之后某个服务器不再工作，请到那里找找。Kimi 自己的字段，比如 `environment_id` 和 `deferred`，在 stdio 条目上会被保留。

**Hermes 需要 1.0.8**，也就是 Codeg 在 **0.57.0** 换用的版本。你在这里分配给 Hermes 的服务器写在它的 `config.yaml` 里；在更早的版本上，只要会话同时接收 Codeg 下发的服务器——每个挂接了 codeg-mcp 的会话都是如此——对它们的每次调用都会失败。→ [Hermes](/zh/guide/agent-setup#hermes)

::: info 自定义智能体不会列在这里
这个分区的工作方式是往每个智能体**自己的**配置文件里写内容，而对于你自己注册的[自定义智能体](/zh/guide/custom-agents)，Codeg 刻意对它的配置文件一无所知——因此它们不会作为目标出现在这里。它们仍然能得到的是 Codeg 自己的伴随服务器，条件与任何内置智能体相同：在一次连接启动时，只要该智能体的 **MCP 支持**开关开着，且它至少有一组工具在这次连接中启用——[协作设置](/zh/reference/settings/collaboration)中的某项功能，或者浏览器、电脑操作或任务运行工具——它就会被挂上；而其中的[委派](/zh/guide/multi-agent)工具，要在委派本身启用、且 [**由 Agent 自行处理文件与命令**](/zh/guide/agents#let-the-agent-handle-its-own-files-and-commands)关闭时才会携带。→ [委派与 MCP](/zh/guide/custom-agents#delegation-and-mcp)若要给自定义智能体配置属于它自己的 MCP 服务器，请按该智能体原生的方式去配置。
:::

### 改名、移除或卸载 {#rename-remove-or-uninstall}

- **改名**会在所有拥有这个服务器的智能体里一起给它改名，让它仍然是同一个服务器；Codeg 改不了的智能体会保留旧名称，对话框会说明是哪些。
- **移除…** 会把条目从你勾选的每个智能体中删除——一开始全部勾选；取消勾选某个智能体，就会把它保留在那里。
- 来自 SRN Harness 的服务器显示的是**卸载…**。→ [见上文](#install-from-a-registry)

**改名**和**移除…** 经过和编辑相同的预览；**卸载…** 在它自己的对话框里确认。

## 保存如何保证安全 {#how-a-save-stays-safe}

添加、粘贴、编辑、改名和移除服务器，最后都会来到**将要写入的内容**——列出文件，以及每个智能体的这个服务器是被添加、更新、移除、改名还是切换。*确认之前不会保存任何东西。* 拨动开关会立即保存，而从 SRN Harness 安装或卸载则在它自己的对话框里确认。每一次保存，无论从哪里开始：

- **要么全部写入，要么一样不写。** Codeg 会重新读取它即将改动的每个文件；只要有一个在你查看之后被改过，就什么都不写，**重新检查**会显示新的方案。只要有任何一部分做不到，就全部都不做——每个智能体都会说明原因。
- **文件的其余部分保持不动。** 在 JSON、JSONC 和 TOML 文件里，Codeg 没有改动的一切——注释、键的顺序、空白——都逐字节保持原样。**Hermes** 的 `config.yaml` 是例外：YAML 会被整体重写，键和值保留，但注释会丢失，Codeg 会在保存有注释的文件之前发出警告。
- **每次写入之前先复制一份。** 每个已存在的文件都会先复制到 `~/.codeg/mcp/backups/<agent>/`，每个文件保留最新的五份；如果复制不成功，就不会写入那个文件。如果写入中途失败，Codeg 会尽可能恢复已经写入的文件——中间被别的东西改动过的文件会保持不动——结果里会按智能体说明恢复了什么、它的副本在哪里。
- **一次只保存一次。** `~/.codeg/locks/` 里的一把锁由桌面应用、你以同一用户运行的任何 `codeg-server`，以及会重写这些文件的智能体设置共用。发现另一次保存正在进行的保存，会等它最多五秒，然后不写入任何东西，并请你重试。
- **会跟随链接。** 如果配置是一个符号链接，会通过链接写入，文件也会保留它的权限。

这些备份、这把锁，以及来自 SRN Harness 的内容的记录（`~/.codeg/harness/mcp.json`）都位于你主目录下的 `.codeg` 里，而不是 `CODEG_HOME`，也不属于 Codeg 自己的备份。

::: tip 更改在下一个会话生效
因为服务器存在于智能体的配置中，智能体会在它**启动会话**时读取它。添加或更改服务器后，它会对新的对话生效；对于一个已经打开的对话，**重连以应用**会在不丢失你历史的情况下加载新配置。→ [配置智能体](/zh/guide/agents#configure-an-agent)
:::

## 须知 {#good-to-know}

- **密钥位于智能体的配置文件中。** 你在服务器的环境变量、请求头或某项安装设置里输入的 API 密钥，会被写入每个被分配智能体在磁盘上各自的配置里——并未加密存储——而且从下一次复制那个文件的保存起，也会写入 `~/.codeg/mcp/backups` 里写入前的那些副本。详情会遮蔽看起来像密钥的值，可以用**显示**查看其中一个，而 SRN Harness 永远不会收到它们。请把对你机器的访问权当作边界，正如对待[智能体凭据](/zh/guide/authentication#where-credentials-are-stored)一样。
- **stdio 服务器需要其命令可用。** `npx`、`uvx`、某个二进制文件——凡是条目所启动的东西，都必须位于智能体运行时所用的 PATH 上，否则服务器不会启动。
- **在服务器上运作方式相同。** 在浏览器或远程工作区窗口里，这个分区编辑的是 Codeg 运行所在那台机器上的文件。→ [它在哪台机器上工作](/zh/guide/harness#which-machine-it-works-on)
- **只有用户级配置。** Codeg 读写的是每个智能体的用户级文件；仓库里项目级的 MCP 文件不会被列出。
- **Claude Code 会在对话里回应 `/mcp`。** `/mcp` 出现在 Claude Code 的 `/` 菜单里，回复列出你的 MCP 服务器、各自的状态和工具数量，以及失败的服务器出了什么问题。`/mcp reconnect`、`/mcp enable` 和 `/mcp disable` 后面跟一个服务器名或 `all`，就能对它们进行操作；单独输入 `/mcp reconnect` 会尝试重连所有没有连上的服务器。重新打开对话时，命令和它的回答都不会再显示。从 Codeg 里重连，无法发起服务器的 OAuth 登录。服务器提供的提示词也在同一个菜单里，形式是 `/mcp:服务器:提示词`。
- **Codex 也会。** `/mcp` 列出每个服务器的状态和工具数量，`/mcp reconnect` 会重新读取配置，并重新启动没有连上的服务器。需要你登录的服务器，回答里会给出链接。→ [Codex 的命令](/zh/guide/agent-setup#codex-commands)

## 后续步骤 {#next-steps}

- [**驾驭工程**](/zh/guide/harness)——这个分区所在的页面，带有 SRN Harness 目录和插件。
- [**技能**](/zh/guide/skills)——扩展智能体的另一种方式：可复用的指令包，按智能体启用，用一个 `/command` 调用。
- [**支持的智能体**](/zh/guide/supported-agents#how-agents-differ)——哪些智能体接受 MCP 服务器，以及它们在其他方面有何不同。
- [**使用智能体**](/zh/guide/agents#configure-an-agent)——重新连接一个正在运行的会话以应用配置更改。
