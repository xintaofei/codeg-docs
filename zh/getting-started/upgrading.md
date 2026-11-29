---
title: 升级 Codeg
description: 了解 Codeg 0.50.1 及 0.43.0 以来各版本的新功能、兼容性说明、桌面版与服务器的更新方式，以及数据备份和恢复步骤。
---

# 升级 Codeg

**Codeg 0.50.1** 按 API 格式配置模型供应商，一个供应商可以同时给多个智能体使用；Google Antigravity 可以使用你自己的模型供应商；重新排队的待办可以继续它被取消的会话。在它之前的 **0.50.0** 把 Antigravity 改为运行你安装的 Antigravity CLI，会话中的文件引用可以用默认应用打开，个人助手的动态面板按「轮到谁动」重新分组，助手在 forge 上合并、评论或修复之前也会先问你。再往前是推出个人助手（Beta）的 **0.49.0**，以及 0.43.0 之后的各个版本。本页介绍新版变化和已有安装的升级步骤。首次安装请看[下载与安装](/zh/getting-started/installation)。

::: warning 从 0.50.0 或更早版本升级前请先备份
**0.50.1** 为模型供应商新增了一项数据库迁移，**0.50.0** 为拉取请求看护新增了一项，**0.49.0** 为个人助手新增了三项，**0.48.0** 和 **0.46.0** 也各新增过一项。**0.50.0 无法使用 0.50.1 打开过的数据启动**，**0.49.0 无法使用 0.50.0 或更高版本打开过的数据启动**，**0.48.1 及更早版本无法使用 0.49.0 或更高版本打开过的数据启动**，**0.47.0 及更早版本无法使用 0.48.0 或更高版本打开过的数据启动**，**0.45.0 及更早版本也无法使用 0.46.0 或更高版本打开过的数据启动**。服务器的**回滚**按钮和重新安装旧版桌面应用只会恢复程序，不会撤销数据库迁移。如果之后可能需要降级，请在**新版首次启动前**保存完整数据目录的副本。由带有更新迁移的版本制作的 `.codegbak` 备份，旧版本同样无法恢复。此前从 0.43.0 退回 0.42.3、从 0.42.1 退回 0.42.0、从 0.41.1 退回 0.40.0、从 0.40.0 退回 0.39.0、从 0.39.0 退回 0.38.0 时，也需要恢复对应版本的数据。
:::

## 0.50.1 有哪些变化 {#whats-new-in-0-50-1}

- **按 API 格式配置模型供应商。** 一个供应商现在只有一个密钥，并为它支持的每种格式——**Anthropic Messages**、**OpenAI Chat Completions**、**OpenAI Responses**、**Gemini**——各填一个 Base URL；任何支持其中某种格式的智能体都能使用它：Claude Code、Codex、Gemini、Google Antigravity 和 DeepSeek Harness。对话框内置 15 个厂商模板，模型设置放在各个智能体上。已有的供应商和绑定会在升级时自动转换。→ [保存并复用模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)
- **Antigravity 使用你自己的模型供应商**，通过它的 OpenAI Chat 或 Gemini 端点，不必再登录 Google 账号，每个模型提供哪些推理级别由你来声明。→ [使用模型供应商](/zh/guide/agent-setup#antigravity-model-provider)
- **重新排队默认继续被取消的会话**，也可以在新会话中重新开始；重试、追加和重新排队不会再打断任务会话里仍在进行的回合，会使用任务最新编辑的内容，原会话被删除时会改为新建会话。→ [待办任务](/zh/guide/tasks)
- **助手会话**向上滚动时会自动加载更早的消息，**等你批准**卡片可以忽略，卡片和晨报里的长列表先显示前三条，动态面板的分组也有了图标。→ [个人助手](/zh/guide/assistants)

完整变化见 [0.50.1 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.50.1)。

### 从 0.49 升级 {#whats-new-in-0-50-0}

**0.50.0** 带来了：

- **Antigravity 改为运行你安装的 Antigravity CLI**（`agy acp`），可以粘贴验证码完成不需要浏览器的 Google 登录，用 **Turbo** 跳过权限确认，还可以开关它的终端沙箱和遥测。之前的 Antigravity 对话仍然可以打开。→ [Google Antigravity](/zh/guide/agent-setup#google-antigravity)
- **用默认应用打开文件引用**（桌面版），在它的右键菜单里。程序和脚本会被拒绝，所以一个链接无法一键运行代码。→ [对话](/zh/guide/conversations)
- **助手在 forge 上动手前会先问你。** 现在默认情况下，助手在合并、关闭、评论或修复它看护的拉取请求之前都会先征求你的同意；你已经保存的设置保持不变。→ [助手会自行做的事](/zh/guide/assistants)
- **按「轮到谁动」分组的动态面板**——**等你处理**、**进行中**、**在盯**、**例程与提醒**、**今天完成**——重试、合并、授权、提问和计划都能在行内处理，条目可以**忽略**，拉取请求的看护也会报告健康状态。→ [让你随时了解进展](/zh/guide/assistants#keeping-you-up-to-date)
- **打断一个回合不会再停掉它委派出去的子智能体**，主导智能体之后会继续收取它们的结果。→ [多智能体协作](/zh/guide/multi-agent)
- **Token 统计补上了之前漏算的部分**：各智能体的子智能体、工作流智能体、上下文压缩和摘要，而分叉会话不会再为复制过来的历史重复计费。下次同步时会重新统计历史。→ [Token 用量](/zh/guide/token-usage)

此外：助手的输入框会保留草稿，一次扫描的建议合成一张卡片，工作区标签页只显示工作卡片，设置工作区背景时对话卡片改为半透明（**助手强调色**设置已移除），Markdown 图片可以打开原尺寸预览，宽表格在卡片内横向滚动，以及 OpenCode 2.4.2、Cline 3.0.76、Kimi Code 2.8.1、Qoder 1.1.100、ZCode 0.96.4 和 Command Code 1.93.5。完整变化见 [0.50.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.50.0)。

### 从 0.48 或更早版本升级 {#whats-new-in-0-49-0}

**0.49.0** 带来了：

- **个人助手（Beta）。** 一个主助手和若干属于你自己的工作助手，位于侧边栏顶部的**助手**分区。每个助手都有一个负责思考的智能体和一个负责干活的智能体，还有头像和人设；你可以和它聊天，在任何地方 @ 提及它（除非它被隐藏，或者它干活的智能体被关闭），让它分派工作、跟进、核查，并随时向你汇报。主助手设置好之后，助手默认会自行行动——自 0.50.0 起，合并和其他 forge 操作会等你批准——所以开始之前，请先了解它们会做哪些事。→ [个人助手](/zh/guide/assistants)
- **原来的助手变成了工作助手。** 0.49.0 之前位于**设置 → 协作**下的委派预设已被转换，那里的**助手**标签页也已移除。→ [从 0.48 或更早版本升级](/zh/guide/assistants#upgrading-from-0-48-or-earlier)
- **在 Claude Code 和 Codex 中编辑并重发消息**：对话会从那一点重新继续。→ [编辑并重发](/zh/guide/conversations#edit-and-resend)
- **在旁边就某段话提问。** 选中文本并选择**提问**，就能就它写一个问题；发送之后会在对话旁边打开一个抽屉，并在侧边栏中归在该对话之下。→ [就某段话提问](/zh/guide/conversations#ask-conversations)
- **看清哪些会话在等你。** 对话在等你授权、回答或确认计划时——包括它的子智能体在等你时——会显示一只紫色的手。→ [侧边栏](/zh/guide/workspace#folders-and-the-sidebar)
- **更扁平的会话详情**：新增属性块，消息行展开时不再跳动，并列出提问会话和核查会话。→ [会话详情](/zh/guide/side-panel#session-details)
- **智能体设置面板**改为一列选项卡片，**保存**按钮始终可见；Codex 还可以隐藏它的开发中功能警告。→ [各智能体配置](/zh/guide/agent-setup)

完整变化见 [0.49.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.49.0)。

### 从 0.43.0 升级 {#coming-from-0-43-0}

- **驾驭工程**（0.46.0）取代了设置中的 **MCP**、**技能**和**技能包**页面，成为工作区里的一个页面：所有智能体的 MCP 服务器集中在一个列表里，还有你的技能、精选技能包，以及用来安装扩展的 SRN Harness 目录**发现**。自 0.48.0 起，它还能把 superpowers 等**插件**安装到 Claude Code、Codex 和 OpenCode。设置在桌面端精简为十四个页面（浏览器中为十三个，因为没有 Web 服务），旧地址不会重定向。→ [驾驭工程](/zh/guide/harness)
- **SRN 账号**（0.46.0）位于状态栏左下角，快捷操作现在都放在它的菜单里。登录是可选的。→ [你的 SRN 账号](/zh/guide/workspace#your-srn-account-and-the-menu-beside-it)
- **每个对话保留自己的模型、推理强度和模式**（0.48.0），待办也会保留创建时的智能体和设置，并在同一个对话中重新运行。→ [开启会话](/zh/guide/conversations#start-a-session-—-the-composer)
- **待办会等待后台工作**（0.45.0）：只要 Claude Code、Grok 或原生 Antigravity 仍有命令或子智能体在运行，或者任何智能体还有未了结的权限请求或 Codeg 委派，这次运行就会保持打开，期间可以选择**停止等待**，默认最多等一个小时。→ [当智能体留下了仍在运行的工作](/zh/guide/tasks#when-the-agent-leaves-work-running)
- **随拉取请求一起交付未提交的改动**（0.44.0），可以从文件列表中挑选，并编辑提交信息。→ [待办任务](/zh/guide/tasks)
- **配置同步包含外观设置**（0.45.0），也不再覆盖一份它不认得的快照，比如另一台机器上传的更新快照。→ [配置同步](/zh/reference/settings/system#configuration-sync)
- **最近分区按时间分组**（0.48.1），待办可以按最后更新时间筛选（0.46.0），Token 用量默认显示最近 24 小时，并提供按小时的图表（0.46.0）。→ [工作区](/zh/guide/workspace)、[Token 用量](/zh/guide/token-usage)
- **发送按钮旁的灯泡**会填入智能体建议的回复（0.46.0），方便在触屏上使用。→ [让智能体建议下一条提示词](/zh/guide/conversations#let-claude-code-suggest-the-next-prompt)

此外还有分布在多个版本中的改动：Claude Code 的一小时提示缓存开关、DeepSeek Harness 改用 Anthropic 兼容端点并支持 pi-ai 供应商路由、Codex 的 GPT-6.2 模型、Antigravity 的后台命令，以及关闭对话后保留的内存更少。详见 [0.44.0](https://github.com/spacering-net/codeg/releases/tag/v0.44.0) 到 [0.48.1](https://github.com/spacering-net/codeg/releases/tag/v0.48.1) 的发布说明。

### 兼容性检查 {#compatibility-checks}

- **Antigravity 需要 Antigravity CLI**（自 0.50.0 起）。Codeg 不再下载 Antigravity：请用 Google 的安装程序安装 `agy`，**升级**会运行 `agy update`。无法安装自定义版本，Codeg 也不再写入 Antigravity 的 `settings.json`——登录由 CLI 负责，缓存一次后复用。→ [Google Antigravity](/zh/guide/agent-setup#google-antigravity)
- **配置同步写出格式 2**（自 0.50.1 起）。0.50.0 及更早版本会拒绝这类快照，所以共用同一份快照的每台机器都要升级；旧快照仍然可以导入。→ [配置同步](/zh/reference/settings/system#configuration-sync)
- **助手在 forge 上动手前会先问你**（自 0.50.0 起）——合并、关 issue、评论，以及修复被看护 PR 的检查失败或冲突——除非你保存过这些设置。想让全绿的拉取请求重新自行合并，把**合并 PR** 设为**检查全绿时直接合并**。→ [助手偏好设置](/zh/guide/assistant-preferences#dispatch-automation)
- **停止不再停掉委派出去的子智能体**（自 0.50.0 起）：打断主导智能体时，它们会继续运行。主导智能体可以用 `cancel_delegation` 取消其中某一个。→ [多智能体协作](/zh/guide/multi-agent)
- **Claude Code 新会话默认以 Auto 模式启动**（自 0.42.1 起），除非你选过其他模式或设置了 `permissions.defaultMode`。如果 API 网关无法响应 Auto 的检查，本该由 Auto 审查的命令会在没有权限卡片的情况下被拒绝；请切换到 **Manual**。不应修改文件的命令行审查需要加上 `--mode default`。→ [Claude Code](/zh/guide/agent-setup#claude-code)
- **OpenCode 要求 2.0 及以上版本**；Codeg 推荐 **2.4.2**。OpenCode 2 不支持 **SSE** MCP 服务器——请将服务器改用 streamable HTTP，或不要为它分配 OpenCode。它的 `/goal`、`/init` 和 `/review` 命令仍不显示进度。→ [OpenCode](/zh/guide/agent-setup#opencode)
- **Hermes 0.23** 在挂载了 Codeg 的 MCP 服务器时，无法连接它自己 `config.yaml` 中的 MCP 服务器；在部分系统上，断开一个 Hermes 对话可能会中断其他对话。→ [Hermes](/zh/guide/agent-setup#hermes)
- **ZCode 3.18 及以上版本**会加密存储凭据，只有 0.84.2 或更高版本的桥接器（Codeg 0.43.0 及以后）才能读取；使用旧版桥接器时，依赖这些迁移过来的凭据的回合会失败。→ [ZCode](/zh/guide/agent-setup#zcode)
- **DeepSeek Harness 自 0.45.0 起使用 Anthropic Messages API**，因此只提供 OpenAI 风格 chat completions 的自定义 `DEEPSEEK_BASE_URL` 网关会停止工作。请把它指向一个提供 DeepSeek Anthropic 兼容 API 的端点，或者在设置面板里清空该字段以使用官方端点；如果 Codeg 启动时的环境里也设置了 `DEEPSEEK_BASE_URL`，还要在那里取消设置（设为空值的变量不会回退到官方端点）。用 `deepseek-acp --setup` 保存的密钥现在优先于设置面板里的密钥。→ [端点与密钥](/zh/guide/agent-setup#deepseek-harness-endpoint-and-key)
- **Qoder 的子智能体自 0.49.0 起在前台运行**，因此它们会在启动它们的那一轮之内汇报；除非你在 Qoder 的**环境变量**里设置 `QODER_ENABLE_AGENT_SESSIONS=1`，否则 `/subtask` 和后台分叉都处于关闭状态。→ [Qoder](/zh/guide/agent-setup#qoder)

### 从 0.42 或更早版本升级 {#whats-new-in-0-43-0}

**0.43.0** 带来了：

- **在文件夹之间移动对话。** 右键点击对话并选择**移动到**，或在**会话管理**中一次移动多个。历史、标签和已打开的标签页会一起迁移；属于某个待办、或智能体正在处理的对话会留在原处。→ [移动对话](/zh/guide/workspace#move-a-conversation-to-another-folder)
- **看清还有哪些工作在运行。** composer 上方的一行会统计后台任务、子智能体和委派，包括回复结束后仍在继续的工作；点击即可打开、跟进或停止它们。它取代了原先位于对话记录上方的那一栏。→ [后台工作](/zh/guide/conversations#activity-timeline)
- **重新设计的会话详情。** **消息导航**把正在运行的消息放在最前面，并带有实时计时；每条消息的子智能体和改动文件分组显示，各自附带 diff。*扩展 ID* 现在改名为**会话索引**。→ [会话详情](/zh/guide/side-panel#session-details)
- **从状态栏启动和停止桌面应用的 Web 服务**，并可选择**仅本机**，让它不暴露到网络上，而是放在反向代理或 Tailscale Serve 之后。→ [Web 服务](/zh/reference/settings/web-service#listen-on)
- **拉取请求上的 CI 状态。** 列表行会显示检查是否通过，GitHub 和 Gitea 上还会显示数量；来自 fork 的 GitHub 拉取请求被挂起的工作流可以直接在面板中批准。→ [CI 状态一览](/zh/guide/repository#ci-at-a-glance)
- **由智能体起草回帖到 Issue 的内容。** 开启评论后，回帖的评论可以包含一段由智能体起草的回复——你在验收任务时审阅和编辑它——还可以附上可选的 Codeg 页脚。→ [回帖的那条评论](/zh/guide/repository#the-comment-that-goes-back)
- **智能体会给它创建的待办附上文件**，例如截图和日志。→ [让智能体替你写一个](/zh/guide/automations#let-an-agent-write-one)

Codex 的子智能体步骤会以时间线行的形式展开，并链接到子对话；Codex MCP 截图可在聊天中预览；提问卡片会显示完整的问题文本和选项说明。文件搜索能以更少的内存让已打开项目的结果保持最新，长会话整体占用的内存也更少。完整变化见 [0.43.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.43.0)。

### 从 0.41 或更早版本升级 {#coming-from-0-41-1}

- **CNB 加入代码托管平台**（0.42.0）：通过新的 **CNB 账号**卡片，支持 Issue、合并请求、按计划自动处理，以及交付为合并请求。→ [仓库面板](/zh/guide/repository)
- **把多个 Issue 作为一个任务处理**（0.42.1），交付为一个拉取请求，并关闭你选中的 Issue。→ [多个 Issue](/zh/guide/repository#handle-several-issues-as-one-task)
- **在智能体的设置面板中编辑它的全局指令**（0.42.0）——`CLAUDE.md`、`AGENTS.md` 及其对应文件，覆盖十六个智能体。→ [系统指令](/zh/guide/agents#system-instructions)
- **回应等待中的任务**（0.42.0）：等待权限、回答或计划审批的任务会以**去回应**为首要操作，你答复后它会自动继续。→ [当任务需要你时](/zh/guide/tasks#when-a-task-needs-you)
- **Codex 支持回合中途发消息，并会建议下一条提示词**（0.41.3），与 Claude Code 一样。→ [在智能体工作时插话](/zh/guide/conversations#talk-to-an-agent-mid-turn)
- **更安静的通知**（0.42.0）：**仅顶层会话**会让委派子会话的完成和错误不再发到聊天渠道和 Webhook，Webhook 载荷也会写明对话和智能体。→ [聊天渠道](/zh/guide/chat-channels#approve-and-follow-along)
- **关闭标签页后后台工作仍会继续**（0.42.1）：关闭或切换窗格、刷新网页，都不会再停止后台命令、Remote Control 或正在运行的子智能体。

此外还有：Claude Code 的思考摘要开关和 Fable 5.2、行内 `$…$` 数学公式、桌面版按路径粘贴复制的文件、ZCode 的 Coding Plan API Key 与 `/rename`、OpenCode 按百分比设置的压缩预留、最大 64 MB 的工作区背景，以及会加载你的 profile 的 PowerShell 终端。详见 [0.41.2](https://github.com/spacering-net/codeg/releases/tag/v0.41.2) 到 [0.42.3](https://github.com/spacering-net/codeg/releases/tag/v0.42.3) 的发布说明。

### 从 0.40 或更早版本升级 {#whats-new-in-0-41-1}

[0.41.1 版本](https://github.com/spacering-net/codeg/releases/tag/v0.41.1)新增了[标签页跟随文件夹](/zh/guide/workspace#tabs-follow-folder)、[回复中的 HTML 预览](/zh/guide/conversations#html-previews-in-replies)、[MiniMax Code](/zh/guide/agent-setup#minimax-code)、[从供应商获取的模型列表](/zh/guide/authentication#fetch-models-from-your-provider)、将[任何待验收任务交付为拉取请求](/zh/guide/tasks#deliver-as-a-pull-request)，以及在设置中管理 ZCode 技能。它还将 OpenCode 升级到 2.0；从旧构建升级的 **macOS 独立服务器**需要重新授予一次「完全磁盘访问」等隐私权限。

### 从 0.39 或更早版本升级 {#whats-new-in-0-40-0}

- **在一条时间线上跟进智能体的工作。** 思考、命令、文件查阅、编辑、计划和子智能体任务都按步骤排列。**执行过程**标题汇总步数、耗时和失败情况；点击标题可折叠中间过程，点击尚未解决的失败提示可直接跳到对应步骤。→ [执行过程时间线](/zh/guide/conversations#activity-timeline)
- **就地查看命令和文件改动。** 命令详情展示完整命令或脚本及其输出，并提供各自的复制按钮。文件编辑支持行内和左右对比、同步横向滚动，点击详情顶部的文件名可在工作区打开文件。
- **权限决定随会话保留。** 工具步骤上的**已批准一次**、**总是允许**或**已拒绝**记录在重新打开会话后仍可查看。这些记录说明当时的处理结果，后续调用仍由智能体的权限设置决定。
- **随时查看子智能体进度。** 任务行展示分配的任务、已完成步数、当前工作和最新结果；收起主回复后，仍在执行的任务也会保留。→ [观看团队工作](/zh/guide/multi-agent#watch-the-team-work)

长对话和流式回复的滚动也更加流畅。展开的思考能保留换行和列表，命令退出码显示更准确，Codex 在压缩上下文期间就会显示提示。完整变化见 [0.40.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.40.0)。

### 从 0.38 或更早版本升级 {#coming-from-0-38-or-earlier}

[0.39.0](https://github.com/spacering-net/codeg/releases/tag/v0.39.0) 还新增了[智能体生成提交信息](/zh/guide/git#generate-a-commit-message)、[在本机执行远程文件夹的常用命令](/zh/guide/workspace#run-a-saved-command)，以及 `codeg-server` 可选的[代理登录](/zh/getting-started/configuration#sign-in-through-an-identity-aware-proxy)。侧栏的**最近**分区改为按最近活动排序，每次显示十个对话。

## 升级前的准备 {#before-you-update}

1. **先结束正在执行的工作。** 等智能体回复、CLI 运行、自动化和待办任务到达合适的停止点。重启 Codeg 会结束正在运行的智能体和终端。
2. **找到这次要更新的实例的数据目录。** 如果设置过 `CODEG_DATA_DIR`，以该路径为准，否则使用下表中的默认位置。Docker 请备份挂载到 `/data` 的宿主机目录或命名卷。远程工作区请到对应服务器上备份服务器的数据。
3. **停止 Codeg 后再复制数据。** 完全退出桌面应用，或停止服务器、容器及其监督进程或服务管理器。将**整个数据目录**复制到独立位置，保留 `codeg.db` 和旁边的全部文件；副本应放在运行目录和容器之外。只复制仍在使用中的 SQLite 数据库可能遗漏最近写入的内容。
4. **另外保存项目文件和智能体历史。** Codeg 的数据目录不包含你的代码仓库，也不包含所有智能体 CLI 自己的记录。如果需要，请分别备份。停止 Codeg 前也可以导出 [`.codegbak` 备份](/zh/reference/settings/system#backup)，按需启用**包含对话内容**；如需降级版本，仍请保留停止后复制的数据目录。

| 平台 | 桌面应用 | 独立服务器 |
| --- | --- | --- |
| macOS | `~/Library/Application Support/app.codeg` | `~/Library/Application Support/codeg` |
| Linux | `~/.local/share/app.codeg` | `~/.local/share/codeg` |
| Windows | `%APPDATA%\app.codeg` | `%APPDATA%\codeg` |

表中是操作系统的默认位置；自定义系统数据路径和 `CODEG_DATA_DIR` 优先。`~/.codeg/preferences.json` 只是桌面偏好文件，**不是**主数据库。备份可能包含凭据，请妥善保管。→ [数据位置](/zh/getting-started/configuration#where-codeg-stores-its-data)

## 更新当前安装 {#update-your-installation}

| 安装方式 | 更新步骤 |
| --- | --- |
| 桌面应用 | 打开**设置 → 系统 → 软件更新**，下载后选择**重启以更新**。也可以从[下载页](/zh/getting-started/installation)安装对应平台的新版本。 |
| Linux/macOS 独立服务器 | 备份完成后，启动现有服务器，在**设置 → 软件更新**中升级，或用对应平台的[服务器压缩包](/zh/getting-started/deployment#prebuilt-binaries)替换程序。保留原来的数据目录和环境变量。 |
| Windows 独立服务器 | 停止服务器，用 Windows 服务器压缩包替换二进制程序和随附的 Web 文件，再使用原来的数据目录和环境变量启动。Windows 不支持就地自更新。 |
| Docker | 停止旧容器、备份持久数据，拉取或构建新镜像，再用相同的挂载和环境变量重建容器。只在容器内就地更新，重建后会丢失程序更新。→ [Docker](/zh/getting-started/deployment#docker) |

从 **0.39.0** 起，Windows 下载完成后也会等待你点击**重启以更新**。但**从 0.38.0 升级的这一次**仍会在下载完成后立即关闭应用并安装，因为这个步骤由更新前的版本决定。

重启后，在设置中确认版本，并重新打开一个对话检查历史是否保留。如果已打开的浏览器标签页提示客户端与服务器版本不同，请刷新页面。

## 如果需要退回旧版 {#if-you-need-to-go-back}

1. 停止新版程序及其监督进程或服务管理器。
2. 将当前数据目录另行保存，避免覆盖升级后产生的工作。
3. 将**升级前的完整副本**恢复到该实例配置的数据位置。
4. 安装或选择与副本对应的旧版程序或 Docker 镜像，再使用恢复的数据启动。

只在升级后记录的工作不会出现在旧快照中。没有升级前副本时，请继续用新版读取迁移后的数据；单独换回更早版本的程序无法让数据库恢复兼容。请勿修改 SQLite 的迁移记录来强行启动旧版。

## 下一步 {#next-steps}

- [**对话**](/zh/guide/conversations)——使用执行时间线、检查文件改动和处理权限请求。
- [**部署**](/zh/getting-started/deployment#keep-your-server-up-to-date)——服务器更新、监督进程和容器持久化。
- [**数据与同步**](/zh/reference/settings/system#backup-restore)——导出备份与恢复数据。
