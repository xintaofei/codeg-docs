---
title: 升级 Codeg
description: 了解 Codeg 0.62.1 及 0.43.0 以来各版本的新功能、兼容性说明、桌面版与服务器的更新方式，以及数据备份和恢复步骤。
---

# 升级 Codeg

最新版本是 **Codeg 0.62.1**。添加账号时可以[选择登录放在哪个文件夹](/zh/guide/connections#login-folder)，切换账号或供应商时可以[保留完整对话](/zh/guide/connections#keep-all)。从 0.62.0 起，提问和子智能体会[在对话旁边打开](/zh/guide/side-panel#beside-the-conversation)，Codex 工作时也可以[改它的设置](/zh/guide/conversations#start-a-session-—-the-composer)。从 0.61.0 起，对话可以[中途换一个智能体](/zh/guide/conversations#switch-agent)，每个智能体也有了自己的[接入方式](/zh/guide/connections)列表。自 0.54.0 以来，Codeg 还新增了[经加密中继的远程访问](/zh/guide/remote-access)、重新打造的[手机应用](/zh/guide/mobile)，以及工作区的岛屿布局。首次安装请看[下载与安装](/zh/getting-started/installation)。

::: warning 升级前请先备份
如果新版本改动了数据库，重新安装旧版本并不能还原：旧版本无法使用改动后的数据启动。服务器的**回滚**按钮也一样。

**如果之后可能要退回旧版，请在新版本第一次启动之前退出 Codeg，并复制完整的数据目录。** 数据库改动之后制作的 `.codegbak` 备份，改动之前的版本同样无法恢复。

自 0.39.0 起，以下版本改动过数据库：**0.62.1、0.62.0、0.61.0、0.57.0、0.56.0、0.54.0、0.52.0、0.51.0、0.50.1、0.50.0、0.49.0、0.48.0、0.46.0、0.43.0、0.42.1、0.41.1、0.40.0** 和 **0.39.0**。要跨过其中任何一个退回去，都需要恢复升级到它之前的副本。

从 **0.51.0 之前**的版本升级？0.51.0 还会[清空助手的工作记录](#before-you-upgrade-to-0-51-0)。
:::

## 升级到 0.51.0 之前 {#before-you-upgrade-to-0-51-0}

::: warning 0.51.0 会让助手的工作记录从头开始
0.51.0 重新设计了[个人助手](/zh/guide/assistants)派出和跟踪工作的方式。旧记录从未保存每件工作所依据的消息，因此无法迁移到新流程，0.51.0 首次启动时会清空它们：

- **会清空：** 每个助手页面上的对话和助手自己的会话、助手之间的消息、派出的工作及其验收检查、未结事项和**提醒**、计划、例程的运行历史、晨报、**拉取请求看护**、[消息核查](/zh/guide/assistants#have-the-assistant-check-a-reply)的结论、除你静音或关掉的提议卡之外的所有助手卡片、未读标记、用来学习你作息的在场记录，以及助手的历史搜索。助手从你对卡片的反应中学到的东西也会从头开始。
- **会保留：** 你的助手及其设置（包括偏好设置）、它们的工作目录——人设、规则、记忆、`USER.md` 和流程技能——你的档案、你的例程，以及你静音或关掉的提议卡。
- **看板任务会保留**，连同它们的对话，但不再和助手关联：它们现在是普通的看板任务，不再有助手的验收检查或跟进。拉取请求看护不会自己恢复：由某个看板任务交付的拉取请求，要等该任务发生变化后才会重新被看护；你曾让助手看护的拉取请求，则需要重新告诉它。
- **由事件触发的例程会被暂停**——除了项目 forge 上的新 issue 或 PR 之外，每一种事件都是如此。每个这样的例程都会显示*升级时暂停：助手的数据已清空，确认还需要后点恢复。*；在动态标签页的**例程与提醒**里，从它那一行的 **⋯** → **恢复** 重新启用，之后它只对从那时起发生的事件作出反应。定时例程照常运行。

除了在 0.51.0 首次启动之前制作的数据目录副本，没有任何办法能找回被清空的记录。
:::

## 智能体直接运行自己的程序 {#native-agents}

Codeg 以前通过单独的 npm 包（`claude-agent-acp`、`codex-acp` 和 `pi-acp`）运行 Claude Code、Codex 和 Pi，通过社区桥接器运行 ZCode。从 **0.61.0** 起，它直接运行各家厂商自己的程序，OpenCode 也是如此。同一次更新还把智能体能用的东西，包括登录、API 密钥和自定义地址，都收进了一个[接入方式](/zh/guide/connections)列表。从旧版本升级，不需要重新设置任何东西：

- **对话、登录和设置都会保留。** 对话照常打开，每个智能体继续使用自己的文件夹。
- **智能体原来用什么，现在还用什么。** 登录的订阅、自定义接口、模型供应商、密钥，各自变成一个接入方式，用法不变；第一次打开智能体的页面时，会说明一次它们去了哪里。→ [从旧版升级](/zh/guide/connections#coming-from-an-older-version)
- **使用你自己的 `claude`、`codex`、`pi` 或 `opencode`**，只要它在这台电脑上，而且版本够新：Claude Code 2.1.280、Codex 0.166.0、Pi 1.5.1 或 OpenCode 2.6.6 及以上。否则智能体会显示它需要什么，并给出安装或更新的按钮。Codeg 以前下载的 OpenCode 如果够新，会继续使用。由 Codeg 安装的副本会自动更新。→ [Codeg 使用哪一份](/zh/guide/supported-agents#which-copy)
- **ZCode 需要你自己的 ZCode 应用，4.2.1 或更高版本。** 应用会自己更新。桥接器不再使用；通过它进行的对话照常打开，也能继续。→ [ZCode](/zh/guide/agent-setup#zcode)
- **你设置过的程序路径会保留。** 智能体环境变量里的 `CLAUDE_CODE_EXECUTABLE`、`CODEX_PATH` 和 `PI_ACP_PI_COMMAND` 会变成它的设置里选定的程序。如果那个程序已经不在这台电脑上，Codeg 会自己查找。
- **保存的选择会转换过来。** Codex 的模式有了新名称——*Workspace access* 现在是 **Default**，*Auto review* 现在是 **Auto-review**——你在对话、待办任务、自动化和个人助手里选过的会一并转换。来自旧版本的备份或同步的配置也一样。→ [Codex 的模式](/zh/guide/agent-setup#codex-modes)
- **可能会询问你是否信任文件夹**：智能体第一次打开某个文件夹、而它还没有相应的回答时。→ [工作区信任](/zh/guide/workspace-trust)
- **如果你一直在用的智能体无法启动了**，工作区里会提示*有智能体需要处理*。**查看**会显示是哪一个，并给出它需要的按钮。想随时打开同一个页面，选择**欢迎与初始设置**。→ [当智能体需要处理时](/zh/guide/agents#needs-attention)
- **你没有安装、也从未用过的智能体会被关闭**，只此一次，让列表更短。需要时在**设置 → 智能体**里重新启用。

你自己全局安装的适配器包，包括 ZCode 的桥接器，不会被改动。Codeg 不再使用它们，除非你设置了[自定义智能体](/zh/guide/custom-agents)来运行其中之一，因此可以卸载。

0.61.0 会改动数据库，之后 0.60.0 无法再打开它。如果可能要退回旧版本，请先[复制数据目录](#before-you-update)。转换过的设置，Codeg 也会留一份副本，放在数据目录的 `before-sources/` 里，其中有 API 密钥。确认一切正常后，可以把它们删掉。

如果 Codeg 也运行在服务器或其他电脑上，请把那里的也一起更新。在那之前，它们没有这里介绍的新功能，例如[给对话换一个智能体](/zh/guide/conversations#switch-agent)。

## 0.62.1 有哪些变化 {#whats-new-in-0-62-1}

这个版本会改动数据库，之后 0.62.0 无法再打开它。如果可能要退回旧版本，请先[复制数据目录](#before-you-update)。

- **Codex 接着原来的会话继续**：在共用同一文件夹的账号或供应商之间切换时，不再只带最近的内容。→ [换的时候带过去什么](/zh/guide/connections#what-goes-along)
- **保留完整对话**：Claude Code、Codex 和 Pi 换到有自己文件夹的账号或供应商时可以打开。→ [保留完整对话](/zh/guide/connections#keep-all)
- **添加账号时可以选择登录放在哪个文件夹**，账号详情里也会显示。→ [登录放在哪里](/zh/guide/connections#login-folder)
- **关掉窗口，登录也会继续**，Antigravity 可以直接在 Codeg 里登录；几乎所有内置智能体都能看出是否已登录。→ [从 Codeg 登录](/zh/guide/authentication#sign-in-from-codeg)
- **Codex 的自动审查标在对应的步骤上**，不再把一条回复拆成几段。→ [Codex 的模式](/zh/guide/agent-setup#codex-modes)
- **智能体：**Antigravity 1.6.7、Cursor 2026.12.29、Qoder 1.2.9，以及 Command Code 1.100.4，它[可能会在回复里加入广告](/zh/guide/agent-setup#command-code)。

[0.62.1 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.62.1)

## 0.62.0 有哪些变化 {#whats-new-in-0-62-0}

这个版本会改动数据库，之后 0.61.0 无法再打开它。如果可能要退回旧版本，请先[复制数据目录](#before-you-update)。

- **提问和子智能体在对话旁边打开**，放在可调大小的分栏里，不再挡住对话。→ [在对话旁边阅读](/zh/guide/side-panel#beside-the-conversation)
- **Codex 工作时也可以改设置。** 选好的设置在本轮结束后、下一条消息发出前生效。→ [对话](/zh/guide/conversations#start-a-session-—-the-composer)
- **可以关闭「建议下一条消息」**，在 Codex 和 Claude Code 的**默认值**标签里。→ [让智能体建议下一条提示词](/zh/guide/conversations#let-claude-code-suggest-the-next-prompt)
- **完整文件差异**也可以在内联和并排之间切换。→ [处理文件](/zh/guide/side-panel#work-with-files-—-editor-diffs-and-previews)
- **自定义智能体：**可以选择 Codeg 告诉它自己支持哪些功能，例如它的提问还没显示就被取消时。→ [Codeg 告诉智能体自己能做什么](/zh/guide/custom-agents#client-capabilities)
- **没有安装的智能体也可以关闭**，并且默认就是关闭的。更新后，既没有安装也没有用过的内置智能体会被统一关闭一次；需要哪个，在**设置 → 智能体**里重新启用即可。→ [启用智能体](/zh/guide/agents#enable-an-agent)
- **在 macOS 上，智能体的工具要控制其他应用时，系统会先询问你。** → [智能体自己的工具控制应用时](/zh/guide/computer-use#apple-events)
- **修复：**Codex、Antigravity、Cursor 和 Pi 新增的账号无法登录，部分提问不显示卡片，安卓版 Chrome 收不到通知，以及在 Linux 上后台操作电脑时桌面崩溃。
- **智能体：**Kimi Code 2.12.0（提问合成一张表单，回复会显示模型）和 Antigravity 1.6.6。

[0.62.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.62.0)

## 0.61.0 有哪些变化 {#whats-new-in-0-61-0}

这个版本会改动数据库，之后 0.60.0 无法再打开它。如果可能要退回旧版本，请先[复制数据目录](#before-you-update)。

- **对话中途可以换一个智能体。** 它从你的下一条消息起接手，并且知道之前说过什么。→ [换一个智能体](/zh/guide/conversations#switch-agent)
- **一个智能体可以有多个账号和供应商。** 每个对话可以选用不同的一个，额度用完时怎么办也由你决定。→ [接入方式](/zh/guide/connections)
- **查找说过的话。** 按 **⌘/Ctrl K** 搜索所有对话，按 **⌘/Ctrl F** 在打开的对话里查找。→ [查找说过的话](/zh/guide/conversations#find-what-was-said)
- **Codeg 关闭或崩溃后可以接着做。** 被打断的回复会显示**继续**按钮，没发出去的消息会留在输入框上方。→ [Codeg 关闭后接着做](/zh/guide/conversations#cut-off-turn)
- **内置 GitHub Copilot。** → [GitHub Copilot](/zh/guide/agent-setup#github-copilot)
- **Claude Code、Codex、Pi、OpenCode 和 ZCode 直接运行它们自己的程序。** → [对你有什么影响](#native-agents)
- **智能体可以一次全部升级**，在**设置 → 智能体**里或从底部状态栏操作。→ [智能体](/zh/guide/agents)
- **扩展主题**可以改变整个界面，其他扩展的页面也会一起变（扩展 API 1.7）。→ [扩展主题](/zh/reference/settings/appearance#themes-from-extensions)
- **可以选择中继是否使用网络代理。** → [中继与网络代理](/zh/reference/settings/remote-access#relay-proxy)
- **失败的回复会明确显示为失败。** Webhook 会收到 `error`，`codeg-cli` 会报告 `turn_failed`；如果有脚本在等回合完成，请检查一下。→ [聊天频道](/zh/guide/chat-channels)、[命令行](/zh/guide/command-line)
- **修复：**处理合并冲突时，接受其中一方不再误删旁边的行；安卓浏览器又可以下载文件；iPhone 和 iPad 上的对话不再无法滚动。
- **智能体：**DeepSeek ACP 0.15.0、Antigravity 1.6.5、CodeBuddy 2.192.0、Cursor 2026.12.23、Grok 1.0.122、Hermes Agent 1.1.2、Kimi Code 2.11.1 和 Qoder 1.2.7。

::: tip 使用自建中继？
请把它更新到 **0.1.7**：会多出**在 Codeg App 中打开**按钮，浏览器通知也会说明对话为什么停下。→ [自建中继](/zh/guide/relay-hosting)
:::

[0.61.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.61.0)

## 0.60.0 有哪些变化 {#whats-new-in-0-60-0}

- **语音输入。** 在输入框里按下麦克风就能用说话代替打字，可以下载一次模型后在自己的电脑上识别，也可以使用云端供应商。→ [语音输入](/zh/reference/settings/voice)
- **停止与编辑：**刚发出就停止的消息可以立即编辑；编辑后重发又过早停止时，内容会放回输入框；编辑排队中的消息时，它会等你改完再发送。
- **发送和换行快捷键**在编辑已发送的消息、填写实时反馈时同样生效。→ [快捷键](/zh/reference/settings/shortcuts)
- **SpaceRing 中继**新增法兰克福地域。→ [远程访问](/zh/guide/remote-access#turn-on-the-spacering-relay)
- **修复：**点开的图片不再被暗色遮罩盖住，较宽的表格不再超出消息区域。
- **智能体：**回复因达到模型输出上限而被截断时会明确提示；Codex ACP 2.18.0、Command Code 1.100.3、Antigravity 1.6.4、Hermes Agent 1.1.0 和 Qoder 1.2.5。

::: tip 使用自建中继？
请把它更新到 **0.1.6**，经它连接的浏览器才能使用麦克风。→ [自建中继](/zh/guide/relay-hosting)
:::

[0.60.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.60.0)

## 0.59.0 有哪些变化 {#whats-new-in-0-59-0}

- 手机和浏览器**断线时只显示小巧的悬浮提示**，不再弹出全屏提示；等待期间可以继续浏览，也可以先写好下一条消息。→ [连不上时](/zh/guide/mobile#if-it-won-t-connect)
- **对话中的图片可以缩放**：双指、滚轮或双击放大，再拖动查看。→ [对话](/zh/guide/conversations)
- **扩展页面可以在后台挂起**，按扩展分别设置。除非扩展自己要求，否则默认关闭，离开页面就会立即关闭它（扩展 API 1.6）。→ [管理扩展](/zh/guide/extensions#manage-extensions)
- **岛屿间距**新增**适中**档，成为新的默认值，效果与原来的默认一致。→ [外观](/zh/reference/settings/appearance#island-spacing)
- **macOS 上 Codeg 处于前台时也会弹出通知横幅**。
- **智能体：**在 Kimi Code 工作时发送的消息会送达当前回合；Kimi Code 2.11.0、Antigravity 1.6.3、CodeBuddy 2.191.6 和 Qoder 1.2.4。

[0.59.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.59.0)

## 0.58.0 有哪些变化 {#whats-new-in-0-58-0}

- **Codeg Mobile 2.0** 登陆 iOS 和 Android，可直连也可经中继连接，需要电脑上的 Codeg 为 0.57.0 或更高版本。→ [在手机上使用 Codeg](/zh/guide/mobile)
- 新建对话时，可以**在输入框的智能体设置里选择智能体**，与模型和其他选项放在一起。→ [对话](/zh/guide/conversations)
- **每两小时检查一次更新**，打开「设置 → 系统」时也会检查；发现新版本时，状态栏会弹出一个小提示。→ [软件更新](/zh/reference/settings/system#software-update)
- **委派任务的进展更好读**：对多个任务的状态检查会合并显示，折叠的活动会完全收起其中的步骤。
- **变更、议题和拉取请求**页签在没有内容时会说明该怎么做。
- **智能体：**Claude Code 适配器 0.119.0 把旁白显示为回复文本；Antigravity 子智能体的 Token 用量计入发起它们的回合；Kimi Code 2.10.2。

[0.58.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.58.0)

## 0.57.0 有哪些变化 {#whats-new-in-0-57-0}

- **`/mobile` 触屏界面**，供手机应用以及手机和平板的浏览器使用，应用还支持推送通知。→ [在手机上使用 Codeg](/zh/guide/mobile)
- **从 SpaceRing 账号添加电脑**，不用扫码。→ [从 SpaceRing 账号添加](/zh/guide/remote-access#from-your-spacering-account)
- 桌面工作区的**岛屿布局**：各区域作为独立面板浮在背景上，间距可调。→ [外观](/zh/reference/settings/appearance)
- **新建对话页去掉了模式卡片**（代码开发、日常办公、科学研究），外观设置里对应的开关也一并移除。它们背后的技能仍在输入框的 **+** 菜单里。
- **扩展**可以从状态栏项打开弹出面板（扩展 API 1.5）。→ [扩展参考](/zh/reference/extensions/)
- **终端：**被拆成多次读取的字符不再乱码；Linux 上中键会粘贴选中的内容。
- **智能体：**Antigravity 1.6.1、OpenCode 2.6.6、Cline 3.0.77、Hermes 1.0.8、CodeBuddy 2.191.3、Grok 1.0.116、Qoder 1.2.1、ZCode 0.118.3 和 Command Code 1.100.1。

[0.57.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.57.0)

## 0.56.0 有哪些变化 {#whats-new-in-0-56-0}

- **经中继远程访问。** 通过 SpaceRing 的中继或[自建中继](/zh/guide/relay-hosting)，从任何网络访问你的 Codeg，端到端加密，不用开放端口。→ [远程访问](/zh/guide/remote-access)
- **「设置 → Web 服务」改为「远程访问」**，Web 服务本身改称**直接访问**，端口、地址和令牌都会保留。自动启动选项已取消：退出时直接访问是开着的，下次启动就会自动打开。每个浏览器现在有自己的令牌，移除其中一个不必更换共用的访问令牌。→ [远程访问设置](/zh/reference/settings/remote-access)
- **自定义智能体会遵循 Codeg 的启动设置**，例如模型和权限，前提是它运行的是 Codeg 认识的 CLI。→ [自定义智能体](/zh/guide/custom-agents)
- **TRAE CLI 的 Max Mode** 可在输入框中切换，上下文窗口为 1M。
- **macOS 修复：**关闭密码对话框后，中文等输入法不再卡在英文状态。

[0.56.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.56.0)

## 0.55.0 有哪些变化 {#whats-new-in-0-55-0}

- **聊天对话有了「文件」页签**，显示这个聊天自己的工作文件夹。→ [右侧面板](/zh/guide/side-panel)
- **Windows 上的 Codeg 服务器可以自行更新**，运行中也能回滚。→ [保持服务器更新](/zh/getting-started/deployment#keep-your-server-up-to-date)
- 回复一结束就能**编辑消息**和**从此处分叉**。
- 在文件夹选择器和服务器文件浏览器里，**可以用 `~` 表示主目录**。
- 切换扩展页面时，**最近打开的 5 个会保留各自的状态**。
- **智能体：**Codex 的默认模型改为 GPT-6.3 Astra，额度显示在[订阅额度](/zh/guide/token-usage#subscription-limits)中；Cursor 遇到尚未信任的工作区时提供**信任此文件夹**；Gemini Enterprise 改用 Google 账号登录 Antigravity；Qoder 需要 Node.js 20.9.0 或更高版本。

[0.55.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.55.0)

## 0.54.0 有哪些变化 {#whats-new-in-0-54-0}

- **扩展默认开启。** 在**驾驭工程 → 发现**浏览官方扩展，也可以从 npm、GitHub、本机目录、压缩包链接或扩展索引安装。扩展可以添加主题、面板、命令和智能体工具。在扩展详情页管理设置、查看权限和日志、检查更新。Codeg 备份包含已安装的扩展及其设置和数据。[扩展指南](/zh/guide/extensions)
- **开发自己的扩展**可以用内置的**编写扩展**技能、`codeg-cli` 模板和宿主 API 1.4。`frame` 模板自带 React 和 Codeg 的界面组件库。[扩展参考](/zh/reference/extensions/)
- **Antigravity CLI 1.5.28** 支持从选定的历史回复开始分叉会话。[从回复分叉](/zh/guide/conversations#fork-from-a-reply)
- **Claude Code 适配器 0.117.0** 会上报当前订阅账号的 5 小时、每周和各模型用量。[订阅额度](/zh/guide/token-usage#subscription-limits)
- **OpenCode 2.5.1** 会标出中断的 Code Mode 调用，将后台图片和视频任务关联到发起它们的调用，并更准确地显示带服务档位的模型的上下文用量。[OpenCode](/zh/guide/agent-setup#opencode)
- **Kimi Code 2.10.0** 要求运行智能体的机器安装 **Node.js 24.15.0 或更高版本**。[Kimi Code](/zh/guide/agent-setup#kimi-code)
- **MCP 服务器详情**会铺满列表右侧的可用空间。[MCP 服务器](/zh/guide/mcp#where-mcp-servers-are-managed)

[0.54.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.54.0)

## 0.53.0 有哪些变化 {#whats-new-in-0-53-0}

- **订阅额度**有了独立页面，可以查看套餐用量、重置时间和余额。状态栏和输入框的上下文弹窗也会显示摘要。[订阅额度](/zh/guide/token-usage#subscription-limits)
- **实时反馈（引导）**默认开启。智能体可以在委托出去的工作运行时补充指示。Antigravity CLI、Devin 和 DeepSeek 支持回合中的引导，DeepSeek 也支持编辑后重发。[在回合中与智能体交谈](/zh/guide/conversations#talk-to-an-agent-mid-turn)
- **Antigravity 遇到短暂的上游错误后会自动续跑**，每个回合最多尝试继续三次。[Google Antigravity](/zh/guide/agent-setup#antigravity-in-a-session)

[0.53.0 完整发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.53.0)

## 0.52.0 有哪些变化 {#whats-new-in-0-52-0}

- **在看板任务运行时引导它。** 对运行中的任务点**引导**，可以把更多信息或一处纠正发给智能体——在 Claude Code 和 Codex 上直接送进它的当前回合，其他智能体则作为同一会话里的下一回合——任务继续运行。如果你还在输入时任务已经往前走了，框里会改为提供继续处理、重试或重新排队，并保留你的文字。→ [运行中给它补充指示](/zh/guide/tasks#guide-it-while-it-runs)
- **助手会把你的修正转给正在运行的工作**，你在派出工作之后补充的话也会立刻送到。→ [运行中的修正](/zh/guide/assistants#corrections-while-it-runs)
- **智能体可以在交付对话框里撰写拉取请求的标题和描述**，依据的是任务、它的 issue 及其评论、它的各轮经过、提交和 diff，以及你仓库的模板。它有自己的一套设置；打开对话框时自动生成默认关闭。→ [让智能体写标题和描述](/zh/guide/tasks#let-an-agent-write-the-title-and-description)
- **合并旁边的创建 PR**：出现在待验收的看板卡片上；另外，交付对话框会一步步带你处理无法接收拉取请求的远程仓库。→ [交付为拉取请求](/zh/guide/tasks#deliver-as-a-pull-request)
- **会话详情里的向此会话提问…** 会在侧边抽屉里就整个对话提问。→ [提问与核查会话](/zh/guide/side-panel#ask-and-check-conversations)
- **重新设计了助手页面上的卡片**：一条带颜色的状态线、一排按钮和一个**更多操作**菜单，右键也能打开它；每张等你处理的卡片上都有**忽略**；回复里的文字和卡片按发生的先后排列；每个看板任务一张卡片，它的继续处理、检查和汇报以一行行的形式列在下面。部分按钮改了名：**交给助手处理**、**催促进度**、**标记完成**、**稍后提醒**、**停止执行**。→ [让你随时了解进展](/zh/guide/assistants#keeping-you-up-to-date)
- **Kimi Code** 会把它的重试显示为一条重试横幅，实时显示它自行开始的回合，并且它在忙碌时拒收的消息会被重新发送。→ [Kimi Code](/zh/guide/agent-setup#kimi-code)
- **更流畅、更轻量：** 回复逐词淡入，隐藏的对话在你回来之前停止更新，在设置好主助手之前，Codeg 会跳过助手的后台工作，安装包也更小了。

此外还修复了：你选了另一个智能体并切走之后，新对话又回到默认智能体；Windows 上 git 调用因 *os error 6* 失败，导致助手设置无法保存、任务无法合并；复制或下载含有本地图片的表格；以及对于跟随全局默认的文件夹，提交信息和拉取请求文本的设置却打开在该文件夹自己的设置上。此外还改进了：在压缩过的 Claude Code 对话里编辑消息，以及在 OpenCode 全局配置文件夹中打开的 OpenCode 会话所列出的技能。内置智能体：claude-agent-acp 0.115.0、Antigravity 1.5.25、OpenCode 2.4.5、CodeBuddy 2.189.0、Kimi Code 2.9.0、Grok 1.0.104、Qoder 1.1.106、ZCode bridge 0.105.0 和 Command Code 1.95.0。完整变化见 [0.52.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.52.0)。

### 从 0.51.0 升级 {#whats-new-in-0-51-1}

**0.51.1** 带来了：

- **助手消息里的文件和网页链接会在对话旁边的抽屉里打开**，链接文件的右键菜单与产出标签页的相同。→ [和它交谈](/zh/guide/assistants#talk-to-one)
- **你在回合进行中给助手发消息，它回答你之后会接着处理**手头的工作，而不是把它丢下。
- **Qoder** 在 macOS 和 Linux 上始终运行 Qoder CLI——以前在那里打开 Codeg 或它的设置可能会打开 Qoder IDE。→ [Qoder](/zh/guide/agent-setup#qoder)
- **在 Windows 上为所有用户安装、位于 Program Files 下的 ZCode** 能被找到了。→ [ZCode](/zh/guide/agent-setup#zcode)

完整变化见 [0.51.1 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.51.1)。

### 从 0.50.2 升级 {#whats-new-in-0-51-0}

**0.51.0** 带来了：

- **个人助手结束 Beta。** → [个人助手](/zh/guide/assistants)
- **工作带着你自己的话。** 助手派出工作时——看板任务、聊天会话、工作会话，或者发给另一个助手的消息——会把这件工作所依据的你的消息原样传过去，附件也一并带上，并把它自己的理解作为**补充说明**附上；验收检查对照你的话来评判结果，这件工作也会拿到助手的人设和教训。→ [它派出的工作](/zh/guide/assistants#work-it-hands-out)
- **每件工作一张卡片**，就在派出它的那条回复下面，就地更新：它的状态、你的请求、工作汇报和**查看执行会话**。它的**忽略**还会把这件工作从**等你处理**和侧边栏里清掉，并把卡片的按钮收进一行，点一下那一行就能再展开。工作以它的看板任务编号或标题来命名。
- **在产出标签页里右键点击一份文档**，可以在 Codeg、它的默认应用、访达 / 资源管理器或 VS Code 中打开它，复制它的路径或文件本身，或者下载它。→ [个人助手](/zh/guide/assistants)
- **例程建议按你提出请求的不同日子计数**，而不是按请求次数。→ [助手偏好设置](/zh/guide/assistant-preferences)
- **MCP 工具的权限卡片把每个参数单独列一行**，Codeg 自己的只读协作工具也不再询问。→ [对话](/zh/guide/conversations)
- **Codex 自行开始的回合会实时显示**——比如 `/goal` 的后续回合——停止这样的回合，也会回答它当时正在等的问题。→ [Codex](/zh/guide/agent-setup#codex-when-it-stops-a-turn)
- **Claude Code 会说明为什么拒绝重新打开会话**——`settings.json` 无效，或者 `CLAUDE_CODE_EXECUTABLE` 对它的适配器来说版本太旧——而不是悄悄开一个新会话。→ [对话](/zh/guide/conversations)
- **Antigravity** 会把对同一个文件的多次编辑合成一张卡片，把 `/compact` 显示为一次压缩，并保留它给会话起的标题。→ [Google Antigravity](/zh/guide/agent-setup#antigravity-in-a-session)

此外还修复了：Windows 上的 Codeg 有时会在智能体会话结束时拖慢整台电脑，随后退出；Windows 上 WebView2 崩溃后窗口一片空白，现在会重新加载；*会话已过期*对话框挡住网页登录页；工具输出被一张宽图片挤在一旁；图片卡片在重新加载后显示 base64；以及 Cursor 使用了你环境里的另一个 API 密钥。内置智能体：codex-acp 2.13.0、claude-agent-acp 0.114.0、Antigravity 1.5.22、OpenCode 2.4.3、Hermes 0.23.6、CodeBuddy 2.188.1、Grok 1.0.98、Cursor 2026.12.02、Qoder 1.1.104、ZCode bridge 0.101.0 和 Command Code 1.94.0。完整变化见 [0.51.0 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.51.0)。

### 从 0.50.1 升级 {#whats-new-in-0-50-2}

**0.50.2** 带来了：

- **Codeg 为你安装 Antigravity CLI**，来源是 Google 为 macOS、Linux 和 Windows 发布的官方版本，并提供**升级**、**自定义安装**，Google 发布新版本时也会提供给你；你自己安装的 `agy` 仍然可用。→ [安装 CLI](/zh/guide/agent-setup#antigravity-install-the-cli)
- **Antigravity 的计划和子智能体有了各自的卡片**，它的文件读取和编辑也会显示文件和 diff。→ [Google Antigravity](/zh/guide/agent-setup#antigravity-in-a-session)
- **拖动 composer 上方的智能体**来调整顺序；这个顺序就是设置 → 智能体里的顺序。→ [使用智能体](/zh/guide/agents#start-a-session)
- **手机上的已打开标签页切换器**，在标题栏里，你在那里打开的对话会保持打开。→ [标签页与多任务处理](/zh/guide/workspace#tabs-and-multitasking)
- **一个工作助手都不剩时可以删除主助手**，然后重新设置一个。→ [管理它们](/zh/guide/assistants#manage-them)
- **被打断的委派会从中断处继续**，而不是重新派发一次。→ [多智能体协作](/zh/guide/multi-agent#a-sub-task-that-was-cut-off-can-be-picked-up)

此外：修复了 macOS 上菜单栏图标或程序坞角标更新时的崩溃，以及自托管 CNB 在推送和链接中丢失端口和路径的问题。完整变化见 [0.50.2 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.50.2)。

### 从 0.50.0 升级 {#whats-new-in-0-50-1}

**0.50.1** 带来了：

- **按 API 格式配置模型供应商。** 一个供应商现在只有一个密钥，并为它支持的每种格式——**Anthropic Messages**、**OpenAI Chat Completions**、**OpenAI Responses**、**Gemini**——各填一个 Base URL；任何支持其中某种格式的智能体都能使用它：Claude Code、Codex、Gemini、Google Antigravity 和 DeepSeek Harness。对话框内置 15 个厂商模板，模型设置放在各个智能体上。已有的供应商和绑定会在升级时自动转换。→ [保存并复用模型供应商](/zh/guide/authentication#save-and-reuse-a-model-provider)
- **Antigravity 使用你自己的模型供应商**，通过它的 OpenAI Chat 或 Gemini 端点，不必再登录 Google 账号，每个模型提供哪些推理级别由你来声明。→ [使用模型供应商](/zh/guide/agent-setup#antigravity-model-provider)
- **重新排队默认继续被取消的会话**，也可以在新会话中重新开始；重试、追加和重新排队不会再打断任务会话里仍在进行的回合，会使用任务最新编辑的内容，原会话被删除时会改为新建会话。→ [待办任务](/zh/guide/tasks)
- **助手会话**向上滚动时会自动加载更早的消息，**等你批准**卡片可以忽略，卡片和晨报里的长列表先显示前三条，动态面板的分组也有了图标。→ [个人助手](/zh/guide/assistants)

完整变化见 [0.50.1 发布说明](https://github.com/spacering-net/codeg/releases/tag/v0.50.1)。

### 从 0.49 升级 {#whats-new-in-0-50-0}

**0.50.0** 带来了：

- **Antigravity 改为运行 Antigravity CLI**（`agy acp`）——在 0.50.2 让 Codeg 来安装它之前，用的是你自己安装的那个——可以粘贴验证码完成不需要浏览器的 Google 登录，用 **Turbo** 跳过权限确认，还可以开关它的终端沙箱和遥测。之前的 Antigravity 对话仍然可以打开。→ [Google Antigravity](/zh/guide/agent-setup#google-antigravity)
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

- **Antigravity 运行 Antigravity CLI**（自 0.50.0 起）。在 0.50.0 和 0.50.1 中你必须用 Google 的安装程序安装 `agy`；自 **0.50.2** 起，设置 → 智能体里的**安装**会下载它，**升级**会下载 Codeg 推荐的版本，而不是运行 `agy update`，**自定义安装**也能用了。你自己安装的 `agy` 只在 Codeg 没有自己的副本时才会被使用。Codeg 也不再写入 Antigravity 的 `settings.json`——登录由 CLI 负责，缓存一次后复用。→ [Google Antigravity](/zh/guide/agent-setup#google-antigravity)
- **配置同步写出格式 2**（自 0.50.1 起）。0.50.0 及更早版本会拒绝这类快照，所以共用同一份快照的每台机器都要升级；旧快照仍然可以导入。→ [配置同步](/zh/reference/settings/system#configuration-sync)
- **助手在 forge 上动手前会先问你**（自 0.50.0 起）——合并、关 issue、评论，以及修复被看护 PR 的检查失败或冲突——除非你保存过这些设置。想让全绿的拉取请求重新自行合并，把**合并 PR** 设为**检查全绿时直接合并**。→ [助手偏好设置](/zh/guide/assistant-preferences#dispatch-automation)
- **停止不再停掉委派出去的子智能体**（自 0.50.0 起）：打断主导智能体时，它们会继续运行。主导智能体可以用 `cancel_delegation` 取消其中某一个。→ [多智能体协作](/zh/guide/multi-agent)
- **Claude Code 新会话默认以 Auto 模式启动**（自 0.42.1 起），除非你选过其他模式或设置了 `permissions.defaultMode`。如果 API 网关无法响应 Auto 的检查，本该由 Auto 审查的命令会在没有权限卡片的情况下被拒绝；请切换到 **Manual**。不应修改文件的命令行审查需要加上 `--mode default`。→ [Claude Code](/zh/guide/agent-setup#claude-code)
- **OpenCode 要求 2.0 及以上版本**；Codeg 推荐 **2.4.3**。OpenCode 2 不支持 **SSE** MCP 服务器——请将服务器改用 streamable HTTP，或不要为它分配 OpenCode。它的 `/goal`、`/init` 和 `/review` 命令仍不显示进度。→ [OpenCode](/zh/guide/agent-setup#opencode)
- **Hermes 0.23** 在挂载了 Codeg 的 MCP 服务器时，无法连接它自己 `config.yaml` 中的 MCP 服务器；在部分系统上，断开一个 Hermes 对话可能会中断其他对话。→ [Hermes](/zh/guide/agent-setup#hermes)
- **ZCode 3.18 及以上版本**会加密存储凭据，只有 0.84.2 或更高版本的桥接器（Codeg 0.43.0 及以后）才能读取；使用旧版桥接器时，依赖这些迁移过来的凭据的回合会失败。→ [ZCode](/zh/guide/agent-setup#zcode)
- **DeepSeek Harness 自 0.45.0 起使用 Anthropic Messages API**，因此只提供 OpenAI 风格 chat completions 的自定义 `DEEPSEEK_BASE_URL` 网关会停止工作。请把它指向一个提供 DeepSeek Anthropic 兼容 API 的端点，或者改用官方端点；如果 Codeg 启动时的环境里设置了 `DEEPSEEK_BASE_URL`，要在那里取消设置（设为空值的变量不会回退到官方端点）。→ [端点与密钥](/zh/guide/agent-setup#deepseek-harness-endpoint-and-key)
- **Qoder 的子智能体自 0.49.0 起在前台运行**，因此它们会在启动它们的那一轮之内汇报；除非你在 Qoder 的**环境变量**里设置 `QODER_ENABLE_AGENT_SESSIONS=1`，否则 `/subtask` 和后台分叉都处于关闭状态。→ [Qoder](/zh/guide/agent-setup#qoder)

### 从 0.42 或更早版本升级 {#whats-new-in-0-43-0}

**0.43.0** 带来了：

- **在文件夹之间移动对话。** 右键点击对话并选择**移动到**，或在**会话管理**中一次移动多个。历史、标签和已打开的标签页会一起迁移；属于某个待办、或智能体正在处理的对话会留在原处。→ [移动对话](/zh/guide/workspace#move-a-conversation-to-another-folder)
- **看清还有哪些工作在运行。** composer 上方的一行会统计后台任务、子智能体和委派，包括回复结束后仍在继续的工作；点击即可打开、跟进或停止它们。它取代了原先位于对话记录上方的那一栏。→ [后台工作](/zh/guide/conversations#activity-timeline)
- **重新设计的会话详情。** **消息导航**把正在运行的消息放在最前面，并带有实时计时；每条消息的子智能体和改动文件分组显示，各自附带 diff。*扩展 ID* 现在改名为**会话索引**。→ [会话详情](/zh/guide/side-panel#session-details)
- **从状态栏启动和停止桌面应用的 Web 服务**，并可选择**仅本机**，让它不暴露到网络上，而是放在反向代理或 Tailscale Serve 之后。→ [直接访问](/zh/reference/settings/remote-access#direct-access)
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

此外还有：Claude Code 的思考摘要开关和 Fable 5.2、行内 `$…$` 数学公式、桌面版按路径粘贴复制的文件、ZCode 的 Coding Plan API 密钥与 `/rename`、OpenCode 按百分比设置的压缩预留、最大 64 MB 的工作区背景，以及会加载你的 profile 的 PowerShell 终端。详见 [0.41.2](https://github.com/spacering-net/codeg/releases/tag/v0.41.2) 到 [0.42.3](https://github.com/spacering-net/codeg/releases/tag/v0.42.3) 的发布说明。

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
2. **找到这次要更新的实例的数据目录。** 如果设置过 `CODEG_DATA_DIR`，以该路径为准，否则使用下表中的默认位置。Docker 请备份挂载到 `/data` 的宿主机目录或命名卷；如果 `/root` 没有挂载任何卷，重建容器前请先[把智能体的文件从容器里复制出来](/zh/getting-started/deployment#keep-the-agents-files)。远程工作区请到对应服务器上备份服务器的数据。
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
| 独立服务器 | 备份完成后，启动现有服务器，在**设置 → 软件更新**中升级，或用对应平台的[服务器压缩包](/zh/getting-started/deployment#prebuilt-binaries)替换程序。保留原来的数据目录和环境变量。 |
| Windows 独立服务器，0.54.0 或更早 | 停止服务器，用 Windows 服务器压缩包替换二进制程序和随附的 Web 文件，再使用原来的数据目录和环境变量启动。从 **0.55.0** 起，它可以像其他平台一样自行更新。 |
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
