---
title: 认证与模型
description: 用智能体自己的订阅、提供商 API 密钥或自定义端点为其登录——然后选择它运行的模型，并了解每一份凭据的存放位置。
---

# 认证与模型

Codeg 不附带自己的任何模型。每个智能体都带来自己的凭据——你已经在付费的订阅、一个提供商 API 密钥，或一个兼容的端点——并与它自己的模型通信。本页讲的是让一个智能体完成认证以便它能运行，以及在它能运行之后选择它使用哪个模型。

你按智能体逐个进行，在**设置 → 智能体**中：打开一个智能体，它的页面会显示适用于它的登录选项——[各智能体配置](/zh/guide/agent-setup)逐一介绍了每个面板。一个独立的**模型提供商**面板为支持它们的智能体保存可复用的凭据。启用一个智能体并确认它状态正常是第一步——参见[使用智能体](/zh/guide/agents)——而[支持的智能体](/zh/guide/supported-agents)是这一切所适用的名单。

## 智能体如何认证 {#how-agents-authenticate}

由于每个智能体都以自己的方式进行认证，它的页面只提供对它有意义的选项——通常是**模型供应商**里的单个**认证方式**下拉菜单。在整个名单中，这些选项呈现为三种形态：

- **智能体自己的账户**——用你已经拥有的订阅或套餐登录（Anthropic、ChatGPT、Google 等等）。Codeg 会复用智能体自己的登录；你无需交给它一个密钥。
- **一个提供商 API 密钥和端点**——直接在智能体的卡片中输入一个 API URL 和密钥，以便通过某个 API 账户或兼容网关计费。这就是**自定义端点**选项。
- **一个已保存的模型提供商**——把智能体指向一个你已存储一次的提供商，带着它的端点和一个密钥。自 **0.50.1** 起，任何支持该提供商某种 API 格式的智能体都能使用它：**Claude Code、Codex、Gemini、Google Antigravity 和 DeepSeek Harness**。

这些是互斥的：一个智能体一次只使用一种，切换认证模式会在它们之间切换。接下来的三节将逐一讲解。

**Kiro CLI**、**TRAE CLI**、**Command Code**、**ZCode** 和 **MiniMax Code** 使用各自的原生登录，不提供 Codeg 的认证模式下拉菜单。配置方法见下文。

## 用订阅登录 {#sign-in-with-a-subscription}

最简单的路径是使用智能体自己的订阅——也就是你在它的 CLI 中会使用的套餐。已经在终端里登录过的智能体，在这里也是登录状态：Codeg 使用智能体自己的登录，不会额外存储任何东西。还没有登录的，可以直接从 Codeg 登录。

### 从 Codeg 登录 {#sign-in-from-codeg}

凡是智能体提示**需要登录**的地方——**设置 → 智能体**里它的页面、欢迎页面、输入框上方、[账号](/zh/guide/accounts)——都有一个**登录**按钮。它会打开一个小窗口，里面显示什么取决于智能体，也取决于你在哪里操作：

| 智能体 | 在运行 Codeg 的电脑上 | 在浏览器或手机上 |
| --- | --- | --- |
| **Claude Code** | 你的浏览器会打开，在那里完成后窗口会自动更新 | 在任意设备上打开页面并登录，把它显示的代码粘贴回来 |
| **Codex** | 同上 | 在任意设备上打开页面，输入 Codeg 显示的代码 |
| **Pi** 和其他自带登录的智能体 | 窗口里的终端会运行智能体自己的登录 | 同样的终端 |

**改用终端**会让 Claude Code 换成终端的方式。对 Codex 则是**改用代码登录**：它给出一个代码，可以在任意设备上输入；首次使用前，请先在 ChatGPT 的安全设置中开启设备代码登录。在终端里完成后，点击**我已完成**，Codeg 就会检查。15 分钟内没有完成的登录会被放弃，随时可以重新开始。已经在这个账号上运行的会话，会在空闲后用上新的登录。

这就是智能体自己的登录，保存在它自己保存的地方，因此在你的终端里同样有效。

### 逐个智能体 {#agent-by-agent}

- **Claude Code**——点击**登录**，或选择**官方订阅**，Codeg 就会使用你现有的 `claude` 登录。无需密钥。
- **Codex**——点击**登录**，或选择**官网订阅**并点击**使用 ChatGPT 登录**，它会显示一个代码和一个链接供你在浏览器里批准，然后显示**账号已登录**。随时可以再次点击，重新登录或换一个 ChatGPT 账号。
- **Pi**——点击**登录**会运行 Pi 自己的登录，在其中选择提供方。也可以在 **Pi 配置**里填写提供方的 API Key。→ [Pi](/zh/guide/agent-setup#pi)
- **Gemini**——选择 **Google 登录（OAuth）**，并先在终端中运行 `gemini` 来完成 Google 的登录。
- **Google Antigravity**——选择**使用 Google 账号登录**，任意 Antigravity 套餐均可；自 **0.55.0** 起也包括 Gemini Enterprise，登录后把它选为你的方案即可。→ [Google Antigravity](/zh/guide/agent-setup#antigravity-sign-in)
- **Kimi Code**、**CodeBuddy**——在终端中运行智能体自己的登录命令（`kimi login`、`codebuddy`），Codeg 会自动识别它。Kimi Code 走 API 密钥这条路时另有一个自己的面板。→ [Kimi Code](/zh/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Kiro CLI**、**TRAE CLI**、**Command Code**——在终端里运行一次智能体自己的登录命令：`kiro-cli login`、`traecli login`（用你的企业 SSO）或 `command-code login`；TRAE CLI 和 Command Code 的面板会给出这条命令，并带一个复制按钮。在服务器或容器上，它们各自改用一份凭据：Kiro 的 **API Key**（`KIRO_API_KEY`）、TRAE CLI 的**个人访问令牌**（Codeg 会在每次启动会话时用它登录），以及 Command Code 的 **API 密钥**（`COMMAND_CODE_API_KEY`，它优先于那次登录）。→ [各智能体配置](/zh/guide/agent-setup#kiro-cli)
- **MiniMax Code**——在后端机器上运行 `mcode login`，全球账户使用 `mcode login --region global`。已配置的自带密钥供应商无需另行登录 MiniMax，端点与密钥通过 MiniMax Code 自身管理。→ [MiniMax Code](/zh/guide/agent-setup#minimax-code)
- **ZCode**——在官方 ZCode 里登录即可；Codeg 运行的桥接器会复用那次登录，Codeg 不复制任何东西。GLM Coding Plan 账户可以正常使用；自 **0.41.2** 起，Coding Plan **API 密钥**也可以，它保存在桌面应用里，或通过桥接器的 `setup` 命令交给桥接器。**Start Plan** 模型需要只有桌面应用才能完成的验证码，所以 Codeg **0.42.3** 之前的桥接器会拒绝它们。→ [ZCode](/zh/guide/agent-setup#zcode)
- **Grok** 和 **Cursor** 各自拥有一个**认证方式**选择器：
  - **Grok**——**官网订阅**（通过 `grok login` 使用 SuperGrok 或 X Premium+；不存储任何东西）、**XAI API 密钥**（来自 xAI 控制台的密钥，用于无人值守运行），或**自定义接口**（一个带有自己的基础 URL 和密钥的自定义模型，它会成为 Grok 的默认模型）。
  - **Cursor**——**官网订阅**，此时 Codeg 会向你展示需要运行的 `cursor-agent login` 命令（会打开一个浏览器窗口），你刷新后它会显示**已登录**；或者使用来自 Cursor 控制台的 **Cursor API 密钥**，用于无人值守和服务器机器。请注意该密钥是一个 *Cursor 账户*密钥——`cursor-agent` 只与 Cursor 自己的后端通信，因此它并非通往第三方端点的途径。Codeg 会把两者都写入与该 CLI 共享的 `~/.cursor/cli-config.json`。自 **0.31.2** 起，Codeg 还会检查存着的登录是否仍然可用，而不是轻信 CLI 的一面之词。→ [Cursor](/zh/guide/agent-setup#cursor)

集成终端（**⌘J**）就在手边，供你自己运行那些登录命令。

## 用 API 密钥或自定义端点连接 {#connect-with-an-api-key-or-custom-endpoint}

更愿意按 API 调用付费，或通过一个 OpenAI/Anthropic/Gemini 兼容的网关来路由？在智能体的认证模式中选择**自定义接口**并填写：

- **API URL**——你的提供商或网关的基础 URL。
- **API Key**——你的密钥，带有一个显示/隐藏切换。
- **Model**——要请求的模型 id（在智能体需要时填写）。

Codeg 会在智能体启动时把这些交给它。大多数智能体都接受这条路径，实际显示的字段取决于该智能体所能理解的内容。Kiro CLI、ZCode、TRAE CLI、Command Code 和 MiniMax Code 不提供这条路径：前四者各自只与自己的服务通信（TRAE CLI 的面板可以改为把它指向你所在组织自己部署的 TRAE），MiniMax Code 则通过自己的 CLI 配置供应商。

## 保存并复用模型提供商 {#save-and-reuse-a-model-provider}

如果你在多个端点之间切换，或希望一份凭据在多个智能体之间共享，那就把它保存为一个**模型提供商**，而不必反复输入。自 **0.50.1** 起，提供商按它支持的 **API 格式**来描述，而不再按它面向哪个智能体，所以一个提供商——比如同时支持 Anthropic 和 OpenAI 两种 API 的网关——可以同时供好几个智能体使用。

| 格式 | 能使用它的智能体 |
| ------ | ---------------------- |
| **Anthropic Messages** | Claude Code、DeepSeek Harness |
| **OpenAI Chat Completions** | Google Antigravity |
| **OpenAI Responses** | Codex |
| **Gemini** | Gemini、Google Antigravity |

其他智能体不绑定提供商，继续使用它们自己的登录或端点设置。

1. 前往**设置 → 模型供应商 → 添加供应商**。
2. 选一个**模板**，或保持**自定义**。15 个厂商模板会填好名称和该厂商支持的端点——Anthropic、OpenAI、Google Gemini、DeepSeek、OpenRouter，以及 Kimi、智谱 GLM / Z.ai、阿里通义千问、MiniMax 和硅基流动的国内与海外站点——并加上一个**获取 API Key** 按钮，打开厂商的密钥页面。
3. 填写**名称**和 **API 密钥**。一个密钥覆盖整个提供商。
4. 在 **API 端点**下，为提供商支持的每种**消息格式**各填一个 **Base URL**——四种格式各最多一个，总共至少一个。每一行都会注明哪些智能体能用它（**可用于：…**）。一行的格式之后还可以改。
5. 可以选填提供商的**模型**，手动输入，或用**选择模型…**挑选——它会通过第一个填了 URL 的端点获取模型列表。这些模型会在各智能体的设置页中作为候选。
6. 在**设置 → 智能体**中打开那个智能体，选择**模型供应商**——Claude Code、Codex 和 Gemini 在**认证方式**下，Antigravity 在**模型来源**下，DeepSeek Harness 在**连接方式**下——再在**选择模型供应商**下选定提供商。只会列出支持该智能体所用格式的提供商。

**模型设在智能体上，而不是提供商上。** Claude Code 的模型槽位——一个主模型和一个推理模型、每个档次各一个默认模型（**Haiku**、**Sonnet**、**Opus**、**Fable**）、一个自定义条目以及 **/model 中的额外模型**——都在它自己的面板上，随绑定一起保存；Codex 的模型列表、Gemini 和 DeepSeek Harness 的模型 id，以及 Antigravity 的[推理级别](/zh/guide/agent-setup#antigravity-model-provider)也是如此。一旦绑定，智能体的 URL 和密钥会显示为只读，由提供商填充。对 Claude Code 来说，绑定对每一个模型槽位都说了算：它填了的槽位会设到智能体上，它留空的槽位会被清空，因此早先配置留下的东西不会残留在底下。

**Antigravity 是唯一支持两种格式的智能体。** 它的提供商两种都支持时，会出现一个**消息格式**选项，默认是 **OpenAI Chat Completions**；多数 Gemini 兼容网关会拒绝 Antigravity 发出的 Gemini 请求。

**编辑提供商。** 改了它的密钥或某个端点，Codeg 会更新所有绑定它的智能体，并标记出需要**重新连接**才能采用该更改的运行中会话。自 **0.50.1** 起，清空提供商的密钥也会从绑定它的智能体上清掉，以前它们会留着旧密钥。如果某次编辑会让一个已绑定的智能体在这个提供商上**没有**任何能用的格式，就会被拒绝——先把那个智能体改绑到别处；而在提供商上还有另一种可用格式的智能体，会改用那种格式，并保留它的模型设置。仍在使用中的提供商，要先解除关联才能删除。列表可以按格式筛选，**使用中**显示每个提供商正在服务哪些智能体。

::: tip 自定义端点与模型提供商的区别
它们配置的是同一样东西——一个基础 URL 和一个密钥——但作用范围不同。**自定义接口**是在单个智能体上内联输入的；而**模型提供商**是一条你设置一次、可在多个智能体间复用的具名记录。如果你只为一个智能体使用一个端点，自定义端点更简单；如果你要同时应付好几个，或者几个智能体共用一个网关，就把它保存为提供商。
:::

::: info 0.50.1 之前保存的提供商
升级时，每个提供商会一对一转换：它原来的 URL 成为它的智能体类型所用格式的端点——Claude Code 的转为 **Anthropic Messages**，Codex 的转为 **OpenAI Responses**，Gemini 的转为 **Gemini**——它的模型移入提供商的**模型**列表，每个绑定都让它的智能体照旧启动。你为两个智能体分别保存的两个同名提供商不会被合并；想共用一个，就在其中一个上加上第二个端点，再把另一个智能体改绑过去。[配置同步](/zh/reference/settings/system#configuration-sync)会以同样的方式转换旧快照，但 0.50.1 写出的快照无法被更早的版本导入。
:::

## 获取供应商模型 {#fetch-models-from-your-provider}

从 **0.41.1** 起，支持的模型字段在填入 API 地址与密钥后会提供**获取模型**。你可以从返回列表中选择、搜索、刷新，或在失败后重试。Claude Code 与 Gemini 的端点及提供商设置、OpenCode 的提供商编辑器，以及 Cline、Pi、Grok 等受支持的模型列表都可以使用；允许手动输入的字段仍可直接填写模型 ID。

**Claude Code** 的 **/model 中的额外模型**会为 Codeg 启动的会话添加选择项。组织托管的模型列表与 Claude 的 `availableModels` 仍然优先。

**Codex** 的模型区域提供**模型列表来源**：**Codex 内置**或**来自供应商**。供应商来源支持原生 Codex 目录和 OpenAI 格式的模型列表，并可填写单独的**列表 URL**。获取前请确认界面显示的目标主机，供应商密钥会发送到那里。选好要显示的模型、应用选择，再保存设置。

原生目录会在刷新时纳入新模型，但你明确移除的除外；如果供应商之后不再返回某个模型，原生目录会将它移除。OpenAI 格式列表是一个允许列表：新 ID 需要在**选择模型**里勾选，而你选过的 ID 即使后续响应中没有出现，也会凭上次看到的信息继续保留。自动刷新失败时会保留上次可用的列表，并在**立即刷新**旁显示错误。→ [Codex 模型管理](/zh/guide/agent-setup#codex-model-management)

## 选择一个模型 {#choose-a-model}

你能选哪些模型，取决于**智能体**，而非 Codeg。一旦某个智能体连接上，composer 的[智能体设置按钮](/zh/guide/conversations#start-a-session-—-the-composer)里的模型列表会准确列出该智能体针对你的登录方式所提供的模型——因此选择会因智能体而异。列表较长时会带一个搜索框，智能体推荐的模型也会被标出来。在那里选一个，它就会对该对话生效。

- **每个对话保留自己的模型。** 从 **0.48.0** 起，你在一个对话里选的模型会一直留在那个对话里，重新连接后也一样，而且不会改动其他任何对话。在一个**新对话里、发出第一条消息之前**做的选择，也是下次你在这台设备上用该智能体开启会话时 Codeg 预选的那一个。→ [开启会话](/zh/guide/conversations#start-a-session-—-the-composer)
- **Codex 会列出每个模型的推理强度范围。** 从 **0.48.0** 起，如果一个智能体的各个模型支持不同的推理强度级别，模型列表会在每个模型旁边标出它的范围——*Low–Xhigh*、*Low–Ultra*——而当它们全都一样时（比如 Claude Code 的模型）就不显示。
- **没有按文件夹设置的模型默认值**——模型是在会话层面选择的。（文件夹默认值设定的是*智能体*，而非模型。）
- **重新打开的 Claude Code 历史，会在模型具备 1M 窗口时按 1M 计算。** 自 **0.35.0** 起，对于原生具备 1M 窗口的模型——Opus 4.7 及之后、Sonnet 5 及之后、Haiku 5.5、Fable 和 Mythos——你重新打开的 Claude Code 对话，其上下文圆环会以 **1M** 而不是 200K 为基准来计算。窗口大小并不会被存下来，所以旧对话会在下一次被读取时用上它。同一个版本还把 **Claude Haiku 5.5** 设为推荐的 Haiku 模型，在 Claude Code 的面板上和模型供应商的对话框里都是如此。
- **保存在 *(1M context)* 条目上的 Claude Code 对话依然能用。** 自 Claude Code **2.1.285** 起，通过自定义 API 地址接入的网关只会列出普通模型——它们默认就使用 1M 窗口——而有些账户更早就已经没有单独的 *Opus (1M context)* 条目了。设在这类条目上的对话会改用与它对应的普通模型继续，而不是退回默认模型。如果你的网关上限是 200K，Claude Code 自己的建议是 `/autocompact 200k`。
- **保存下来的 Fable 选择在 Claude Code 2.1.287 下依然有效。** 这个版本把 Fable 条目从 `claude-fable-5-1` 改成了 `fable`，于是 Codeg 保存的 Fable 选择对不上任何条目，每次连接都会退回默认模型。现在 Codeg 会把这个选择转到唯一一个指向同一模型的条目上——按它的名称 *Fable 5.1*、按它描述的开头，或者按 **Fable 默认模型**槽位（模型供应商里叫**默认 Fable 模型**）钉住的 id 来认——前提是还有条目指向这个版本；*(1M context)* 的 Fable 选择也按同样方式转过去。如果没有条目指向它，或者有不止一个，就不会以这种方式转过去——较新的 Fable 见下一条——再不行，会话就使用 Claude Code 的默认模型。保存下来的选择本身不会被改写——重新选一次 Fable，就会存下新的 id。
- **Fable 5.1 变成 Fable 5.2。** 自 **0.42.2**（Claude Code 2.1.321）起，Fable 条目就是 Fable 5.2。通过 API 网关时，已经没有条目指向 5.1，保存下来的 Fable 5.1 选择会转到这个条目上，而不是退回默认模型——但只会转到唯一一个指向更新版本的 Fable 条目，也绝不会转到你在 **Fable 默认模型**槽位里钉住的模型。如果你用 claude.ai 登录、而它仍列出 Fable 5.1，所选的就会留在 5.1。
- **模型一律按其所属智能体的叫法显示。** 自 **0.31.0** 起，Codeg 会记录智能体模型选择器公布的 id/名称对应关系，因此回复页脚、会话详情和侧边栏悬浮胶囊显示的是 `Qwen3.8-Flash`，而不是会话记录里那个形如 `qfmodel` 的账号内部 id。

**推理强度**在 composer 里按会话设置——只有少数几个智能体的面板补上了 composer 表达不了的东西：

- **Grok** 保留着设置面板里的下拉，从低一直到 **Max**，写进 Grok 自己的配置。
- **Claude Code** 和 **Codex** 曾经也有，直到 **0.30.0** 把两个都删掉了。它们读起来像是决定一轮「想多深」的旋钮，而真正说了算的是 composer 里按会话的选择器，于是两者可能各说各话，屏幕上还没有任何东西说明谁赢了。已经写进配置文件的 `effortLevel` 会被**原样留着**，而不是顺手清理掉。
- **Pi** 的做法更像 Kimi Code 而不是 Grok：因为 pi 只会为*声明*了自己会思考的模型发送强度，它的面板正是你做这个声明的地方 —— 一个开关、你的模型接受 pi 七个档位中的哪些，以及每一档实际发出去的值。自 **0.32.3** 起，这些档位一直到**最高**，面板还会说明 pi 实际会以哪一档运行所选模型。→ [Pi：自定义供应商上的思考强度](/zh/guide/agent-setup#pi-reasoning-on-a-custom-provider) · [每个模型能思考到哪一档](/zh/guide/agent-setup#pi-thinking-levels-and-version)
- **Kimi Code** 则反过来：它的面板负责声明有哪些级别*存在*，再由 composer 的思考选择器把它们呈现出来。→ [Kimi Code](/zh/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Cursor** 把强度当作它的模型的一个旋钮——在它的设置页上，它附在会话起步时所用的模型上；会话跑起来之后，它又成了一项独立的设置。→ [Cursor：族系加旋钮](/zh/guide/agent-setup#cursor-families-and-knobs-not-two-hundred-ids)
- **Kiro CLI** 只为支持它们的模型提供 **Thinking** 和 **Reasoning effort**，这两项设置由 Codeg 根据 Kiro 报告的内容拼出来。→ [Kiro CLI](/zh/guide/agent-setup#kiro-cli)

## 凭据存储在何处 {#where-credentials-are-stored}

Codeg 把智能体凭据保存在智能体自己保存的地方——不会有任何内容上传到 Codeg：

- **智能体自己的原生配置。** 由智能体的 CLI 处理的订阅登录或密钥会留在该智能体的文件中——`~/.codex/auth.json`、`~/.hermes/.env`、`~/.grok/auth.json`、Kiro 的 `~/.kiro`、TRAE CLI 的 `~/.trae`、Command Code 的 `~/.commandcode/auth.json` 等等——正是智能体自己的工具存放它的地方。你添加的、带有自己文件夹的[账号](/zh/guide/accounts)则把它们存在那个文件夹里。ZCode 的登录状态则留在 ZCode 应用内部，交给其桥接器 `setup` 命令的密钥则保存在 `~/.zcode/v2/acp-accounts.json` 中。
- **Codeg 的本地数据库。** 你输入到 Codeg UI 中的密钥——自定义端点密钥、已保存的模型提供商，以及 Kiro CLI、TRAE CLI 或 Command Code 面板上的密钥或令牌——由 Codeg 存储在本地，并在智能体启动时作为环境变量注入。与智能体自己的配置文件一样，它们在静态时并未加密，而遮蔽显示只是表面功夫——因此请把对你机器的访问权限视为安全边界。

这与 **git 账户**令牌是分开的，后者*确实*保存在你的系统密钥环中。→ [git 账户](/zh/guide/git#git-accounts)

## 后续步骤 {#next-steps}

- [**使用智能体**](/zh/guide/agents)——在登录之前，先启用一个智能体并运行它的预检。
- [**账号**](/zh/guide/accounts)——同一个智能体使用多个登录，以及达到用量上限时会怎样。
- [**支持的智能体**](/zh/guide/supported-agents)——完整名单，以及每个智能体是什么。
- [**多智能体协作**](/zh/guide/multi-agent)——你的智能体登录之后，让它们协同工作。
