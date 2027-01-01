---
title: 各智能体配置
description: 逐个介绍 Codeg 驱动的每个智能体有哪些独特之处——它如何登录、它的设置里有哪些开关、有哪些值得提前知道的脾性——从 Claude Code、Codex 到 Kiro、ZCode、TRAE CLI、Command Code、MiniMax Code 和 GitHub Copilot。
---

# 各智能体配置

每个智能体在**设置 → 智能体**里都有同一套通用控件——启用开关、预检、环境变量、智能体有全局指令文件时的[系统级提示词](/zh/guide/agents#system-instructions)、[接入方式](/zh/guide/connections)，以及智能体有原始配置时**高级**里的原始配置编辑器——这些在[使用智能体](/zh/guide/agents)里介绍。除此之外，每个智能体还有只属于它的东西：它怎么登录、它的 CLI 认得哪些开关，以及在依赖它之前值得知道的脾性。本页按智能体列表的顺序，一个一个地讲。

名单本身——每个智能体由谁出品、跑在什么之上、把会话存在哪里——见[支持的智能体](/zh/guide/supported-agents)；它们共用的登录方式见[认证与模型](/zh/guide/authentication)。

## Claude Code {#claude-code}

Anthropic 的编程智能体。Codeg 直接运行 `claude` CLI——你自己的那份，或 Codeg 安装的一份 → [Codeg 使用哪一份](/zh/guide/supported-agents#own-cli)——使用同一个 `~/.claude` 文件夹，所以你已有的登录会直接沿用。它可以用 Claude 账号运行，也可以用支持 **Anthropic Messages** 的[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)。→ [添加接入方式](/zh/guide/connections#add-a-connection)

用 API 密钥时，**默认值**标签里的**让 Claude 列出网关的 Claude 模型**会让 Claude Code 向那个地址查询它的模型，并保留 ID 中含有 *claude* 或 *anthropic* 的那些；它默认关闭，原理是设置 `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY`。每一档各用哪个模型，在接入方式的**模型对应表**里设置；智能体用自己的设置运行时，则在**默认值**标签的**自己设置的模型**里设置。

Claude Code 有两项对话之外的能力在 Codeg 里也用得上：它会[建议你的下一条提示词](/zh/guide/conversations#let-claude-code-suggest-the-next-prompt)——代价是大多数回合之后多发一次请求——而[远程控制](/zh/guide/conversations#continue-on-your-phone-—-remote-control)让你把会话带到手机上继续。

**Fast mode、Ultracode 和 Agent。** Claude Code 提供这些选项时，它们会出现在 composer 的智能体设置里。**Fast mode** 让支持它的模型回答得更快；如果 Claude Code 又把它关掉了，会有一条通知说明原因。**Ultracode** 在每项任务上都使用动态工作流，适用于有 *Extra high* 推理强度的模型。**Agent** 让对话以你定义的某个自定义子智能体的身份运行。

**新会话以 Auto 起步。** 自 **0.42.1**（Claude Code 2.1.318）起，你没有设置 `permissions.defaultMode` 的会话会以 Claude Code 的 **Auto** 模式起步，而不再是 **Default**（Claude Code 自己把它叫作 *Manual*）——除非该模型无法运行 Auto，这时它会以 Default 起步。在 Auto 下，工作目录内的写入无需询问直接进行，Claude Code 要审查的命令由它自己的分类器判定，而不是弹出[权限卡片](/zh/guide/conversations#activity-timeline)。Codeg 不会覆盖它：你在 composer 里选过的模式优先生效，其次是你的 `permissions.defaultMode`，最后才是 Auto。自 **0.48.0** 起，在某个对话里选的模式会跟着这个对话走，重新连接后依然保留；新对话则以你上一次在一个全新的 Claude Code 对话里、发出第一条消息之前所选的模式起步。在已经开始的对话里切换模式，不会改变这个默认值。如果 API 网关无法完成分类检查，Auto 会弹出权限卡片，并将拒绝作为主要按钮。Claude Code 的 `disableAutoMode` 设置会把 Auto 从列表中移除。

**显示 Claude 的思考摘要。** **默认值**标签里有一个开关，可以显示 Claude 推理过程的摘要；否则 Claude Code 不显示推理内容。它不额外消耗 token。它默认关闭，原理是设置 `CLAUDE_CODE_THINKING_DISPLAY=summarized`，因此对之后新开或重新打开的会话生效。

**Fable 5.2。** 自 **0.42.2**（Claude Code 2.1.321）起，*Fable* 指的是 Fable 5.2。通过 API 网关时，你保存过的 Fable 5.1 选择会移到 Fable 那一行，而不是退回默认模型。如果你用 claude.ai 登录、而它仍列出 Fable 5.1，所选的就会留在 5.1。→ [认证与模型](/zh/guide/authentication)

**旁白、被拒的请求与 `/clear`。** Claude 在工具调用之间写下的说明会显示为普通的回复文本，实时和重新打开对话时都是如此。服务或网关返回的 HTTP 403 会显示为服务错误，而不会让你重新登录（登录被吊销时仍会要求你登录）。输入 `/clear`、`/reset` 或 `/new` 会被拒绝并说明原因，因为 Claude Code 会转到另一个会话里继续，而当前对话跟不过去：请改为在 Codeg 里新建一个对话。

**`/plugin` 与 `/status`。** 两个命令都能直接在输入框里用。`/status` 显示版本、模型、文件夹、批准模式、账号、token 用量、上下文窗口和限额。`/plugin list` 列出你的插件，`/plugin list --available` 列出可以添加的。`/plugin install <插件>@<市场>` 添加一个，`update`、`enable`、`disable` 和 `uninstall` 加上插件名处理其余的事；`/plugin marketplace` 加 `list`、`add`、`update` 或 `remove` 管理插件的来源。`--scope user`、`project` 或 `local` 决定改动存在哪里。改动在当前对话里立即生效。其他操作请在终端里运行 `claude plugin`。

**长对话会在你离开时压缩。** 一个达到 200,000 token 的对话闲置 54 分钟后，Claude Code 会赶在一小时的提示缓存过期之前为它生成摘要，这样你的下一条消息就不必重新为全部内容付费。没有用一小时缓存时不会这样做。要关掉它，请在 Claude Code 的设置里写入 `"idleCompaction": false`。

**Codeg 以 root 身份运行时的 Bypass permissions 模式。** 在沙箱之外，Claude Code 不允许 root 使用这个模式。Codeg 以 root 身份运行时——例如在它的 Docker 镜像里——列表中没有这个模式，之前保存为这个模式的对话会以 **Default** 打开。如果容器或这台机器本身就是你的沙箱，请在 Claude Code 的环境变量或启动 Codeg 的环境里设置 `IS_SANDBOX=1`，然后重新打开对话。

### 归属标识与遥测 {#claude-code-attribution-and-telemetry}

Claude Code 的**默认值**标签里有两个开关，Codeg 特意让它们与 Claude Code 自身的默认值相反：

- **向接口发送归属/计费标识**——**关闭**，因此 Codeg 不会添加该标识性请求头。
- **禁用遥测或多余的网络请求**——**开启**，因此非必要流量保持关闭。

Codeg 会明确写入这两项，而不是任其隐含，因此页面上显示的就是实际生效的。如果你的环境需要，可以把任一项改回去——比如按归属请求头计费的受管账户。→ [隐私](/zh/reference/privacy)

### 提示词缓存时长 {#claude-code-cache-mode}

同一个标签里还有两个开关，设置 Claude Code 的提示词缓存保留多久，用哪种接入方式都适用。Claude 默认是五分钟；每个开关把其中一部分工作改为一小时：

- **主智能体使用 1 小时缓存**——写入 `"promptCacheTtl": "1h"`。
- **子智能体使用 1 小时缓存**——写入 `"subagentPromptCacheTtl": "1h"`，覆盖 Claude Code 的子智能体、工作流和后台辅助任务。

取舍在于：一小时的缓存在较长的停顿之后依然有效，但写入它的费用高于写入五分钟的缓存。两者默认都**关闭**。它们是 Claude Code 自己的 `~/.claude/settings.json` 里的顶层键，而不是环境变量；关闭某个开关会删除对应的键，回到 Claude 的默认值。Codeg 总是写入这个默认路径：如果你用 `CLAUDE_CONFIG_DIR` 挪动了 Claude Code 的主目录，请自己在那个主目录的 `settings.json` 里设置这些键。只有当键的值恰好是 `"1h"` 时，开关才显示为打开；它跟随**高级**里的**原生 JSON 配置**，所以在那里的修改也会改变开关的状态；那段 JSON 无效时，两个开关都不可用。→ [Token 用量](/zh/guide/token-usage)

## Codex {#codex}

OpenAI 的编程智能体。Codeg 直接运行 `codex` CLI——你自己的那份，或 Codeg 安装的一份 → [Codeg 使用哪一份](/zh/guide/supported-agents#own-cli)——使用你自己的 `~/.codex`。它可以用 ChatGPT 账号运行，也可以用支持 **OpenAI Responses** 的[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)。几个账号可以[共用一份历史](/zh/guide/connections#shared-history)。→ [在 Codeg 里登录](/zh/guide/authentication#sign-in-from-codeg)

### 模型管理 {#codex-model-management}

Codex 的每个接入方式各有自己的模型列表：打开那个接入方式，点**模型对应表**旁的**编辑**。和终端共用的那一个，这份列表在**默认值**标签里。列表来源、已选模型、自定义条目和刷新状态都在这里。选择 **Codex 内置**以使用已安装 Codex 的目录，或选择**从供应商获取**以使用供应商自己的列表。→ [获取供应商模型](/zh/guide/authentication#fetch-models-from-your-provider)

勾选要让 Codex 提供的模型，并用星标设置默认项。自定义条目可以克隆原生 GPT 模型，也可选择 **OpenAI 兼容**模板，连接只接受普通 Responses 请求的网关。该模板会关闭 code-mode 工具、原生多智能体、responses-lite 和自定义 apply-patch 工具。

供应商列表自动刷新失败时，会保留上次可用的列表。**Codex 正在使用**状态会显示已应用的列表，**立即刷新**可重试。请先保存列表，再重新连接会话。

自 **0.55.0**（Codex 0.177）起，Codex 的内置目录默认使用 **GPT-6.3 Astra**；此前的默认模型 GPT-6.2 Sol 以及 GPT-6.2 Astra 仍在列表中。自 **0.48.0** 起，composer 的模型列表会在每个报告了推理强度范围的模型旁边显示该范围，除非所有模型显示的范围都一样——GPT-5.5 最高到 *Xhigh*，Luna 系列到 *Max*，GPT-6.3 Astra 在 *Ultra* 之上还有一档 *Persistent*，其余的到 *Ultra*。Codex 内置的 **Vertex AI** 供应商（`gcp`）保持原样：使用供应商或切换**启用 WebSocket** 开关都不会写入 `[model_providers.gcp]` 表——Codex 在这张表里只接受少数几个键。

**在账号和 API 密钥之间换。** 从 **0.62.1** 起，对话从账号换到 API 密钥，或从一家供应商换到另一家时，只要两边的会话存在同一个文件夹里，就会接着同一个 Codex 会话。如果对方读不了它（Codex 压缩过会话之后可能会这样），对话会在一个新会话里继续，并带上最近的内容；换回来时，接着离开时的那个会话。→ [换的时候带过去什么](/zh/guide/connections#what-goes-along)

**保存的模式不再被允许时。** 如果管理策略后来移除了对话之前所用的模式，它会以 **Default** 打开；**Default** 也不被允许时，则用第一个允许的模式。

### 沙箱与审批 {#codex-sandbox-and-approvals}

Codex 的**默认值**标签里有一个**沙箱与审批**分组——对应两个问题：它能触及多少，以及何时停下来询问：

- **审批策略**——可选**按需询问**、**从不询问**或**精细控制**。精细控制分别设置 shell 提权、策略规则、技能脚本、权限请求和 MCP 提示，关闭的类别会自动拒绝。已退役的 **Untrusted（仅信任只读）** 必须改为其他值后才能启动 Codex。
- **沙箱模式**——它能写入什么：**只读**、**可写工作区**或**完全放开（无沙箱）**。可写工作区还会增加**额外可写目录**（绝对路径，每行一个），以及用于**网络访问**、是否排除 **TMPDIR** 和 **/tmp** 的开关——默认全部关闭。

有两点需要了解：这些会写入你全局的 `~/.codex/config.toml`，因此 `codex` CLI 及其 IDE 会话也会读取它们；而且它们是**线程默认值**。普通提示在什么规则下运行，取决于会话当前所处的**模式**：会话*起始*时的模式由 Codeg 依据这两项设置推导出来，此后则由 composer 的模式选择器决定。**Default** 和 **Auto-review** 两种模式会沿用你在这里设置的**额外可写目录**和**网络访问**。更改后需重启会话方能生效。在 Windows 上，除非你启用了 Codex 的实验性 Windows 沙箱，可写工作区会回退为只读。

#### Codex 的模式 {#codex-modes}

composer 提供的是 Codex 自己的四个预设，沿用 Codex 给它们的名称，在任何语言下都是英文：

| 模式 | 可以写入什么 | 越权请求由谁应答 |
| --- | --- | --- |
| **Read Only** | 什么都不能写——每次编辑前 Codex 都会询问 | 你 |
| **Default** | 工作区 | 你——针对工作区之外的一切 |
| **Auto-review** | 工作区 | 一个模型：它筛查每个请求，只把看起来不安全的拿来问你 |
| **Full Access** | 一切——没有沙箱 | 没有人：什么都不会问 |

它们在 Codeg 里以前叫别的名字：**Default** 原来是 *Workspace access*，*Auto review* 和 *Approve for me* 现在是 **Auto-review**。你的对话、待办任务、自动化和个人助手里保存的模式会自动沿用。

在 **Auto-review** 模式下，每次审查的结果会标在对应的步骤上：*已自动批准*或*自动审查未批准*，鼠标移上去可以看到风险和原因。在 **0.62.1** 之前，每次审查都单独占一行，会把一条回复拆成几段。

会话**起始**时处于哪个模式，取决于你的配置：

| 在 `~/.codex/config.toml` 中 | 会话起始于 |
| --- | --- |
| `sandbox_mode = "read-only"` | Read Only |
| `sandbox_mode = "workspace-write"` | Default |
| `workspace-write`，且 `approvals_reviewer = "auto_review"` | Auto-review |
| `sandbox_mode = "danger-full-access"` | Full Access |
| 设置了 `default_permissions` 配置档 | 该配置档 |
| 没有 `sandbox_mode` | Codex 为该文件夹解析出的权限（受信任项目的 `.codex/config.toml` 可以设置它） |

你自己以 `[permissions.<id>]` 表定义的权限配置档也会提供出来，列在四个预设之后。

::: warning Untrusted 已退役
当前 Codex 已不再接受 `approval_policy = "untrusted"`，保留该值会使 Codeg、Codex CLI 和 IDE 会话都无法启动。请选择其他策略并保存。需要禁止编辑文件时，请使用**只读**沙箱模式。
:::

Codex 还有这些选项：

- **对话可以有多长**，自 **0.61.0** 起在**默认值**标签里设置。**启用 1M 上下文**让对话可以更长，更晚才压缩；自身上限更低的模型，以它自己的上限为准。**自动压缩阈值**让 Codex 在对话达到这么多 token 时压缩，最晚在上下文窗口的 90% 时压缩；留空则由 Codex 决定。两项都写入 `~/.codex/config.toml`，所以在终端里同样有效。
- **默认模式下允许提问**，位于 **MCP 与工具**。Codex 只在 *Plan* 模式下才允许调用它的 `request_user_input` 工具，所以在普通的一轮里，它的提问会被直接拒绝，**你根本不会收到任何提问卡片**——智能体问了、被告知工具不可用，然后继续靠猜。打开这个开关，它在普通轮次里也能向你发问。它会把 `[features].default_mode_request_user_input` 写进你的 `~/.codex/config.toml` —— 与 Codex 自己的 `codex features enable` 所设置的是同一个键，而这个标志在上游仍处于开发中。功能标志在线程创建时解析，因此它**在你下一个会话中才生效**，而不是当前已打开的这个。这个开关管的是那个会阻塞的工具。自 **0.42.2**（Codex 0.166）起，GPT-6 模型还可以在任何模式下**不停下来**提问：问题照常显示在卡片上，Codex 则继续工作，你的回答会被引导进当前回合，而回合结束时仍未回答的问题会被关闭。
- **屏蔽开发中功能警告**，位于**高级**。当上面这类开发中的功能标志处于开启状态时，Codex 每次连接都会显示一条 *Under-development features enabled* 提示。自 **0.49.0** 起，这个开关可以把它隐藏：它在 `~/.codex/config.toml` 的顶层写入 `suppress_unstable_features_warning = true`；关闭它会移除这个键。它默认关闭；写在 `[profiles.<name>]` 表下的同名键不会反映在开关上。已打开的会话不会被标记为需要重启。
- **默认模型。** 优先使用接入方式自己的默认模型，其次是它的模型列表里设的默认项。两者都没有时，用 Codex 自己的默认模型；如果供应商不提供它，请明确选一个供应商有的模型。

Codex 的速度则在 composer 的智能体设置里选择：模型有更快的档位时，会出现一项 **Speed**——*Standard*、*Fast*，以及模型提供时的 *Ultrafast*。更快的档位消耗额度也更快。你保存过的 Fast 选择会沿用过来。

**默认值**标签里的**启用 WebSocket**，只适合地址支持 Responses over WebSocket 的供应商，否则回合可能会失败。

### 命令与计划 {#codex-commands}

Codex 的 `/` 菜单会列出下面这些命令，后面是你的技能，以 `$` 开头：

- **`/status`** 显示模型、文件夹、审批策略、沙箱、账号、token 用量、上下文窗口和额度。
- **`/mcp`** 显示你的 MCP 服务器及其状态；**`/mcp reconnect`** 重新启动没有连上的那些。→ [MCP 服务器](/zh/guide/mcp#good-to-know)
- **`/skills`** 列出 Codex 在这个文件夹里可以使用的技能。
- **`/review`** 审查未提交的改动，或者按你补充的说明来审查。**`/review-branch`** 加分支名，会对照该分支审查；**`/review-commit`** 加 SHA，会审查某一个提交。
- **`/compact`** 总结对话，腾出上下文空间。
- **`/goal`** 加一个目标，会让 Codex 持续朝它推进；用 `/goal pause`、`/goal resume` 和 `/goal clear` 控制。→ [目标](/zh/guide/conversations#activity-timeline)
- **`/rename`** 加名称，会重命名会话；**`/logout`** 会让 Codex 退出登录。

`/plan` 也能用，只是菜单里不列出：它打开或关闭计划模式，与 composer 里的设置相同。Codex 工作时发出的命令，会等到轮到它自己的回合再执行。`/status`、`/mcp` 和 `/skills` 的回答不属于 Codex 的历史，所以重新打开对话后就看不到了。其他任何 `/词`，包括 `/init`，都会按你输入的原样发给模型。

**计划完成后会先问你，再开始执行。** 计划模式下的回合以一份计划结束时，会出现一张卡片，询问 *Implement this plan?*。**Yes, implement this plan** 会退出计划模式并开始工作；**No, and tell Codex what to do differently** 会把你的意见发过去，继续做计划。如果你直接发送另一条消息，卡片会关闭。

### 当 Codex 中止一个回合时 {#codex-when-it-stops-a-turn}

- **钩子会说明原因。** 你的某个 Codex 钩子拦下提示词或工具调用，或者中止回合时，会有一条通知说明是哪一个——例如 *UserPromptSubmit hook blocked the prompt*——并附上钩子给出的原因。重新打开对话时，这条通知不会再显示。
- **触及消费上限不会重试。** 自 **0.49.0**（Codex 0.172）起，因 API 密钥、项目或组织的消费上限而中止的回合会显示为**已达限制**，并且没有**重试**，因为 Codex 不会重试它。→ [回合失败时](/zh/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure)
- **在带有记忆引用的回复处分叉可以正常工作了。** 自 **0.48.0** 起，它会在那条回复处分叉，而以前会失败。
- **Codex 自己发起的回合会实时显示。** 自 **0.51.0** 起，Codex 在没有你的提示词时自行发起的回合——比如 `/goal` 的续跑——会在运行时就显示出来，而以前要重新加载后才出现。在这样的回合上点**停止**，或者你的一条新提示词接手，也会一并答复它正在等待的提问或计划审批；在处于审查阶段的[待办任务](/zh/guide/tasks)上，任务的改动计数会跟着它做的事更新。

## Gemini {#gemini}

Google 官方的 Gemini CLI，通过 `npx` 运行。它可以用 Google 账号、支持 **Gemini** 格式的[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)，或者 **Vertex AI** 运行；Vertex AI 在**添加接入方式**里设置，可以用应用默认凭据、服务账号文件或 API 密钥。它的会话存放在 `~/.gemini` 下，`GEMINI_CLI_HOME` 可以把它挪走——它指的是 `.gemini` *上一级*的目录，和 Antigravity 的 `GEMINI_HOME` 不是同一种约定。→ [每个智能体把会话保存在何处](/zh/guide/supported-agents#where-each-agent-keeps-its-sessions)

## OpenClaw {#openclaw}

一个由你自己托管的个人 AI 助手，通过 `npx` 运行。它**拒绝通过 ACP 交给它的 MCP 服务器**，所以你的 MCP 服务器一个也到不了 OpenClaw 会话，它也无法发起[委派](/zh/guide/multi-agent)——不过别的智能体可以把任务委派*给*它。它的会话存储 `~/.openclaw/agents/` 不能挪位置。它按你在 OpenClaw 里的设置运行；**添加接入方式**里的 **OpenClaw Gateway** 可以让它连到指定的网关，要填地址、令牌和 Session Key。

## OpenCode {#opencode}

Codeg 直接运行 `opencode` 程序本身——你自己的那份，或由 Codeg 安装的一份 → [Codeg 用哪一份](/zh/guide/supported-agents#own-cli)——并沿用你已有的设置、登录和历史。它需要 **OpenCode 2.6.6 或更高版本**。更旧的版本会被标记为过旧，旁边有按钮可以升级它，或改用 Codeg 的那份。

### 供应商与模型 {#opencode-providers-and-models}

OpenCode 可以用你的任何一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)运行：**添加接入方式** → **使用 API 密钥**。它也有自己的供应商。已经在 OpenCode 里连上的，同样可以添加成接入方式，这样 Codeg 就能换到它。

OpenCode 自己的供应商，从**添加接入方式**里打开设置：它目录里有的用**连接供应商**，自己的端点用**自定义供应商**。API 密钥保存在 OpenCode 自己的凭证库中。需要 OAuth 的，请在终端运行 `opencode auth login` 登录。**获取模型**会列出自定义端点的模型。主模型和小模型在**默认值**标签里选。自 **0.42.0** 起，这两个列表不再包含你未启用的供应商，以及 OpenCode 2 标记为 `disabled` 的模型；composer 的模型选择器仍会列出 OpenCode 报告的全部模型。

Codeg 采用 OpenCode 2 的 `providers` 配置，会保留 `opencode.jsonc` 或 `opencode.json` 中的注释、格式和其他字段。文件本身可以在**高级**里编辑。

### 不写 JSON 也能设权限 {#opencode-permissions-without-the-json}

**MCP 与工具**标签里的**权限**，编辑 OpenCode 2 按顺序排列的 `permissions` 数组。每条规则包含 `action`、`resource`，以及取值为 `allow`、`ask` 或 `deny` 的 `effect`：

- **自动接受所有权限**会用一条全部允许的规则替换逐工具规则，并清除可能继续弹出请求的智能体覆盖项和旧工具开关。策略中的硬性拒绝仍然有效。
- **全局默认**设置 `*` 规则，作用于没有更具体覆盖项的操作。**未设置**会沿用 OpenCode 自己的策略。
- **逐工具权限**覆盖 shell 命令、编辑、读取、项目外路径、子智能体、技能、搜索和网络访问。OpenCode 2 使用 **shell** 作为命令操作名。
- **细粒度规则**匹配命令、路径、URL 或其他工具目标；`*` 匹配任意字符，`?` 匹配一个字符，路径开头的 `~` 展开为用户主目录。

**最后一条匹配规则生效**。Codeg 会先写全局规则，再为每个工具先写通用规则、后写具体模式。**修正顺序**会修复可以安全规范化的排列；需要你决定的重叠模式仍需在原生编辑器里调整。智能体自身的覆盖项会单独提示，因为它们会在这些规则之后应用。

旧版 1.x 的 `permission` 和 `tools` 块仍可读取，下一次可视化编辑会将其转换为 `permissions`。JSONC 注释和其他设置都会保留。文件无法读取或规则格式无法识别时，可视化编辑会暂停，避免覆盖原有内容。

### 插件与运行行为 {#opencode-plugins-and-behavior}

请使用兼容 **OpenCode 2** 的插件。**MCP 与工具**标签里的插件管理器接受 npm 包和本地目录，写入 `plugins` 列表；OpenCode 会在下次启动会话时安装包插件。旧 `plugin` 列表中的条目会标记为 **OpenCode 1 列表**，下次添加或移除插件时移入 `plugins`。

**默认值**标签里的行为与压缩控件，用的也是 OpenCode 2 的设置。**预留 token** 字段（自动压缩前留出的空间，即 `compaction.buffer`）除了 token 数之外，还可以填上下文窗口的百分比，从 `1%` 到 `99%`（例如 `20%`）；留空时，OpenCode 会保留窗口的 15% 空闲，且至少 16,000 个 token。**后台压缩**写入 `compaction.background`。不设置时它是**开启**的，和 OpenCode 本身一致：摘要会在后台预先生成，即使从未用上的摘要也会消耗 token，所以想省下这些 token 就把它关掉。面板会指出 OpenCode 已忽略的旧设置——旧的 `experimental.background_compaction` 也在其中——并提供**移除**来清除它们。在你点**移除**之前它们会一直保留；改动**后台压缩**也会去掉对应的旧键。**会话分享**已不再生效。**不支持 SSE MCP 服务器**：如果服务器提供 streamable HTTP，请改用该方式，否则不要为它分配 OpenCode。→ [MCP 服务器](/zh/guide/mcp#choose-which-agents-get-a-server)

### 在对话里 {#opencode-in-a-conversation}

命令、脚本和子智能体运行时会显示进度。在后台继续的工作，回复结束后仍会显示进度，有了结果就会出现在对话里。

- **工作时给它发消息。** 你的消息会进入正在运行的回合。→ [在智能体工作时插话](/zh/guide/conversations#talk-to-an-agent-mid-turn)
- **往回退。** 可以从任意一条回复分叉，也可以编辑除第一条以外的任意消息。在 Git 仓库里，编辑时还能把文件一起还原，前提是**默认值**标签里的**文件系统快照**没有关掉。如果你在 OpenCode 自己的窗口里回退过同一个会话、之后还没在那里发过消息，Codeg 会告诉你，并且在你到那里做出决定之前不发送任何内容。→ [编辑并重发一条消息](/zh/guide/conversations#edit-and-resend)
- **`/` 菜单**列出 OpenCode 在这个文件夹里提供的全部内容：它自带的命令、你写的命令，以及所有技能，包括插件里的和它配置中 `skills` 路径下的。`/compact` 会为对话生成摘要。
- **目标。** `/goal` 加上目标，OpenCode 就会一直工作到达成为止；`/goal pause`、`/goal resume` 和 `/goal clear` 用来控制它。同一个文件夹里打开另一个对话时，OpenCode 会暂停目标；点**恢复**继续。→ [目标](/zh/guide/conversations#activity-timeline)

**子智能体与上下文窗口。** 子智能体可以再启动自己的子智能体，默认最多两层；行为控件里的**子智能体层数**用来设置上限，设为 `1` 则不允许。另外，上下文窗口超过 432,000 token 的 Claude 模型按 432,000 运行，上下文圆环也以此为准，除非你的 OpenCode 配置为那个模型声明了窗口。

## Cline {#cline}

一个自主编程智能体 CLI，通过 `npx` 运行。在**添加接入方式**里，**使用 API 密钥**让它用你的任意一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)运行；模型在那里选，你终端里的 Cline 保持不变。Cline 自己的表单也在那里，用来登录 Cline，或填写终端也要用的供应商。两者都由 Cline 保存在 `~/.cline/data/` 下。

::: warning macOS 27 上的 Cline
macOS 27 会在启动时直接杀掉 Cline **3.0.65 及更早版本**，因为这些构建带着损坏的签名——CLI 一启动就退出，会话在开始后一秒之内就会死掉。在 Apple Silicon 上，从 **3.0.66** 起的构建都能通过签名检查，Codeg 在 **0.37.0** 中内置的 **3.0.73** 也在其中；如果你的版本更旧，请在设置 → 智能体中按**升级**。3.0.66 到 3.0.77（Codeg 自 **0.57.0** 起推荐的版本）的 **Intel** 构建仍然通不过严格检查，而 macOS 27 是否会拦下它，目前还没有测试过。
:::

0.36 和 0.37 带来的三处变化值得了解：

- **没有 Codeg 的工具。** Cline 从不连接通过 ACP 递给它的 MCP 服务器，所以自 **0.36.0** 起，Codeg 不再把自己的伴随服务递给它。这意味着 Cline 会话里没有[委派](/zh/guide/multi-agent)、实时反馈、提问卡片、浏览器或电脑操作工具——而且应用里没有任何地方会提示这一点。Cline 自己设置里的 MCP 服务器（也就是[驾驭工程](/zh/guide/harness) → **MCP** 写入的那些）照常工作。
- **它停留在 Codeg 安装的那个版本上。** 自 **0.37.0** 起，Codeg 以 `CLINE_NO_AUTO_UPDATE=1` 启动它，因此 Cline 不会再在一段对话关闭后把自己更新到最新发布版本。
- **对话中途切换模型现在能生效了**，你重新打开一段 Cline 对话时 Codeg 重新应用的模型也一样：自 **0.37.0** 起，每个会话都运行在 Codeg 启动的那个 `cline --acp` 进程里，而不是跑在 Cline 共享的 hub 上。**Plan** 和 **Act** 仍然只在 Cline 开始处理一段对话时才生效，所以在第一条消息之后切换不会有任何效果，除非 Cline 改变这一点。

Cline 已宣布 **Cline credits** 和 **ClinePass** 将于 2027 年 1 月 15 日终止。Cline 停用它们之后，使用这两者之一的回合会失败，并提示你选择其他供应商。

## Hermes {#hermes}

Nous Research 的自我进化智能体，自己管理着一整套模型供应商。

::: info Hermes 在 0.24 改用 npm
Hermes 原本是这里唯一的 Python 条目，通过 `uv` 安装。上游停用了那条渠道——PyPI 停在 **0.19.0**——因此 Codeg 的托管安装改成了一个固定在经过审计的确切版本上的 npm 包：它的安装步骤会检出官方的 Hermes 发布版，并在包内部引导出**一套隔离的 Python 环境**——自 **0.35.0** 起是 Python 3.14，升级时会重建这套环境。你依然不需要管理任何 Python 环境，只是这套环境不再位于你机器上的 `uv` 里了。配置与凭据仍然原样留在 `~/.hermes`。

有两个实际影响：托管安装在下载时会遵循 **`HTTP_PROXY` / `HTTPS_PROXY`**；而如果你有一份用**官方安装程序**装的 Hermes，那一份依然比托管的那份优先——它会自我更新，所以 Codeg 让位给它，而不是把它盖住。Codeg 先找应用的 `PATH`，再找 `~/.local/bin`，最后才是 npm 自己的目录，所以在那个 `PATH` 上排在前面的另一个 `hermes` 仍然优先。`~/.local/bin` 这一步是 **0.35.0** 新加的：安装程序会把 Hermes 放在那里，而桌面应用的 `PATH` 里常常没有这个目录，Codeg 以前不从终端启动时就会漏掉这一份。
:::

### 选择供应商 {#hermes-pick-a-provider}

Hermes 是一个特例：它自己管理着一批模型供应商。**添加接入方式**会打开它们的表单，里面的**供应商**列表分成三组：

- **API 密钥**供应商——输入你的密钥（如果该供应商需要，还有一个基础 URL）以及一个模型名称。密钥会保存到 Hermes 自己的 `~/.hermes/.env` 中。
- **OAuth** 供应商（Nous、OpenAI Codex、Gemini、GitHub Copilot 等）——无需输入密钥；点击**运行 Hermes 设置**，Hermes 会在终端中为你完成认证。
- **AWS**（Bedrock）——使用你环境中现有的 AWS 凭据。

表单里没有的内容，可以用**打开 ~/.hermes** 打开那个文件夹，也可以在**高级**标签里直接编辑 Hermes 的 `config.yaml`。

在对话中，Hermes 现在支持按供应商分组选择模型，并提供模式选择器；自 **0.42.0** 起，旁边还多了一个**推理强度**设置——通过官方安装程序自行更新的 Hermes 也有。重新打开会话时会恢复这些选择。自 **0.42.1**（Hermes 0.23）起，在回合进行中选择的模型从下一条消息开始生效。使用 Codeg 自己的供应商配置时，Hermes 0.23 对模型的命名方式不同，所以你按旧名称保存的模型不会被重新应用——会话会以配置的模型起步；请再选一次。

**它自己的 MCP 服务器恢复正常了。** Codeg 在 **0.57.0** 换用的 Hermes **1.0.8** 修复了之前版本的一个问题：在一个同时接收 Codeg 下发服务器的会话里——也就是任何挂接了 [codeg-mcp](/zh/guide/multi-agent) 的会话——对 Hermes 自己 `config.yaml` 中服务器的每次调用都会失败，包括你在[驾驭工程 → MCP](/zh/guide/mcp) 里分配给 Hermes 的那些。如果你用的是官方安装程序装的旧版 Hermes，请更新它。

::: warning Hermes：两点需要留意
- **一个对话可能拖垮其他对话。** 在 1.0.8 上依然如此。Hermes 的各个对话共用一个后台服务，由其中第一个对话启动。在 Linux、Windows 和部分 macOS 环境中，断开这第一个对话会停止该服务，并中断其他 Hermes 对话里正在运行的回合；几秒钟后再发送提示词即可恢复。
- **连不上供应商时看起来像卡住了。** 到供应商的网络断开时，Hermes 1.0.8 会一直等网络恢复，最长六小时，期间不显示任何内容。按**停止**即可结束这个回合。
:::

## CodeBuddy {#codebuddy}

腾讯云的 AI 编程助手，通过 `npx` 运行。可以从 Codeg 登录，它会在终端里运行 `codebuddy`；也可以用它自己的 **API 密钥**，需要时再选区域（海外版、中国版或 iOA）、填服务地址。

在 CodeBuddy 自己的终端里、用 **2.168.2** 开启的对话，会把每一步都交给同一个 REPL 工具执行，所以它在 Codeg 里每一步都显示为一张 **REPL** 卡片；在 Codeg 里开启的对话不受影响。自 **0.36.0** 起，重新打开的对话会按你输入时的样子显示斜杠命令，而不是它展开后的提示词。自 **0.41.2** 起，停止 CodeBuddy 不会再丢掉下一条排队的消息：Codeg 会先短暂地暂缓发送它，因为 CodeBuddy 会忽略停止后紧接着到达的提示词。自 **0.44.0**（CodeBuddy 2.184.0）起，Codeg 会去掉 CodeBuddy 给它读取的每个文件附加的行范围提示，因此无论实时还是在历史记录里，预览和行号都保持正确；而自 **0.49.0** 起，在 CodeBuddy 2.186.0 或更高版本上，它的上下文压缩会显示为常规的压缩分隔线，实时和历史记录中都是如此。执行 `/new` 或 `/clear` 之后，CodeBuddy 不再接收那个会话的消息；自 **0.59.0** 起，Codeg 会随之断开连接，点**重新连接**即可继续这个对话。→ [活动时间线](/zh/guide/conversations#activity-timeline)

## Kimi Code {#kimi-code}

月之暗面（Moonshot AI）的 CLI 编程助手，通过 `npx` 运行。自 **0.62.0** 起 Codeg 推荐 Kimi Code **2.12.0**：它可以[在回合进行中接收消息](/zh/guide/conversations#talk-to-an-agent-mid-turn)（2.11.0 起支持），也可以[编辑并重新发送消息](/zh/guide/conversations#edit-and-resend)；它的提问会合成一张表单，也可以用自己的话回答，每条回复都会显示由哪个模型给出。它要求运行智能体的机器安装 **Node.js 24.15.0 或更高版本**。如果你的账户在 **kimi.ai** 而不是 kimi.com，登录需要 `kimi login --region global`。少了这个参数，CLI 总是指向 kimi.com，kimi.ai 的账户根本进不去 —— Codeg 的登录提示会替你点名它。

### 供应商、模型与推理 {#kimi-code-provider-model-and-reasoning}

在**添加接入方式**里，**使用 API 密钥**让 Kimi Code 用你的任意一个支持 **Anthropic Messages** 或 **OpenAI Chat Completions** 的[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)运行。模型在那里选，你终端里的 Kimi 保持不变。

本节其余部分讲的是 Kimi 自己的表单，用来填写终端也要用的供应商。它的由来是这个 CLI 的一个怪癖：`kimi acp` 只接受**已存储的登录令牌**，从不接受在启动时递给它的密钥。所以 API 密钥没法简单地透传过去——Codeg 会往 `~/.kimi-code/config.toml` 里写入一个**受管供应商**，并埋下一个本地的门禁令牌，好让会话能够开启。推理依然跑在你自己的密钥上；那个令牌只负责开门。

**有两种运行方式：**

- **API 密钥**——从 Kimi 接受的六种供应商形态中选一个（**Kimi / Moonshot**、**OpenAI**（Chat Completions 或 Responses 两种形态）、**Anthropic**、**Google Gemini**，或使用你的 GCP 凭据、完全不需要密钥的 **Google Vertex AI**），再在需要时填一个基础 URL。Moonshot 的两个区域——`api.moonshot.ai` 与 `api.moonshot.cn`——只有一次点击之隔。
- **用 Kimi 账号登录**——**登录 Kimi Code 账号**会在终端里运行 `kimi login`，Codeg 自己什么都不存。

**模型**——写入 `config.toml` 的模型 id，外加**最大上下文长度**。第二个字段看起来可选，其实不是：Kimi 的 schema 要求它，缺了它 Kimi 会丢弃整个模型配置块，于是每一次提问的回复都是空的。它默认为 **262144**。**测试并获取模型**会用你的密钥发起调用并报告它实际能访问到什么，于是一个拼写错误会当场显示为*该模型不在列表中*，而不是在对话进行到一半时变成*模型未找到*。Kimi Code 2.10.1 及以后的版本只会把图片发给声明了图片输入、或 Kimi 认得名字的模型；自 **0.56.0** 起，Codeg 会在它写入的模型上声明这一点，所以如果你的密钥是更早配置的，而 Kimi 说看不到你的图片，请把这个表单再保存一次。

**推理**——只有当模型声明了推理能力时，Kimi 才会在 composer 中提供**思考**选择器，所以表单的这一部分负责替它声明一个。**可选档位**会成为该选择器的选项，并被原样转发给供应商，因此请挑选你的模型接受的那些；一个都不选，composer 就退回到一个朴素的关 / 开切换。你可以设定一个**默认档位**（或者交给 Kimi 自己决定）；对于总是会推理的模型，还可以把*关*这一项整个去掉。更改在新会话中生效。

**凭据写入位置**决定密钥写成内联的 `api_key`，还是写进供应商的 env 子表。**高级**标签里有一个 `config.toml` 的原始编辑器，它会原样覆盖整个文件，包括表单写进去的内容。

**历史读起来和实时时一样。** 自 **0.35.2** 起，在 Kimi Code **2.2.0** 上，重新打开的对话会按你发送时的样子显示你的提示词：附件显示为徽章和缩略图，而不是原始的 `<resource>` 文本；你调用的技能或命令显示为 `/name args`；在 Kimi 自行发起的回合里，也不会再有一段内部提示词顶替你的消息。标题会略去附件文本，用文件名指代被提及的文件，最长 100 个字符，也不会再在两个版本之间来回切换。

::: warning 残留的环境变量会压过配置
`kimi acp` 读取 `KIMI_MODEL_*` 这一族变量——`KIMI_MODEL_BASE_URL`、`KIMI_MODEL_API_KEY`、`KIMI_MODEL_NAME`——而且是*先于* `config.toml` 读取的，因此智能体[环境变量](/zh/guide/agents#configure-an-agent)中残留的一个，就会悄悄覆盖掉这个表单写入的一切。只要还有任何一个存在，表单就会提醒你，而保存操作会清除它们——于是你看到的就是真正生效的。
:::

**计划、文件与 MCP 登录。** 自 **0.41.2** 起，Kimi Code 的计划模式不会再在第一次工具调用时就结束回合；自 **0.43.0**（Kimi Code 2.6.0）起，批准、驳回计划或要求修改计划，也不会再显示为工具调用失败。自 **0.41.4** 起，它通过 Codeg 可以读取最大 16 MiB 的文本文件，而大多数其他智能体每次读取的上限是 2 MiB。等待你授权的 MCP 服务器会显示它的重连状态，并且自 **0.43.0** 起还会显示需要在浏览器中打开的链接。另外，自 **0.42.1** 起，保存它的 MCP 服务器时会保留 Kimi 自己的 `environment_id` 和 `deferred` 字段。

**重试、它自己发起的回合，以及忙碌中的 Kimi。** 自 **0.52.0** 起，在 Kimi Code **2.9.0** 或更高版本上：

- **重试的模型请求**会显示为 [composer 下方的重试行](/zh/guide/conversations#when-a-turn-fails-it-says-what-kind-of-failure)——比如*正在重试（第 2 次）*——和其他智能体重试时用的是同一条，回复重新开始流式输出时就会消失。以前它会被拼进回复的文字里，重新打开就没了。
- **Kimi 自行发起的回合**——后台任务完成时、定时任务运行时（包括它关闭期间错过的那一次），或者由系统触发时——会作为独立的回合实时显示，而以前会被丢掉。**停止**只结束屏幕上的部分：Kimi 不会停下它自己的回合，而会把它跑完。
- **Kimi 在忙时拒收的消息**——它自己的回合正在运行，或者你停止的回合还没收尾时——不会丢：你的回合保持打开，Kimi 的输出流进其中，等那个回合结束后 Codeg 会再次发送你的消息，需要几次就发几次。停止或断开连接会把它丢弃，不再发送。

Kimi Code 会话正在被其他客户端使用时，Codeg 会提示会话被占用。请先在另一客户端结束或释放会话，再在这里继续；Codeg 不会再将它替换为新的空会话。

## Pi {#pi}

一个可自我扩展的编程智能体。Codeg 直接运行 `pi` CLI——你自己的那份，或 Codeg 安装的一份 → [Codeg 使用哪一份](/zh/guide/supported-agents#own-cli)——使用你自己的 `~/.pi/agent`。它可以用 Pi 自带的登录、你的任何一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)，或者你在 Pi 里自己设置的供应商运行；最后一种的表单从**添加接入方式**里打开。Codeg 会为 Pi 加上自己的工具，因此 Pi 和其他智能体一样，可以发起[委派](/zh/guide/multi-agent)、用卡片向你提问，也能处理[待办任务](/zh/guide/tasks)。

模型选择器遵循 Pi 的 **`enabledModels`** 设置，只列出允许使用的模型。Pi 的 MCP 服务器写在 Pi 自己的文件里：`~/.pi/agent/mcp.json` 或项目的 **`.pi/mcp.json`**；项目里的服务器要在你信任该文件夹之后，Pi 才会启动。Pi 的选择题只提供它列出的选项，没有**其他**。

**扩展通知与回合中的消息。** Pi 扩展发出的消息会以通知弹出，并在对话中显示为一行。[插入当前回合](/zh/guide/conversations#talk-to-an-agent-mid-turn)会把你的消息交给 Pi 自己处理：等它手头的回复或工具调用完成后就会读到，两者都不会被打断。

### 命令 {#pi-commands}

Pi 的 `/` 菜单会列出下面这些命令，后面是 Pi 自己的：扩展的命令、提示词模板，以及技能（`/skill:名称`，除非 Pi 的 `enableSkillCommands` 设置已关闭）。

- **`/session`** 显示消息数、token、费用和会话文件。
- **`/export`** 把会话保存为对话所在文件夹里的一个 HTML 文件，并给出链接。
- **`/name`** 加名称，会重命名会话，对话的标题也随之改变。
- **`/compact`** 总结对话，腾出上下文空间，并遵循你补充的说明。**`/autocompact`** 打开或关闭 Pi 的自动压缩。
- **`/steering`** 和 **`/follow-up`** 显示或设置 Pi 如何接收正在等待的消息：`all` 是一次全部接收，`one-at-a-time` 是逐条接收。
- **`/changelog`** 显示你正在运行的 Pi 有哪些更新。

Pi 工作时发出的命令，会等到轮到它自己的回合再执行。

### 项目信任 {#pi-project-trust}

仓库自带的 `.pi/` 文件——设置、技能、提示词，以及 **`.pi/extensions`，那是一些在 Pi 启动时以你的权限运行的 JavaScript 模块**——只有在你信任该文件夹时 Pi 才会加载。当你在带有这些文件、而你还没做过决定的文件夹里打开 Pi 会话时，会先出现一张卡片询问，选项与 Pi 自己的相同。回答保存在 Pi 自己的信任文件里，对其中的每个文件夹都有效，你在终端里运行 `pi` 时同样适用。**信任**标签会列出你的决定，每行都带一个**撤销**。→ [工作区信任](/zh/guide/workspace-trust#pi)

### 自定义供应商上的思考强度 {#pi-reasoning-on-a-custom-provider}

只有当一个模型**声明**了自己会思考时，pi 才会为它发送思考强度——而一个未声明的模型，它的每一档都会被压到 *Off*，这就是以前在自定义供应商上一碰 composer 的思考强度选择器它就弹回去的原因。

Pi 自己的供应商表单里，**推理**就是你做这个声明的地方：一个开关、**pi 接受的档位**（以标签形式呈现）——自 **0.32.3** 起**最高**一档加入后共有七个——以及折叠起来的、每一档实际发出去的值，一个期望收到 `LOW`/`HIGH` 的端点需要的正是这个。这个列表不能自由填写，因为 pi 的也不能；七个之外的名称 Pi 会拒绝。默认档位的下拉框只会收窄到你实际开放出来的那些档。

自 **0.31.0** 起，pi 模型的**上下文窗口**改为读取 pi 自己的 `models.json`，按（供应商，模型 id）解析，并遵循 pi 对未声明窗口的已列出模型采用 128K 的默认值。于是自建或中转的模型会在上下文环里显示真实的百分比，而不是一串裸 Token 数、或者一个 pi 并未实际采用的窗口值。

### 每个模型能思考到哪一档，以及它需要怎样的 Pi {#pi-thinking-levels-and-version}

自 **0.32.3** 起，pi 的思考强度可以一直开到**最高**——但仅限提供这一档的模型：最上面的两档 *xhigh* 和 *max*，只对明确列出了它们的模型存在。所以 composer 的思考强度选择器列出的，是**当前模型**真正具备的档位；而那个表单会在你选定的档位下方说明 pi 会如何对待所选模型——*"提供：关闭 · 低 · …"*，或者以琥珀色提示该模型**不提供**你选的档位，pi 会改用它具备的最接近的一档运行：先取高一档，没有再取低一档。提供你所选档位的模型仍会按该档运行。

还有两项要求：

- **Pi 1.5.1 或更高版本**，这是 Codeg 能运行的最早版本。更旧的 Pi 会在它的页面上显示为版本过旧，并给出解决它的按钮。
- **在哪里都指向同一处的文件夹。** **高级**标签里的**配置目录**必须是绝对路径或位于 `~/` 之下。相对路径在每个工作区里都会指向不同的地方，所以改好之前不会被接受。

## Grok {#grok}

xAI 的编程智能体，通过 `npx` 运行。它可以用 SuperGrok 或 X Premium+ 账号（`grok login`）、xAI 的 API 密钥、你的任意一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)，或者**自己地址上的模型**运行；最后一种会写进 Grok 的 `config.toml`，并成为它的默认模型，在终端里也一样。如果你的组织规定了 Grok 使用哪个服务，Codeg 不会让它改用别的。→ [使用 API 密钥](/zh/guide/authentication#connect-with-an-api-key) 和大多数智能体不同，它在**默认值**标签里还有自己的一个**推理级别**下拉框，从低一直到**最高**，写入 Grok 自己的配置。

从 **0.39.0** 起，自己地址上的模型可以声明它支持的**推理级别**，composer 会提供对应选择。Codeg 也能识别官方安装器放在 `~/.grok/bin` 中的 Grok，Windows 上同样有效。自 **0.42.1** 起，**升级**会真正把 Grok 切换到新版本——以前旧的构建会继续运行——而**卸载**之后 Grok 不会再显示为已安装；Codeg 自己通过 npm 安装时留在 `~/.grok/bin` 的副本，也不会被当成原生安装。自 **0.42.2** 起，Grok 的后台子智能体在启动它们的回合结束后，仍会继续显示进度；自 **0.46.0**（Grok 1.0.88 或更高版本）起，重新打开一个对话时，即使它的模型已从 Grok 的配置中删除，对话也会停留在这个模型上，composer 显示的也是这个模型，而不是列表中的第一个。

Grok 可以[在回合进行中接收消息](/zh/guide/conversations#talk-to-an-agent-mid-turn)，你也可以从它的任意一条回复分叉，并[编辑并重新发送消息](/zh/guide/conversations#edit-and-resend)。

## Cursor {#cursor}

Anysphere 的编程智能体，以原生二进制文件的形式下载，自带 Node 运行时。它可以用 Cursor 账号运行，点**登录**会打开浏览器；没有界面的机器可以用 **Cursor API 密钥**。→ [使用 API 密钥](/zh/guide/authentication#connect-with-an-api-key)

自 **0.51.0** 起，Codeg 还会清除从它启动时的环境里继承来的 `GROK_BUILD_API_KEY`：Cursor 的 CLI 从 2026.11.30 起会先于 `CURSOR_API_KEY` 读取这个变量，于是一个为别的用途留在那里的密钥，会悄悄顶替你的订阅或已保存的密钥。如果你确实想让 Cursor 使用它，请在 Cursor 自己的**环境变量**里设置。

**先信任文件夹，Cursor 才会打开它。** 自 **0.55.0**（Cursor 2026.12.14 及更高版本）起，Cursor 不会在没人信任过的文件夹里打开会话。Codeg 会弹出一条写明该文件夹的通知，带有**信任此文件夹**按钮：点击后，Codeg 会像 Cursor 自己的提示那样记下信任，然后重新连接。如果你的消息没有发出，请重新发送。信任后，Cursor 会加载该文件夹自带的 `.cursor` 配置——规则、MCP 服务器、CLI 设置——所以请只信任内容可靠的文件夹。位于已信任文件夹之内的文件夹也算受信任，但信任主目录并不会覆盖其中的内容；在**全部放行 Run Everything** 模式下，Cursor 会跳过此检查。

::: warning Cursor：那盏不作数的绿灯
`cursor-agent status` 只凭**有没有** token 就报告自己已登录，从不读它的有效期——而协议侧对一个五分钟内就要过期的 token 会拒绝开新会话，CLI 又没有刷新凭据的授权方式。于是一份过期的登录会一直显示**已登录**，而每一条提示都失败。

自 **0.31.2** 起，Codeg 会拿凭据去 Cursor 那边实际校验一次，并如实汇报：存着的登录用不了时显示**已登录（凭据未通过校验）**（通常是会话过期，重新登录即可；CLI 自己没法刷新浏览器登录），如果用的是密钥方式，同一个状态会指出这是一把**被拒绝的 API 密钥**（已吊销、已过期或敲错了）。在**服务器**上没有浏览器可开，`cursor-agent` 会改为打印一个 URL，让你在自己的机器上打开。无人值守的服务器，请用 API 密钥。
:::

### 族系加旋钮，而不是两百个 id {#cursor-families-and-knobs-not-two-hundred-ids}

Cursor 的目录是一个*组合*一个 id —— 大约两百个 —— 于是要够到某个思考档位或者 Fast 标志，就得背下 `claude-opus-5-thinking-max-fast` 这样一串字符串。从 **0.30.0** 起，Cursor **默认值**标签里的**默认模型**——它决定一个会话从哪个模型起步——把这份目录按**族系**归并，并把那些差异作为旋钮摆在族系名旁边：**思考**、**思考强度**和 **Fast 快速模式**，每一个只在该族系确实在这一维上有变化时才出现。

没有任何东西是被拼出来的。交回去的每一个值都是 Cursor 自己的 CLI 报上来的，因为那套后缀语法确实有歧义 —— Cursor 还带着 `claude-4.5-opus-high` 这类历史别名，它的*名字*本身就以一个看起来像强度的词收尾。要一个并不存在的组合，它会向最近的同族收敛，并守住你刚刚动过的那一维。会话跑起来之后，Cursor 会自己报出同样这些旋钮——上下文大小也在其中——作为 composer 智能体设置按钮里各自独立的设置项。

Cursor 的**权限开关**如今显示的是会话实际运行的模式，这在 0.30.0 之前并非如此：*Run Everything* 和 *Ask* 的写法分不出「用户选了 Ask」和「用户从来没选过」。

自 **0.31.2** 起，Codeg 也会回应 Cursor **自己的协议扩展**。它的 CLI 会发出 `cursor/ask_question`、`cursor/create_plan`、`cursor/update_todos`、`cursor/task` 和 `cursor/generate_image` 这些自定义请求；没人回应时，每一个都会返回「方法未找到」，正在跑的回合每生成一个 Task 就会亮一条红色横幅。现在需要你的那两个落进了你已经熟悉的卡片——**提问卡**和**计划审批**，和 Grok 走同一条路——另外三个也会被答复，免得智能体一直等在那里。

**0.31.2** 起，**Linux 上的 Cursor** 也重新能用了：Codeg 给 Cursor bundle 打的兼容补丁是照着 macOS 构建写的，在 Linux 上打错了位置，于是每一条提示都死于一个 `TypeError`。已经带着坏补丁的安装会被就地修复。你自己装在 `/opt` 下的 `cursor-agent` 既不会被打补丁也不会被修复——它不在 Codeg 管理的范围内。

**Cursor 自己加的 MCP 设置会保留下来。** 自 **0.37.0** 起，在[驾驭工程](/zh/guide/harness) → **MCP** 中保存一个 Cursor 服务器，会保留 `envFile`、`auth`、`tls` 这类字段；SSE 服务器仍然是 SSE；而且这些 Cursor 专有的字段不会再混进 Codeg 为其他智能体写入的配置里。→ [MCP 服务器](/zh/guide/mcp)

## DeepSeek Harness {#deepseek-harness}

DeepSeek 自己的编程 harness。Codeg 通过社区的 `deepseek-acp` 桥接器驱动它，而不是 DeepSeek 那个只面向自动化的传输层——[原因见此](/zh/guide/supported-agents#deepseek-harness)。自 **0.45.0** 起，它需要 Node.js **22.19.0** 或更高版本，较早的 Node 22 会让预检的 **Node.js version** 一行判为失败。自 **0.42.0** 起，来自 DeepSeek Harness 0.2.x 的历史记录会显示工具输出、失败和缓存写入用量，从早期版本迁移过来的对话也包括在内；自 **0.43.0** 起，它的提问会显示完整文本以及每个选项的说明。自 **0.48.0** 起，你在它的提问里自己输入的回答会显示在卡片上，而以前显示的是*未选择*；自 **0.48.1** 起，Codeg 那些等待你的工具——提问卡片、对一次[委派](/zh/guide/multi-agent)的等待——不会再在 60 秒后被切断；而自 **0.49.0** 起，它的 `grep` 和 `glob` 会在 30 秒后放弃，并显示一张失败的工具卡片。

### 端点与密钥 {#deepseek-harness-endpoint-and-key}

最简单的是**添加接入方式** → **使用 API 密钥** → **DeepSeek**，填 DeepSeek 的密钥。其他[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)只要提供 **Anthropic Messages** 也能用：自 **0.45.0** 起，harness 使用 DeepSeek 的 Anthropic 兼容 API，所以只提供 OpenAI Chat Completions 的地址用不了。

如果你在终端里用 `deepseek-acp --setup` 设置过，或者环境里有 `DEEPSEEK_API_KEY`，它已经在列表里了，就是和终端共用的那一个。你在 Codeg 里添加的密钥，选了就用它，不管终端那边存着什么。

模型和思考强度**不在**这里。适配器把两者都作为普通的会话选项通告出来，因此它们位于 [composer](/zh/guide/conversations#start-a-session-—-the-composer) 中，归属于一段对话而不是这个智能体。会话起步用哪个模型，在**默认值**标签里设置；composer 提供*哪些*模型也在那里设置，见[下文](#deepseek-harness-models)。

### 选择它提供的模型 {#deepseek-harness-models}

**默认值**标签里有两张卡片，决定 composer 的模型列表。两者都作用于保存之后新开的会话。两者都通过 Codeg 自身启动时所带的 `DSH_HOME` 找到 `~/.dsh`：只在 DeepSeek 的**环境变量**里设置的 `DSH_HOME` 会挪动 harness，却不会挪动这两张卡片，于是它们会去编辑一个智能体已经不再读取的存储。

**模型列表**编辑 harness 自己的模型目录。在你保存一份之前，一个**代理默认**徽章标示着 harness 的内置模型——`deepseek-flash`（*DeepSeek-V4.1-Flash*）和 `deepseek-v4-pro`。每一行有**模型 id**、**显示名称**和**上下文窗口**，**更多**下面还有**描述**、**最大输出 token**、**接受图片**以及图片限制。用**添加模型**和**删除模型**调整，然后点**保存模型列表**；保存的列表会整个取代内置模型，之后的 harness 版本也不会再自行改动它。**使用代理默认**会回到内置模型。当只剩一个模型、导致根本没有模型选择器时，以及新会话起步所用的模型不在列表里时，卡片都会发出警告——把它加进来，或者设置 `DEEPSEEK_ACP_MODEL`。它保存在 `~/.dsh`（`$DSH_HOME`）下 harness 的设置里。在 0.45.0 到 0.48.0 期间，由于固定的 harness 版本会忽略它的目录，这张卡片曾被隐藏，自 **0.48.1** 起重新出现。

**模型提供方**自 **0.47.0** 起加入，通过 harness 的 pi-ai 路由，添加 DeepSeek 会话可以从中切换模型的其他提供方：

- **添加提供方**会追加一条路由。它的**提供方**是 28 个之一——其中包括 Anthropic、OpenAI、Google Gemini、OpenRouter、xAI、Groq、Mistral、Moonshot AI、MiniMax、Z.AI Coding Plan 和 OpenCode Zen。需要多个密钥的提供方，例如 Azure、Bedrock 和 Vertex，不在其中。
- **API 密钥引用**指明所用的密钥：一个环境变量形式的名称，从 harness 的凭据库 `~/.dsh/.credentials.yaml` 中解析。留空则使用智能体环境里该提供方自带的变量——`ANTHROPIC_API_KEY`、`OPENCODE_API_KEY`——你可以在 DeepSeek 的**环境变量**里设置它。密钥无法解析的路由不会提供任何模型。
- **更多**里有用于选择器的**显示名称**、**协议**——**目录默认值**，或 `openai-completions`、`openai-responses`、`anthropic-messages`、`google-generative-ai` 之一——以及一个**端点**。
- **保存提供方**把这些路由写入 `~/.dsh/deepseek-acp/settings.yaml` 中的 `llm-pi-ai.providers`，卡片上没有显示的内容都会保留。**移除全部路由**会清除它们，事先不会询问。

在那个文件存在之前，harness 会从较旧的 `~/.dsh/settings.yaml`（或 `settings.yaml.imported`）读取路由，卡片会把它们显示为导入的；第一次保存会写入新文件，旧文件保持原样。harness 拒绝的路由会以琥珀色列出，在你修复之前，会话仍沿用它们原有的路由。

在 composer 中，每条路由的模型在模型选择器里自成一组——自 0.48.1 起，它们和模型列表里的模型位于同一个分组列表中。一个有多个推理档位、自身又没有默认档位的路由模型，可能会在推理选项的第一行提供 *Provider decides*，它不发送任何档位。

## Qoder {#qoder}

阿里巴巴的编程智能体 CLI，通过 `npx` 运行。自 **0.55.0** 起需要 **Node.js 20.9.0** 或更高版本。

### 登录，或者给无头机器一个令牌 {#qoder-sign-in-or-hand-a-token-to-a-headless-box}

登录走的是 Qoder 自家的浏览器流程：点**登录**，Codeg 会在终端里用它管理的那一份运行 `qoder login`。那一份位于 Codeg 的缓存里，不在你的 `PATH` 上，所以在你自己的终端里直接敲 `qoder login`，可能只会得到「命令未找到」。

**始终是 CLI。** 在 macOS 和 Linux 上，`qoder` 命令可能是 **Qoder IDE**——Linux 的软件包把它链接到 IDE，macOS 上它是 IDE 的 shell 命令——因此在 0.51.1 之前，打开 Codeg 或它的设置可能会打开 IDE 的窗口。自 **0.51.1** 起，Codeg 在这两个系统上运行 **`qodercli`**——Qoder 自己的 `qoder` 命令启动的就是这个 CLI——在它以前查找 `qoder` 的位置查找它，另外也会在官方安装器的 `~/.qoder/bin/qodercli/` 中查找。Windows 上不变。

打不开浏览器的机器——服务器、容器——改用**使用 API 密钥**添加接入方式，粘贴**个人访问令牌**。它以 `QODER_PERSONAL_ACCESS_TOKEN` 传入。

Qoder 读取的其他一切都在**同一个文件**里，`$QODER_CONFIG_DIR/settings.json`（默认 `~/.qoder`），与 `qoder` CLI 共用——而**高级**标签会原样编辑它。这是刻意的：把整个文件写回去，也是**删除**一个键的唯一方式，而逐字段的编辑器表达不了这件事。

模型和思考强度不在这里。Qoder 通过 ACP 上报它们，所以由 composer 自己的选择器按会话掌管——而且自 **0.35.2** 起，对话详情显示的是你最后切换到的那个模型，而不是对话开始时用的那个。→ [认证与模型](/zh/guide/authentication)

自 **0.42.1** 起，Codeg 启动 Qoder 时会关闭它的 MCP **延迟加载**——Qoder 1.1.84 默认开启了它，把 MCP 工具藏在了通用工具后面——因此 MCP 工具卡片、Codeg 自己的工具和历史记录都能照常工作。在 **Windows** 上，自 **0.42.2** 起，Codeg 会越过 `qoder.cmd` 启动器直接启动它背后真正的 Qoder 程序——那个启动器曾导致 Qoder 无法启动——而**诊断**会显示具体是哪个程序。自 **0.41.3** 起，在 Qoder 等待审批时停止它，也会一并关闭那次工具调用。

**子智能体在前台运行。** Qoder 1.1.94 及以后的版本默认在后台运行模型启动的子智能体，并在回合之外发送它们的回复，而 Codeg 无法在那里显示这些回复。因此自 **0.49.0** 起，Codeg 以 `QODER_ENABLE_AGENT_SESSIONS=0` 启动 Qoder：每个子智能体都在前台运行，并在启动它的那条提示词之内汇报。这也会拿掉依赖后台智能体的功能——模型不再被提供后台运行或具名队友，`/subtask` 和后台分叉也随之消失。要把它们找回来，在 Qoder 的**环境变量**里设置 `QODER_ENABLE_AGENT_SESSIONS=1`，它优先于 Codeg 的设置；此后，在 Qoder 已经作答之后才完成的后台子智能体，它的回复不会实时显示——当对话底部出现**加载后台活动**时点击它，或者重新打开对话。

自 **0.35.2** 起，Qoder 还能用**它自己的提问工具**向你发问，用的是其他智能体也在用的同一张提问卡片，而在此之前它只能退而使用 Codeg 的。你选中的答案事后会留在卡片上——多选的也一样——现在 Claude Code 自己的提问工具也是如此，不会再显示*未选择*。

## Google Antigravity {#google-antigravity}

Google 的智能体优先编程工具。自 **0.50.0** 起，Codeg 以 **Antigravity CLI** 自己的 ACP 模式（`agy acp`，Codeg 安装的那份则是 `antigravity acp`）运行它，而以前它会下载 Google 的独立 ACP 服务器；自 **0.50.2** 起，Codeg 可以替你安装这个 CLI，你自己安装的 `agy` 也照样能用。你之前的 Antigravity 对话仍然可以打开。

### 安装 CLI {#antigravity-install-the-cli}

- **从 Codeg 安装。** 在**设置 → 智能体 → Google Antigravity** 中，**安装**会从 [Google 的 GitHub 发布页](https://github.com/google-antigravity/antigravity-cli/releases)下载 Google Antigravity CLI 的推荐版本（自 0.57.0 起为 **1.6.1**）——覆盖 macOS、Linux 和 Windows 的 x64 与 ARM64——并先用 Codeg 内置的 SHA-256 摘要校验，再解压到 Codeg 的智能体缓存（`acp-binaries/antigravity-acp/<version>/`）。之后**版本**标签页会像其他捆绑二进制文件一样显示它的版本。在终端里运行 `codeg-cli agents install antigravity` 效果相同。
- **或者继续用你自己的 `agy`。** 用 [Google 的安装程序](https://antigravity.google/download)装的 CLI 会先在你的 `PATH` 上查找，再找 `~/.local/bin`，在 Windows 上还会找 `%USERPROFILE%\AppData\Local\agy\bin`——但它**只在 Codeg 自己还没有一份时**才会被使用。一旦你按下**安装**，会话和免浏览器登录运行的都是 Codeg 的那一份，即使你的 `PATH` 上有更新的 `agy`。只有你自己的 `agy` 时，**诊断**会以 *Using the system-installed agy* 通过。
- **「升级」下载 Codeg 的推荐版本**，与 OpenCode 和 Cursor 一样——它不再运行 `agy update`。**自定义安装**可以装任意版本；当 Google 发布了比推荐版本更新的版本时，**升级到未经审查的最新版本 …** 会立刻提供它；两者都不会用 Codeg 的摘要校验。→ [安装最新发布版本](/zh/guide/supported-agents#unreviewed-latest)
- **会话中不会自我更新。** 无论运行的是哪一份，Codeg 都以 `AGY_CLI_DISABLE_AUTO_UPDATE=1` 启动 Antigravity，所以会话永远不会自己更新；你在终端里运行的 `agy` 仍会自我更新。**卸载**只删除 Codeg 的那一份；当唯一的一份是你自己装的时，它会拒绝，并指出那一份的路径。
- **它把东西放在哪里。** 对话每个存成一个 SQLite 文件，位于 `~/.gemini/antigravity-cli/conversations/`；MCP 服务器在 `~/.gemini/config/mcp_config.json`——由[驾驭工程](/zh/guide/harness)管理；全局指令在 `~/.gemini/AGENTS.md`。你设置的 `GEMINI_HOME` 会挪动 `.gemini` 文件夹（`AGENTS.md` 除外）；`agy` 本身不接受这个变量，所以 Codeg 改用 `--gemini-dir` 把文件夹传给它。
- **0.50.0 之前的对话**仍在列表里，从 `antigravity-acp/conversations` 读取。打开其中一个时，Codeg 会把它复制到 CLI 的文件夹里，好让 CLI 能接着恢复它；原件留在原处。开启**包含会话内容**时，[备份](/zh/reference/settings/system#backup)会带上这两个文件夹，但不包括 Antigravity 共用的 `conversation_summaries.db`——恢复后的对话会从它自己的记录里找到所属的项目文件夹。

### 登录 {#antigravity-sign-in}

登录由 CLI 自己管理，缓存在你的系统钥匙串或它自己的文件里。除了[模型供应商](#antigravity-model-provider)，**添加接入方式**还提供这几种：

| 方式 | 需要什么 |
| ------ | ------------- |
| **登录 Google Antigravity 账号** | 你的 Google 账号，任意 Antigravity 套餐均可：免费版、付费版，或 **Gemini Enterprise** 企业方案（登录后由 CLI 让你选择）。CLI 会复用它缓存的登录 |
| **Gemini API 密钥** | 一个 Gemini Developer API 密钥，以 `GEMINI_API_KEY` 传入 |
| **Gemini Enterprise Agent Platform** | 即原先的 Vertex AI。要么填一个 **Google API 密钥**，要么用项目和区域配合应用默认凭据（`gcloud auth application-default login`） |

后两种合在 **Gemini API 密钥或 Agent Platform** 里。自 **0.55.0** 起，**Gemini Enterprise** 不再是单独的一种方式：它是登录后选择的一个方案，并自带项目。

你所选方式用不到的凭据会在启动时被清除，所以留在你 shell 里的 `GEMINI_API_KEY` 无法接管一个用 Google 账号运行的会话。

- **本机没有浏览器？** CLI 会打印一个 Google 链接。在任意设备上打开它——手机、笔记本都行——授权后把**授权码**粘回来。
- **登录了错误的账号？** 可以把另一个账号[添加](/zh/guide/connections#add-a-connection)成第二个接入方式，也可以打开现有的那个，点**退出登录**，再重新登录。

### 使用模型供应商 {#antigravity-model-provider}

自 **0.50.1** 起，Antigravity 可以使用[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)，不必再登录 Google 账号：**添加接入方式** → **使用 API 密钥**。它需要一个 **OpenAI Chat Completions** 或 **Gemini** 端点；供应商两者都有时，在接入方式的详情里用**接口格式**选其一，默认是 OpenAI Chat Completions——Gemini 格式下 Antigravity 会带上 Vertex 风格的 `labels` 字段，多数 Gemini 兼容网关会拒绝。之后会话的模型列表和每个回合都发到那个端点，供应商的 key 以 Bearer 令牌发送，不会传任何 Google 凭据。

**推理级别。** 网关列出的都是不带级别的模型 id，而 Antigravity 只对以级别变体列出的模型提供推理级别。所以接入方式的**模型对应表**会列出供应商的模型（用**添加**补充任意模型），让你为每个模型勾选它支持的级别——**低**、**中**、**高**、**超高**、**最高**——以及它的**默认**级别。只要有一个模型勾了级别，会话就用这里的列表替换网关返回的列表，输入框也会提供这些级别。对于 Codeg 没有验证过的模型，会有一条提醒：Antigravity 可能把它发成 *id-high* 这样带级别的 id，而不是 id 加级别，网关可能不认。

### 权限、沙箱与遥测 {#antigravity-permissions-sandbox-and-telemetry}

**默认值**标签里有三项启动设置，都对新会话生效：

- **权限模式**——**遵循会话模式（默认）**把审批交给输入框的会话模式（CLI 上报的 *default*、*accept-edits*、*auto*、*plan*）和你的权限规则。**Turbo** 以 `agy acp --dangerously-skip-permissions` 启动：所有工具权限请求都自动批准、不再询问，但显式 deny 规则与系统黑名单仍然生效。
- **终端沙箱**（默认关）——以 `--sandbox` 启动，智能体执行的终端命令受 CLI 沙箱限制。
- **禁用遥测**（默认关）——以 `--disable-telemetry` 启动，CLI 不再上报使用遥测。

同一个标签里的**使用 AI 积分**，让 Antigravity 在个人套餐的额度用完后，接着用你账号里已有的积分。这会消耗积分，对你终端里的 `agy` 也生效。

### 在会话中 {#antigravity-in-a-session}

模型、思考级别和会话模式通过 ACP 传来，因此它们在 composer 里而不在这里。上下文圆环会实时跟着会话走；自 **0.50.0** 起，重新打开的历史按每个模型自己的窗口计算——Gemini 为 1M，Claude 为 250K，GPT-OSS 为 131,072——每条回复也重新显示它的模型。

- **从选定回复分叉。** 自 **0.54.0** 起，使用 Antigravity CLI **1.5.28** 或更高版本时，可以点回复统计行里的**从此处分叉**。如果会话曾调用子智能体，Antigravity 只支持从最新回复分叉。[从回复分叉](/zh/guide/conversations#fork-from-a-reply)
- **计划和子智能体有了自己的卡片**，自 **0.50.2** 起。Antigravity 的步骤清单显示为一张计划卡片，并实时填充[会话详情](/zh/guide/side-panel#session-details)里的**计划任务**。它启动的子智能体显示为一张 **Agent 卡片**——包括它的类型、角色、模型和任务，嵌套在里面的它自己的工具调用和思考，以及它交回的报告——点开可进入子智能体的对话，实时和重新加载后都是如此。
- **子智能体的用量计入启动它们的回合。** 自 **0.58.0** 起，它的子智能体和 swarm 任务花掉的 token 会算进父回合的用量。→ [Token 统计](/zh/guide/token-usage#what-it-counts)
- **`/usage`** 会回答这个会话的 token 用量和你的账号额度（需要 Antigravity CLI 1.5.31 或更高版本）。Antigravity 不保存这次问答，所以重新打开对话后就看不到了。
- **文件卡片会显示文件。** 读取、写入和编辑会显示文件名、内容和 diff（0.50.2）；自 **0.51.0** 起，对同一个文件的多处编辑会合成一张编辑卡片，而权限请求会把每处编辑显示为单独的一块。
- **后台工作会继续。** Antigravity 留在后台运行的命令和它的后台子智能体，会在它的回合结束后把结果报回对话，并计入 [composer 上方那一行](/zh/guide/conversations#activity-timeline)；[待办任务](/zh/guide/tasks#when-the-agent-leaves-work-running)会等它们结束。
- **`/compact` 会画出压缩分隔线**，自 **0.51.0** 起，但不带 token 数，因为 Antigravity 不记录它们——以前，一次成功的压缩会显示成一个失败的回合。另外，Antigravity 给会话起的标题现在会保留下来，而不再变回你的第一条消息。
- **失败的回合会说明。** 在 Antigravity 一侧失败的回合——配额用完、所在地区不受支持、某个 MCP 服务器无法启动——会显示为一条用 Antigravity 原话写成的*本轮失败*信息，实时和重新加载后都是如此。
- **提问只接受列出的选项。** Antigravity 的提问卡片不提供**其他**，跳过它的某个提问会结束这个回合。
- **大文件整份读取**——通过 Codeg 最大可读 16 MiB，而大多数其他智能体每次读取的上限是 2 MiB。
- **`/` 菜单里的技能。** CLI 会把它加载的技能列成自己的命令——来自 `~/.gemini/antigravity-cli/skills`、`~/.gemini/config/skills`、`~/.agents/skills`，以及项目的 `.agents/skills` 或 `.agent/skills`——而在它连接之前，菜单显示的是[驾驭工程](/zh/guide/harness) → **技能**在这些位置找到的技能。

## Kiro CLI {#kiro-cli}

Amazon 的 Kiro 智能体，**0.36.0** 新增。Codeg 不负责安装它：你用 [Kiro 自己的安装程序](https://kiro.dev/docs/getting-started/installation/)装好 `kiro-cli`，Codeg 会在你的 `PATH` 上或 `~/.local/bin` 里找到它，并启动 Kiro 自己的 ACP 服务器 `kiro-cli acp`。它的徽章写着**官方安装**，版本行显示你手上的版本——找不到时则显示*本机未找到*，并附一个**安装指南**链接。**升级**运行的是 Kiro 自己的更新程序 `kiro-cli update --non-interactive`，所以被更新的正是你终端里用的那一份；已经在运行的会话会继续用原来的构建，直到重新连接。这里没有自定义安装，也不会提供未经审查的最新版本。

**登录**是 Kiro 自己的事：点**登录**会在终端里运行 `kiro-cli login`，你自己登录过的也算。打不开浏览器的服务器或容器，可以[使用 API 密钥](/zh/guide/authentication#connect-with-an-api-key)；它以 `KIRO_API_KEY` 传入，并保存在 Codeg 的数据库里。**默认值**标签里有**权限模式**：

- **运行工具前询问（默认）**——每个需要批准的工具调用都会先交给你，shell 命令和文件写入都在其中；只读工具不经询问直接运行。
- **信任所有工具（--trust-all-tools）**——会话带着这个参数启动，什么都不会再问。它对新会话生效；已经打开的会话会出现*重连以应用*横条。

**在对话里**，Kiro 用它自己的方式报告模型、agent 和推理设置，所以 Codeg 根据它报告的内容拼出这些设置项：**Model**、**Agent**——`kiro_default`、`kiro_planner`、`kiro_guide`，以及你放在 `~/.kiro/agents` 里的任何 agent——还有在模型支持时才出现的 **Thinking** 和 **Reasoning effort**。它们的名称在任何界面语言下都保持英文。`/` 菜单先列出 Kiro 自己的命令，再列出它的技能、它的 `.kiro/prompts` 和它的 MCP 提示词；与内置命令同名的提示词，或名字以 `$` 开头的提示词，都会被略去，因为 Kiro 会去运行别的东西。

**历史记录**来自 Kiro 自己的存储 `~/.kiro/sessions/cli/`，所以在 Kiro 终端里跑的会话也能[导入](/zh/guide/aggregation)。`KIRO_HOME` 可以把它挪走，它指的就是 `.kiro` 目录本身。Kiro 不记录 token 数，所以 [Token 用量](/zh/guide/token-usage)会统计它的会话，但没有 token；上下文圆环照常工作，依据的是 Kiro 报告的百分比。Codeg 核对过的那个 Kiro 版本 2.24.1 没有声明支持分叉，所以不会出现*从此处分叉*。

**MCP 服务器**写入 `~/.kiro/settings/mcp.json`——不支持 SSE——而 Kiro 自己的逐服务器设置在 Codeg 里编辑之后也会保留。→ [MCP 服务器](/zh/guide/mcp) Kiro 在技能包的矩阵里占有一列，读取 `~/.kiro/skills` 和项目里的 `.kiro/skills`。

::: info 自定义的 Kiro 已转成这个内置智能体
如果你之前从 ACP 注册表把 Kiro CLI 添加成了自定义智能体，升级到 0.36.0 时它会变成内置的这一个，并把它的对话、打开的标签页、文件夹默认值、自动化、待办任务设置、委派默认设置、标签和 composer 里的选择一并带过来。那个自定义定义已经不在了，ACP 注册表也不再把 Kiro 作为自定义智能体提供。
:::

::: warning 只设在智能体上的 `KIRO_HOME`
设在 Kiro 自己的环境变量里的 `KIRO_HOME` 会改变 Codeg 读取其历史的位置，自 **0.46.0** 起也会改变[驾驭工程](/zh/guide/harness) → **MCP** 读写的那个 MCP 文件；**技能**和**技能包**两个分区只认 Codeg 自身环境里的 `KIRO_HOME`。
:::

## ZCode {#zcode}

Z.ai 的 ZCode。Codeg 运行的是**你自己的 ZCode 应用**里的程序——[它是怎么工作的](/zh/guide/supported-agents#zcode)。它需要两样 Codeg 不负责安装的东西：**官方 ZCode 4.2.1** 或更高版本，已登录或配置了 Coding Plan 密钥；以及能加载 `node:sqlite` 的 **Node.js 22.16** 或更高版本（不能用 Bun 代替）。ZCode 会自己更新。

**查找 ZCode。** Codeg 先找桌面应用自己的入口——Windows 上是 `%LOCALAPPDATA%\Programs\ZCode\resources\glm\zcode.cjs`（为所有用户安装的 ZCode 还会找 `%ProgramFiles%\ZCode\resources\glm\zcode.cjs`，然后是 Windows 卸载注册表里记录的位置），macOS 上在 `ZCode.app` 内部，Linux 上在 `/opt/ZCode` 或 `/usr/share/zcode` 下，还有 Arch 的 `zcode-bin` 包安装到的 `/usr/lib/zcode`——然后再找你 `PATH` 上的 `zcode`。至于 Node，它会逐个尝试能找到的每一个，先是你的 `PATH`，再是常见的版本管理器，并采用第一个版本在 22.16 或以上、且能加载 `node:sqlite` 的，所以排在你 `PATH` 前面的旧版 Node 不会挡住更新的那个。自动检测失败时，在 ZCode 的**环境变量**里设置 **`ZCODE_BIN`**（ZCode 的 `zcode.cjs` 入口）或 **`ZCODE_NODE`**——取值为绝对路径或你 `PATH` 上的命令名；相对路径会被拒绝，而你设的值会原样使用，不会被换成猜测的结果。预检里的 **Official ZCode runtime** 一行会显示找到了什么。

**用什么运行。** ZCode 使用它的应用里已经设置好的：你在那里的登录，或在它的模型供应商设置里添加的 **GLM Coding Plan API 密钥**（**Use API key**）。也可以让它用你的任意一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)运行：**添加接入方式** → **使用 API 密钥**，你的 ZCode 应用保持不变。在服务器上，应用的登录状态可能读不到，请使用密钥。

**在对话里**，模型、思考程度和模式都是 ZCode 提供的那些。你可以[在它工作时发消息](/zh/guide/conversations#talk-to-an-agent-mid-turn)、从任意一条回复分叉，也可以[编辑并重新发送消息](/zh/guide/conversations#edit-and-resend)，需要的话把文件一起还原。子智能体和后台命令会显示进度。`/goal` 加上目标，ZCode 就会一直做到达成为止；`/goal pause`、`/goal resume` 和 `/goal clear` 用来控制它，停止一个回合也会暂停目标。计划模式下不能设置目标。套餐额度用完时，对话会告诉你什么时候恢复。→ [用完的时候](/zh/guide/connections#when-one-runs-out)

**图片和 PDF** 可以粘贴、拖放或上传。

**技能**：你为 ZCode 创建或启用的技能放在 `~/.zcode/skills`，ZCode 会先读它、再读共享的 `~/.agents/skills`；文件夹的技能放在该文件夹的 `.zcode/skills`。ZCode 在技能包和[驾驭工程](/zh/guide/harness)的**技能**分区里都占有一列，后者的**按智能体**视图还会列出 ZCode 从文件夹的 `.agents/skills` 加载的技能，以及在 Git 仓库里从每一级父文件夹（直到仓库根目录）的这两个文件夹加载的技能，并在它们原来的位置编辑。`ZCODE_HOME` 不会移动其中任何一个。

**历史。** ZCode 应用和它终端里的对话可以[导入](/zh/guide/aggregation)。你在 Codeg 还使用社区桥接器时开始的对话仍然可以阅读，也能继续。你自己作为[自定义智能体](/zh/guide/custom-agents)配置的 ZCode 仍是一个独立的智能体，有它自己的历史。

**MCP 服务器。** ZCode 只接受 **stdio** 服务器。Codeg 把它们记在自己的一份记录里，在会话开始时递过去。

## TRAE CLI {#trae-cli}

字节跳动的 TRAE CLI 2.0，**0.37.0** 新增，仅向 TRAE 企业版旗舰版套餐的客户开放。和 Kiro CLI 一样，Codeg 不负责安装它：你用 [TRAE 自己的安装程序](https://docs.trae.cn/cli_get-started-with-trae-cli-2)装好 `traecli`，Codeg 会在你的 `PATH` 上（Windows 安装程序就把它放在那里）或 `~/.local/bin` 里找到它，并启动 `traecli acp serve`。徽章写着**官方安装**，**升级**运行 `traecli update`，如果你本来就是最新版也会告诉你；这里同样没有自定义安装，也不会提供未经审查的最新版本。

有两种运行方式：

- **登录**会在终端里运行 `traecli login`，用企业 SSO 登录。你自己登录过的也算。
- **使用 API 密钥**填的是**个人访问令牌**，用于打不开浏览器的服务器或 Docker 部署。TRAE CLI 自己不会读取这个令牌，所以 Codeg 会在每次启动会话时用它登录；设在 Codeg 自身环境里的 `TRAECLI_PERSONAL_ACCESS_TOKEN` 效果相同。如果这次登录失败，Codeg 仍会尝试用 `traecli login` 留下的登录状态打开会话，前提是那份登录仍然有效。
  如果你的组织在自有域名上部署 TRAE，把它的地址和令牌一起填上；它以 `TRAECLI_HOST` 传入。

模型、模式和推理强度不在设置里：它们由 TRAE CLI 报告，所以在 composer 的智能体设置按钮里。

**Max Mode。** 自 **0.56.0** 起，对于有长上下文版本的模型，composer 的智能体设置里会多出一个 **Max mode** 开关，把窗口从 200K 换成 1M token。如果长上下文版本不支持你选的推理强度，会改用它支持的最接近的一档。TRAE CLI 0.225.0 及以后的版本自带上下文窗口设置，会取而代之；你保存过的 Max mode 选择会沿用到那里。

TRAE CLI 自己完成文件读写和命令执行。它的 **MCP 服务器**写入 `~/.trae/traecli.toml` 的 `[mcp_servers]` 下——不支持 SSE——技能则写入 `~/.trae/skills`，这个文件夹与 TRAE IDE 共用。`TRAE_HOME` 会把两者一起挪走。设在 TRAE CLI 自己的环境变量里时，自 **0.46.0** 起它也会挪动[驾驭工程](/zh/guide/harness) → **MCP** 读写的那个文件；**技能**和**技能包**两个分区只认 Codeg 自身环境里的 `TRAE_HOME`。它的历史由 Codeg 自己记录，所以里面只有你在 Codeg 里运行的对话，TRAE CLI 自己终端里的会话暂时还无法导入。到目前为止它只在 macOS 上测试过，Docker 镜像里也不包含 `traecli`。

## Command Code {#command-code}

Command Code 的终端编程智能体，**0.37.0** 新增。它是一个普通的 npm 智能体——在设置 → 智能体里点**安装**就能装好，需要 **Node.js 22** 或更高版本——你自己用 `npm i -g command-code` 装的那一份也会被识别。Codeg 总是以 `command-code` 启动它，从不使用它的短名 `cmd`，因为在 Windows 上那是系统 shell。

有两种运行方式：

- **登录**会在终端里运行 `command-code login`。你自己登录过的也算。
- **使用 API 密钥**用于打不开浏览器的机器。它以 `COMMAND_CODE_API_KEY` 传入。设在 Codeg 自身环境里的密钥同样有效。

模型、模式和推理强度来自 Command Code，位于 composer 的智能体设置按钮里——而那里的模型列表是 **Command Code 自己的模型目录**：你自己添加到 Command Code 的模型在 Codeg 里选不到。它的提问会以权限卡片的形式到达，每个答案对应一个选项。

它的 **MCP 服务器**写入 `~/.commandcode/mcp.json`——不支持 SSE——技能写入 `~/.commandcode/skills`。它的历史由 Codeg 自己记录，所以 Command Code 自己终端里的会话暂时还无法导入；Command Code 也没有声明支持分叉，所以不会出现*从此处分叉*。到目前为止它只在 macOS 上测试过。

**回复里的广告。** 从 **1.100.4**（Codeg **0.62.1** 推荐的版本）起，Command Code 可能会在回复之后发来一条广告。广告来自 Command Code 自己的服务，没有提供关闭的选项，而且和普通回复的文字没有区别，所以 Codeg 无法识别，也无法去掉。

## MiniMax Code {#minimax-code}

**0.41.1** 新增 MiniMax 原生编程智能体，通过 **`mcode acp`** 运行。请在运行 Codeg 的机器上使用 [MiniMax Code 官方安装程序](https://github.com/MiniMax-AI/minimax-code#quick-start)安装；服务器需要在服务器本机安装。Codeg 先在自己的 `PATH` 上查找 `mcode`，再检查 macOS/Linux 的 `~/.minimax-code/bin` 或 Windows 的 `%USERPROFILE%\.minimax-code`。安装后若仍找不到命令，请重启 Codeg，让它获取更新后的环境。

中国大陆订阅账户请在同一台机器上登录：

```sh
mcode login
```

全球账户使用：

```sh
mcode login --region global
```

已经在 MiniMax Code 中配置的自带密钥供应商无需另行登录 MiniMax。请通过 MiniMax Code 自己的 provider 命令或 `/provider` 配置，Codeg 会沿用当前选中的供应商和凭据。之后在**设置 → 智能体**启用 MiniMax Code，并为对话选择它。

模型、运行模式和权限选项由已安装的 `mcode` 通过 ACP 报告。自 **0.42.2** 起，它向你提出的问题会显示为可交互的提问卡片，并带有每个选项的说明，而不再是原始 JSON。图片支持取决于智能体声明的能力与所选模型。Codeg 会以会话覆盖项传入分配的 MCP 服务器和协作工具，支持[多智能体委派](/zh/guide/multi-agent)，并保留 MiniMax 原有的 MCP 与凭据文件。

Codeg 会记录在这里启动的对话，**不导入 MiniMax Code 原生历史**。技能与 CLI 升级仍通过 MiniMax Code 自身管理，因此 Codeg 的技能包矩阵和技能编辑器暂不提供 MiniMax 一列。已有的自定义 `mcode` 注册项仍然独立保留。目前经过认证流程的端到端验证使用 macOS 上的本地测试供应商，未覆盖真实 MiniMax 账户、Windows 和 Linux。

## GitHub Copilot {#github-copilot}

GitHub 的编程智能体，即 Copilot CLI，自 **0.61.0** 起内置。它是一个普通的 npm 智能体：在设置 → 智能体里点**安装**即可，需要 **Node.js 20.6** 或更高版本。你自己用 `npm i -g @github/copilot` 安装的那份也能识别。在 Codeg 里它自带的更新是关掉的，新版本由设置 → 智能体里的**升级**带来。

有两种运行方式：

- **登录**会在终端里运行 `copilot login`，使用你的 Copilot 订阅。可以再添加别的账号，每个账号有自己的文件夹。新加的账号不会读取你环境里的 `COPILOT_GITHUB_TOKEN`、`GH_TOKEN` 和 `GITHUB_TOKEN`，否则 Copilot 会用那个令牌，而不是这个账号；它的会话里的 `gh` 用自己的登录。
- **使用 API 密钥**让它用你的任意一个[模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)运行，只支持 Gemini 格式的除外。模型在那里选：Copilot 不会向供应商查询它有哪些模型。

它的模式有 **Agent**、**Plan** 和 **Autopilot**。你可以[在回合进行中给它发消息](/zh/guide/conversations#talk-to-an-agent-mid-turn)；它留在后台的工作完成后，它会自己接着做。分叉只能从它最新的回复开始，不能编辑消息。

你在终端里的 Copilot 对话可以[导入](/zh/guide/aggregation)，连同 token 用量。它的 **MCP 服务器**在 `~/.copilot/mcp-config.json`，指令在 `~/.copilot/copilot-instructions.md`，技能在 `~/.copilot/skills`，都与你的终端共用。`COPILOT_HOME` 可以移动这个文件夹。

如果你之前把 Copilot CLI 添加为[自定义智能体](/zh/guide/custom-agents)，那一个会保持不变，内置的这个一开始是关闭的。

## 后续步骤 {#next-steps}

- [**支持的智能体**](/zh/guide/supported-agents)——完整名单、每个智能体跑在什么之上，以及各自把会话存在哪里。
- [**接入方式**](/zh/guide/connections)——智能体用什么运行，以及用完时怎么办。
- [**认证与模型**](/zh/guide/authentication)——登录、API 密钥、模型供应商，以及如何选择模型。
- [**使用智能体**](/zh/guide/agents)——启用一个智能体、运行它的预检，并开启一个会话。
- [**自定义智能体**](/zh/guide/custom-agents)——注册一个不在名单上的 ACP 智能体。
