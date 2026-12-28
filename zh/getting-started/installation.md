---
title: 下载与安装
description: 下载适用于 macOS、Windows、Linux、iPhone、iPad 或 Android 的 Codeg，然后连接工作区并运行你的第一个会话。
---

# 下载与安装

Codeg 由两个互补部分组成。**桌面应用**在 macOS、Windows 或 Linux 上运行智能体与项目；iOS 和 Android 上的**手机应用**则在手机或平板上打开这个 Codeg，让你离开电脑后也能继续推进任务。

## 桌面应用 {#desktop-app}

当你希望 Codeg 及其智能体在当前电脑上运行时，请安装桌面应用。若要改在专用机器上无头运行 Codeg，请参见[部署](/zh/getting-started/deployment)。

已有安装准备升级？请先阅读[升级 Codeg](/zh/getting-started/upgrading)：从 0.56.0 或更早版本升级会迁移数据库，要退回旧版，需要升级前保存的数据目录副本。

<Download />

## 移动应用 {#mobile-apps}

用手机应用发起和跟进对话、回应权限请求、查看改动，并在智能体需要你时收到通知。它本身不运行智能体：文件、智能体 CLI 和对话都留在运行 Codeg 的那台机器上。

<MobileDownload />

在 Android 上，打开下载的 `.apk`；如果系统询问，请允许浏览器或文件管理器安装应用。旁边还提供 SHA-256 校验值。如果装有 1.x 应用，直接覆盖安装 2.0 即可，它会接管你保存过的服务器。

### 连接手机应用 {#connect-a-mobile-app}

1. **升级电脑上的 Codeg** 到 0.57.0 或更高版本。
2. **开启远程访问。** 在电脑上打开**设置 → 远程访问**。SpaceRing 中继在任何网络都能用，直接访问用于同一网络。
3. **添加电脑。** 在那里点**添加设备**，在应用中选择**扫码添加**，再在电脑上点**允许**。

→ [在手机上使用 Codeg](/zh/guide/mobile) · [远程访问](/zh/guide/remote-access)

## 安装桌面应用 {#install-the-desktop-app}

### macOS {#macos}

macOS 版本使用 Apple Developer ID 签名，并**经过 Apple 公证**，因此无需任何绕过 Gatekeeper 的操作即可打开。

1. 打开 `.dmg`——为 Apple Silicon（M 系列）选择 **aarch64**，为 Intel 选择 **x64**。
2. 将 **Codeg** 拖入 **Applications**。
3. 从 Applications 或 Spotlight 启动它。首次打开时，macOS 可能会要求你确认打开一个从互联网下载的应用。

### Windows {#windows}

1. 运行你下载的 `…_x64-setup.exe`（在 Arm 设备上则运行 `arm64` 安装程序）。
2. 如果 **SmartScreen** 显示“未知发布者”提示，请选择**更多信息 → 仍要运行**——该安装程序尚未附带 Authenticode 证书进行分发。
3. Codeg 完成安装并出现在开始菜单中。更新会被动应用（见下文）。

### Linux {#linux}

- **AppImage（x64）：** 赋予其可执行权限并运行——
  ```bash
  chmod +x codeg_*_amd64.AppImage
  ./codeg_*_amd64.AppImage
  ```
- **Debian / Ubuntu：** `sudo apt install ./codeg_*_amd64.deb`
- **Fedora / RHEL：** `sudo dnf install ./codeg-*.x86_64.rpm`

Codeg 的界面运行在 **WebKitGTK** 运行时（`libwebkit2gtk-4.1`）之上。`.deb` / `.rpm` 软件包会自动引入它；对于 AppImage，如果系统中尚未安装，则需你自行安装。arm64 没有发布 AppImage——请在该平台上使用 `.deb` 或 `.rpm`。

## 桌面系统要求 {#desktop-system-requirements}

- 一个 64 位桌面操作系统：**macOS**（Apple Silicon 或 Intel）、**Windows 10/11**，或带有 WebKitGTK 的现代 **Linux** 发行版。
- 要*驱动*智能体，你至少需要一个智能体 CLI。Codeg 会找到你已有的，也可以在欢迎页面或**设置 → 智能体**中为你安装其他大多数。它自己安装的 **Claude Code**、**Codex**、**Pi** 和 **OpenCode** 不需要别的东西；通过 `npx` 运行的智能体则需要在你的 `PATH` 中有 **Node.js**。另有四个——**Kiro CLI**、**ZCode**、**TRAE CLI** 和 **MiniMax Code**——要用各自厂商的官方安装程序来安装，Codeg 再从那里找到它们。参见[支持的智能体](/zh/guide/supported-agents)。

::: tip 多智能体委派开箱即用
桌面应用捆绑了 `codeg-mcp` 伴生程序，因此[多智能体协作](/zh/guide/multi-agent)可立即使用——无需额外设置。
:::

## 首次运行桌面会话 {#first-desktop-session}

第一次打开 Codeg 时，**欢迎**页面会带你从全新安装走到运行中的会话：

1. **设置一个智能体。** Codeg 会查找你电脑上的智能体，列出每个还缺什么，并给出对应的按钮——**安装**、**登录**。有一个就绪就够了。→ [第一次设置智能体](/zh/guide/agents#first-run)
2. **导入历史记录**（可选）：你的智能体已经保存在这台电脑上的会话。→ [对话聚合](/zh/guide/aggregation)
3. **启动一个会话。** 打开一个项目文件夹，在 composer 中选择你的智能体和模型，然后发送你的第一条提示词。想用 API 密钥而不是订阅，就在**设置 → 智能体**里打开这个智能体，点**添加接入方式**。→ [接入方式](/zh/guide/connections)

以后想再打开这个页面，在工作区里选择**欢迎与初始设置**。

## 保持更新 {#staying-up-to-date}

- **iPhone 与 iPad**：通过 App Store 获取更新。
- **Android**：从[移动端发布页](https://github.com/spacering-net/codeg/releases?q=mobile-v&expanded=true)下载新的 APK，覆盖安装。
- **桌面端：** **设置 → 系统 → 软件更新**会下载经过签名的版本并重启 Codeg——在 Windows 上，则是先关闭它，再由安装程序重新打开它。自 **0.36.0** 起，只有当更新的签名写明的正是所提供的那个版本时，它才会被安装。参见[系统设置](/zh/reference/settings/system#software-update)。

## 其他连接方式 {#other-ways-to-connect}

- **从终端或 CI 任务使用 Codeg**——自 **0.38.0** 起随附的 `codeg-cli` 可通过桌面应用或服务器运行智能体，每次运行都会保存为对话。→ [命令行](/zh/guide/command-line)
- **从浏览器使用你的桌面应用**——开启**设置 → 远程访问**，就能在另一台电脑上打开你的 Codeg，可以走自己的网络，也可以走加密中继，无需单独的服务器。→ [远程访问](/zh/guide/remote-access)
- **在专用服务器上运行**——对于无头或团队使用场景，部署 `codeg-server` 并从任意浏览器使用 Codeg。→ [部署](/zh/getting-started/deployment)
- **从源码构建**——参见[开发](/zh/reference/development)指南。

## 后续步骤 {#next-steps}

- [**支持的智能体**](/zh/guide/supported-agents)——Codeg 聚合了哪些智能体，以及每个智能体将会话保存在何处。
- [**指南**](/zh/guide/)——多智能体协作、聊天频道、自动化等更多内容。
- [**配置**](/zh/getting-started/configuration)——环境变量与运行时选项。
