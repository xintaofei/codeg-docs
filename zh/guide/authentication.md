---
title: 认证与模型
description: 用智能体自己的订阅登录，或者给它一个 API 密钥；在「模型供应商」里统一保管密钥；选择它运行的模型，并了解每一份凭据存在哪里。
---

# 认证与模型

Codeg 自己不带任何模型。每个智能体都用自己的凭据——你已经在付费的订阅，或者一个 API 密钥——并与它自己的模型通信。本页讲怎么让智能体登录或给它一个密钥，以及它能运行之后选用哪个模型。

这些都按智能体设置，在**设置 → 智能体**里：点一个智能体，**接入方式**标签里就是它用谁的额度运行。终端里已经在用的智能体，一开始就列在那里。一个智能体有好几个接入方式、其中一个用完了怎么办，单独写在[接入方式](/zh/guide/connections)一页。启用智能体、确认它状态正常是第一步，参见[使用智能体](/zh/guide/agents)；这一切适用于哪些智能体，见[支持的智能体](/zh/guide/supported-agents)。

## 智能体如何认证 {#how-agents-authenticate}

智能体能用来运行的东西分三种，**添加接入方式**里只列出适合它的：

- **智能体自己的账号**——你已有的订阅或套餐（Anthropic、ChatGPT、Google 等）。登录就行，不用管密钥。
- **API 密钥**——来自你的某个[模型供应商](#save-and-reuse-a-model-provider)；只和自家服务通信的智能体，则用它自家的密钥。
- **在智能体里已经配好的**——它的配置文件或环境变量里写的内容，以及个别智能体独有的方式，例如 Gemini 的 Vertex AI。

一个智能体可以同时有好几个。→ [决定用哪一个](/zh/guide/connections#rules)

## 用订阅登录 {#sign-in-with-a-subscription}

最简单的是使用智能体自己的订阅，也就是你在它的 CLI 里用的那个套餐。已经在终端里登录过的智能体，在这里也是登录状态：Codeg 使用智能体自己的登录，不会额外存储任何东西。还没有登录的，可以直接在 Codeg 里登录。

### 从 Codeg 登录 {#sign-in-from-codeg}

凡是智能体提示**需要登录**的地方——**设置 → 智能体**的列表、[接入方式](/zh/guide/connections)、欢迎页面、输入框上方——都有一个**登录**按钮。它会打开一个小窗口，里面显示什么取决于智能体，也取决于你在哪里操作：

| 智能体 | 在运行 Codeg 的电脑上 | 在浏览器或手机上 |
| --- | --- | --- |
| **Claude Code** | 你的浏览器会打开，在那里完成后窗口会自动更新 | 在任意设备上打开页面并登录，把它显示的代码粘贴回来 |
| **Codex** | 同上 | 在任意设备上打开页面，输入 Codeg 显示的代码 |
| **Antigravity**（从 **0.62.1** 起） | 同上 | 在任意设备上打开页面并登录，把页面给出的代码或最后的网址粘贴回来 |
| 其他自带登录的智能体 | 窗口里的终端会运行智能体自己的登录；终端里给出的链接或代码，Codeg 会单独显示，方便打开或复制 | 同样的终端 |

**改用终端**会让 Claude Code 换成终端的方式。对 Codex 则是**改用代码登录**：它给出一个代码，可以在任意设备上输入；首次使用前，请先在 ChatGPT 的安全设置中开启设备代码登录。在终端里完成后，大多数智能体 Codeg 会自己发现；判断不了时会问你，点**我已登录好**就行。

从 **0.62.1** 起，可以关掉窗口：登录会继续进行，完成后提醒你。点**取消登录**会结束它。15 分钟内没有完成的登录会被放弃，列表里不会留下添加到一半的账号，随时可以重新开始。已经在这个账号上运行的会话，会在空闲后用上新的登录。

这就是智能体自己的登录。第一个账号保存在智能体原来的地方，因此在你的终端里同样有效；再添加的账号不影响第一个，可以选择[登录放在哪个文件夹](/zh/guide/connections#login-folder)。

### 逐个智能体 {#agent-by-agent}

- **Claude Code**、**Codex**——Claude 或 ChatGPT 账号，按上面的方式在浏览器里登录。
- **Gemini**——Google 账号。窗口里的终端会运行 `gemini`，由它请你登录。
- **Google Antigravity**——任意 Antigravity 套餐的 Google 账号；自 **0.55.0** 起也包括 Gemini Enterprise，登录后把它选为你的方案即可。→ [Google Antigravity](/zh/guide/agent-setup#antigravity-sign-in)
- **Pi**——Pi 自己的登录，在其中选择供应商。→ [Pi](/zh/guide/agent-setup#pi)
- **Cursor**——`cursor-agent login`，会打开一个浏览器窗口。自 **0.31.2** 起，Codeg 还会检查存着的登录是否仍然可用，而不是只听 CLI 的说法。→ [Cursor](/zh/guide/agent-setup#cursor)
- **Grok**——SuperGrok 或 X Premium+，通过 `grok login` 登录。
- **Kimi Code**、**CodeBuddy**、**Qoder**、**Kiro CLI**、**TRAE CLI**（用你的企业 SSO）、**Command Code**、**Cline**、**GitHub Copilot** 和 **OpenCode**——窗口的终端里已经运行好智能体自己的登录命令。
- **DeepSeek Harness**、**Hermes** 和 **OpenClaw**——在同样的终端里运行智能体自己的设置向导。
- **MiniMax Code**——在后端机器上运行 `mcode login`，全球账户使用 `mcode login --region global`。自带密钥的供应商在 MiniMax Code 里设置，不需要登录 MiniMax。→ [MiniMax Code](/zh/guide/agent-setup#minimax-code)
- **ZCode**——在 ZCode 应用里登录，或在那里保存 Coding Plan **API 密钥**；Codeg 直接使用应用里已有的，不复制任何东西。Z.ai 账号也可以在这个窗口里运行 ZCode 自己的 `zcode login`；BigModel 账号请在应用里登录，或运行 `zcode login bigmodel`。→ [ZCode](/zh/guide/agent-setup#zcode)

集成终端（**⌘J**）就在手边，供你自己运行那些登录命令。

## 使用 API 密钥 {#connect-with-an-api-key}

想按 API 调用付费，或者通过兼容 OpenAI、Anthropic、Gemini 格式的中转服务？

1. 在**设置 → 智能体**里点开智能体，再点**添加接入方式** → **使用 API 密钥**。
2. 选**供应商**：已经添加过的、列表里的某家服务，或者用**自定义**填自己的地址。
3. 填写密钥；智能体需要时，再选一个模型。
4. 其他智能体也要用，就在**也用于**里勾上。
5. 点**测试**，再点**添加**。有的服务不支持这样测试，照样可以添加。

地址和密钥会存成一个模型供应商，所以不管多少个智能体用，都只填一次。**Claude Code、Codex、Gemini、Google Antigravity、DeepSeek Harness、OpenCode、Pi、Kimi Code、Cline、Grok、GitHub Copilot 和 ZCode** 都可以这样用。Kimi Code、Cline、Grok、GitHub Copilot 和 ZCode 必须选一个模型，它们不会自己向供应商要。

**只认自家密钥的智能体**，填的是它自家的密钥，以及配套的几项：

| 智能体 | 密钥 | 配套的设置 |
| ----- | --- | ------------ |
| **Cursor** | 来自 Cursor 控制台。这是 *Cursor 账号*的密钥，`cursor-agent` 只与 Cursor 自己的服务通信 | — |
| **Grok**（使用 xAI 自己的服务时） | 来自 xAI 控制台 | 服务地址，需要换地址时填 |
| **Kiro CLI**、**Command Code** | 你在那里的账号的 API 密钥 | — |
| **Qoder** | 个人访问令牌 | — |
| **CodeBuddy** | 你在那里的账号的 API 密钥 | 区域（海外版、中国版或 iOA）和服务地址 |
| **TRAE CLI** | 个人访问令牌 | 你所在组织自己的 TRAE 地址 |

服务器和容器上没法用浏览器登录，适合用这种方式。

**Hermes** 的供应商写在它自己的设置里，从**添加接入方式**就能打开对应的表单。**Cline**、**Kimi Code** 和 **Grok** 也有这样的表单，适合终端里也要用的供应商。→ [各智能体配置](/zh/guide/agent-setup)

## 保存并复用模型供应商 {#save-and-reuse-a-model-provider}

地址和 API 密钥都集中放在**设置 → 模型供应商**里。添加接入方式时填的，也会出现在这里。供应商按它支持的**接口格式**来描述，而不是按它给哪个智能体用，所以一个供应商可以同时供好几个智能体使用，比如同时支持 Anthropic 和 OpenAI 两种格式的中转服务。

| 格式 | 能使用它的智能体 |
| ------ | ---------------------- |
| **Anthropic Messages** | Claude Code、DeepSeek Harness、OpenCode、Pi、Kimi Code、Cline、Grok、GitHub Copilot、ZCode |
| **OpenAI Chat Completions** | Google Antigravity、OpenCode、Pi、Kimi Code、Cline、Grok、GitHub Copilot、ZCode |
| **OpenAI Responses** | Codex、OpenCode、Pi、Cline、Grok、GitHub Copilot、ZCode |
| **Gemini** | Gemini、Google Antigravity、OpenCode、Pi、Cline |

**在这里新建：**

1. 点**新建**，选**供应商**：30 多项常用服务里的一个——包括 Anthropic、OpenAI、Google Gemini、xAI、Mistral、DeepSeek、OpenRouter、Groq、Together AI 和 Fireworks AI，Kimi、智谱 GLM / Z.ai、阿里通义千问、MiniMax 和硅基流动的国内与海外站点，火山方舟、小米 MiMo 和 ModelScope，其中几家的 **Coding Plan**，以及你自己电脑上的 **Ollama** 和 **LM Studio**——其他地址选**自定义**。选了常用服务，名称、地址和计费方式都会填好，点**获取 API 密钥** 可以打开那家服务的密钥页面。
2. 填写**名称**和 **API 密钥**。一个密钥覆盖整个供应商。自己搭的服务不需要密钥时，勾选**这个服务不需要密钥**。
3. 自定义的，在 **API 端点**下为它支持的每种**接口格式**各填一个 **Base URL**，至少一个。每一行都会注明哪些智能体能用它。
4. 需要的话列出它的**模型**，手动输入或从供应商获取。之后给它选模型时，就能从中挑选。
5. 自定义的，**计费方式**说明是按量付费还是套餐，只用于显示，例如在对话要换到按量付费的接入方式之前提醒你。
6. 在**用于哪些智能体**里勾选要用它的。每个勾选的智能体都会多一个用它的接入方式。

**列表**里能看到每个供应商有哪些智能体在用、密钥的末尾几位，服务支持查询时还有余额。可以按格式筛选。点**用于…**，能把一个供应商给更多智能体用。

**地址和密钥随时可以改**，常用服务的也一样。使用它的智能体，从下一条消息起都用新的。如果终端里用的正好是改之前的地址和密钥，也会一起更新，并提示你。正在使用的格式不能删除，但地址可以改。已保存的密钥要点眼睛图标才会显示；留空表示不改。

**删除**时，用它的接入方式会一起移除。Codeg 会先列出涉及哪些智能体、多少个对话。对话都会保留，继续时再选一个接入方式。

**智能体使用哪些模型**，设在它的接入方式上，而不是供应商上：在**设置 → 智能体**里打开那个接入方式，点**模型对应表**旁的**编辑**。Claude Code 有主模型和推理模型、每个档次的默认模型（**Haiku**、**Sonnet**、**Opus**、**Fable**）、一个自定义条目，以及 `/model` 中的额外模型；Codex 是它的模型列表；Antigravity 是模型和它们的[推理级别](/zh/guide/agent-setup#antigravity-model-provider)。留空的由智能体自己决定。

**Antigravity 支持两种格式。** 供应商两种都支持时，默认使用 **OpenAI Chat Completions**，也可以另选；多数兼容 Gemini 的服务会拒绝 Antigravity 发出的 Gemini 请求。

## 获取供应商模型 {#fetch-models-from-your-provider}

从 **0.41.1** 起，Codeg 可以向供应商查询它有哪些模型。凡是选模型的地方都有这份列表：添加接入方式时、接入方式的**模型对应表**里、**模型供应商**页面上，以及 OpenCode、Cline、Pi 和 Grok 自己的供应商表单里。可以搜索、刷新，也可以直接输入模型 ID。

**Claude Code** 的 **/model 中的额外模型**会为 Codeg 启动的会话添加选择项。组织托管的模型列表与 Claude 的 `availableModels` 仍然优先。

**Codex** 接入方式的**模型对应表**里可以选**模型列表来源**：**Codex 内置**或**来自供应商**。供应商来源支持原生 Codex 目录和 OpenAI 格式的模型列表，并可填写单独的**列表 URL**。获取前请确认界面显示的目标主机，供应商密钥会发送到那里。选好要提供的模型，再保存。

原生目录会在刷新时纳入新模型，但你明确移除的除外；如果供应商之后不再返回某个模型，原生目录会将它移除。OpenAI 格式列表是一个允许列表：新 ID 需要在**选择模型**里勾选，而你选过的 ID 即使后续响应中没有出现，也会凭上次看到的信息继续保留。自动刷新失败时会保留上次可用的列表，并在**立即刷新**旁显示错误。→ [Codex 模型管理](/zh/guide/agent-setup#codex-model-management)

## 选择一个模型 {#choose-a-model}

你能选哪些模型，取决于**智能体**，而非 Codeg。一旦某个智能体连接上，composer 的[智能体设置按钮](/zh/guide/conversations#start-a-session-—-the-composer)里的模型列表会准确列出该智能体针对你的登录方式所提供的模型——因此选择会因智能体而异。列表较长时会带一个搜索框，智能体推荐的模型也会被标出来。在那里选一个，它就会对该对话生效。

- **每个对话保留自己的模型。** 从 **0.48.0** 起，你在一个对话里选的模型会一直留在那个对话里，重新连接后也一样，而且不会改动其他任何对话。在一个**新对话里、发出第一条消息之前**做的选择，也是下次你在这台设备上用该智能体开启会话时 Codeg 预选的那一个。→ [开启会话](/zh/guide/conversations#start-a-session-—-the-composer)
- **Codex 会列出每个模型的推理强度范围。** 从 **0.48.0** 起，如果一个智能体的各个模型支持不同的推理强度级别，模型列表会在每个模型旁边标出它的范围——*Low–Xhigh*、*Low–Ultra*——而当它们全都一样时（比如 Claude Code 的模型）就不显示。
- **每个接入方式可以有自己的默认模型。** 在那个接入方式的**新会话默认模型**里设置。没有按文件夹设置的默认模型；文件夹默认值设定的是*智能体*，而非模型。
- **重新打开的 Claude Code 历史，会在模型具备 1M 窗口时按 1M 计算。** 自 **0.35.0** 起，对于原生具备 1M 窗口的模型——Opus 4.7 及之后、Sonnet 5 及之后、Haiku 5.5、Fable 和 Mythos——你重新打开的 Claude Code 对话，其上下文圆环会以 **1M** 而不是 200K 为基准来计算。窗口大小并不会被存下来，所以旧对话会在下一次被读取时用上它。同一个版本还把 **Claude Haiku 5.5** 设为推荐的 Haiku 模型。
- **保存在 *(1M context)* 条目上的 Claude Code 对话依然能用。** 自 Claude Code **2.1.285** 起，通过自定义 API 地址接入的网关只会列出普通模型——它们默认就使用 1M 窗口——而有些账户更早就已经没有单独的 *Opus (1M context)* 条目了。设在这类条目上的对话会改用与它对应的普通模型继续，而不是退回默认模型。如果你的网关上限是 200K，Claude Code 自己的建议是 `/autocompact 200k`。
- **保存下来的 Fable 选择在 Claude Code 2.1.287 下依然有效。** 这个版本把 Fable 条目从 `claude-fable-5-1` 改成了 `fable`，于是 Codeg 保存的 Fable 选择对不上任何条目，每次连接都会退回默认模型。现在 Codeg 会把这个选择转到唯一一个指向同一模型的条目上——按它的名称 *Fable 5.1*、按它描述的开头，或者按 **Fable 默认模型**槽位钉住的 id 来认——前提是还有条目指向这个版本；*(1M context)* 的 Fable 选择也按同样方式转过去。如果没有条目指向它，或者有不止一个，就不会以这种方式转过去——较新的 Fable 见下一条——再不行，会话就使用 Claude Code 的默认模型。保存下来的选择本身不会被改写——重新选一次 Fable，就会存下新的 id。
- **Fable 5.1 变成 Fable 5.2。** 自 **0.42.2**（Claude Code 2.1.321）起，Fable 条目就是 Fable 5.2。通过 API 网关时，已经没有条目指向 5.1，保存下来的 Fable 5.1 选择会转到这个条目上，而不是退回默认模型——但只会转到唯一一个指向更新版本的 Fable 条目，也绝不会转到你在 **Fable 默认模型**槽位里钉住的模型。如果你用 claude.ai 登录、而它仍列出 Fable 5.1，所选的就会留在 5.1。
- **模型一律按其所属智能体的叫法显示。** 自 **0.31.0** 起，Codeg 会记录智能体模型选择器公布的 id/名称对应关系，因此回复页脚、会话详情和侧边栏悬浮胶囊显示的是 `Qwen3.8-Flash`，而不是会话记录里那个形如 `qfmodel` 的账号内部 id。

**推理强度**在 composer 里按会话设置——只有少数几个智能体的设置补上了 composer 表达不了的东西：

- **Grok** 的**默认值**标签里有一个下拉，从低一直到 **Max**，写进 Grok 自己的配置。
- **Claude Code** 和 **Codex** 曾经也有，直到 **0.30.0** 把两个都删掉了。它们读起来像是决定一轮「想多深」的旋钮，而真正说了算的是 composer 里按会话的选择器，于是两者可能各说各话，屏幕上还没有任何东西说明谁赢了。已经写进配置文件的 `effortLevel` 会被**原样留着**，而不是顺手清理掉。
- **Pi** 的做法更像 Kimi Code 而不是 Grok：因为 pi 只会为*声明*了自己会思考的模型发送强度，它自己的供应商表单正是你做这个声明的地方 —— 一个开关、你的模型接受 pi 七个档位中的哪些，以及每一档实际发出去的值。自 **0.32.3** 起，这些档位一直到**最高**，表单里还会说明 pi 实际会以哪一档运行所选模型。→ [Pi：自定义供应商上的思考强度](/zh/guide/agent-setup#pi-reasoning-on-a-custom-provider) · [每个模型能思考到哪一档](/zh/guide/agent-setup#pi-thinking-levels-and-version)
- **Kimi Code** 则反过来：它自己的供应商表单负责声明有哪些级别*存在*，再由 composer 的思考选择器把它们呈现出来。→ [Kimi Code](/zh/guide/agent-setup#kimi-code-provider-model-and-reasoning)
- **Cursor** 把强度当作它的模型的一个旋钮——在**默认值**标签里，它附在会话起步时所用的模型上；会话跑起来之后，它又成了一项独立的设置。→ [Cursor：族系加旋钮](/zh/guide/agent-setup#cursor-families-and-knobs-not-two-hundred-ids)
- **Kiro CLI** 只为支持它们的模型提供 **Thinking** 和 **Reasoning effort**，这两项设置由 Codeg 根据 Kiro 报告的内容拼出来。→ [Kiro CLI](/zh/guide/agent-setup#kiro-cli)

## 凭据存储在何处 {#where-credentials-are-stored}

智能体的凭据都保存在运行 Codeg 的电脑上，不会有任何内容上传到 Codeg：

- **智能体自己的文件。** 登录保存在智能体自己的工具存放它的地方：`~/.codex/auth.json`、`~/.hermes/.env`、`~/.grok/auth.json`、Kiro 的 `~/.kiro`、TRAE CLI 的 `~/.trae`、Command Code 的 `~/.commandcode/auth.json` 等等。写在智能体自己设置里的密钥也是如此。你另外添加的账号有自己的文件夹，登录就存在那里。ZCode 的登录留在 ZCode 应用或 `zcode login` 存放它的地方。
- **Codeg 的本地数据库。** 你在 Codeg 里填写的密钥——模型供应商的，以及 Cursor、Kiro 等智能体自家的——由 Codeg 存储在本地，在智能体启动时传给它。只有你点了[**让终端也用它**](/zh/guide/connections#terminal)，才会写进智能体自己的文件。和智能体自己的文件一样，它们没有加密，界面上只显示末尾几位也不算保护，所以请把对这台电脑的访问权限视为安全边界。

这与 **git 账户**令牌是分开的，后者*确实*保存在你的系统密钥环中。→ [git 账户](/zh/guide/git#git-accounts)

## 后续步骤 {#next-steps}

- [**接入方式**](/zh/guide/connections)——一个智能体用多个账号或密钥，以及其中一个用完时怎么办。
- [**使用智能体**](/zh/guide/agents)——启用智能体，确认它已准备好。
- [**支持的智能体**](/zh/guide/supported-agents)——完整名单，以及每个智能体是什么。
- [**多智能体协作**](/zh/guide/multi-agent)——你的智能体登录之后，让它们协同工作。
