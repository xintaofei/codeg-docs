---
title: 在手机上使用 Codeg
description: 在 iPhone、iPad 或 Android 设备上使用 Codeg：添加电脑、熟悉触屏界面、批准请求、接收通知。
---

# 在手机上使用 Codeg {#codeg-on-your-phone}

iOS 和 Android 上的 Codeg 应用，打开的是**你自己的**电脑或服务器上的 Codeg，界面专为触屏设计。智能体和文件都留在那台机器上，手机只是一扇窗口。不装应用，用手机浏览器也能打开同样的界面。

<div class="phone-shots">
  <img src="/images/mobile-sessions-zh.jpg" width="720" height="1566" alt="「会话」页，三个会话有新结果" loading="lazy">
  <img src="/images/mobile-permission-zh.jpg" width="720" height="1566" alt="智能体请求修改文件，显示改动以及允许和拒绝按钮" loading="lazy">
  <img src="/images/mobile-result-zh.jpg" width="720" height="1566" alt="已完成的回合，包含回复和改动的文件" loading="lazy">
</div>

## 开始之前 {#before-you-start}

- **电脑上的 Codeg 为 0.57.0 或更高版本。** 请先升级电脑端，应用打不开更旧的版本。
- **手机应用。** iOS / iPadOS 17.4 以上，在 App Store 中名为 **Codeg Client**；Android 11 以上，下载 APK 安装。→ [下载](/zh/getting-started/installation#mobile-apps)
- **一种连接方式。** 在电脑上开启[远程访问](/zh/guide/remote-access)：想在任何地方使用就开中继，只在同一网络使用就开直接访问，也可以都开。

界面来自你的电脑，所以大多数新功能在你升级电脑上的 Codeg 后就会出现在手机上，不必等应用更新。

## 添加电脑 {#add-your-computer}

在电脑上打开**设置 → 远程访问**，点**添加设备**。然后在应用里三选一：

- **扫码添加。** 把相机对准二维码。经中继时先核对两边的 6 位数字是否一致；直接访问且地址为 `http://` 时，先点**仍然使用**。然后在电脑上点**允许**。
- **从 SpaceRing 添加。** 登录电脑用于中继的账号，从列表中选中电脑，再在电脑上点**允许**。在 Android 上，应用可能会先请你允许它打开 `codeg.app` 链接，并给出操作步骤。
- **输入地址。** 填入[直接访问](/zh/reference/settings/remote-access#direct-access)的地址和访问令牌，例如 `192.168.1.5:3080`。这里也能粘贴配对链接。使用 `http://` 时应用会先提醒，因为同一网络里的人能看到令牌。

只需扫一次码，应用还会向电脑申请另一种连接方式，于是同一台电脑显示为**局域网 + 中继**。两种都可用时先试局域网，连不上再走中继。想固定用某一种，点这台电脑的 **⋯** 菜单 → **连接方式**。

::: info 扫的是中继二维码？局域网要等你同意
如果电脑的局域网地址是 `http://`，应用会一直走中继，直到你同意。点 **⋯ → 连接方式 → 局域网**，再点**仍然使用**，之后可以改回**自动**。
:::

可以添加多台电脑。应用启动时会打开上次用的那台；要切换，进入**设置 → 切换电脑**。

::: tip 从 1.x 应用升级
直接覆盖更新即可。2.0 第一次启动时会接管你保存过的服务器和令牌，能连上哪台就自动添加哪台。`http://` 地址要等你同意后才会连接。
:::

## 认识界面 {#find-your-way-around}

手机底部有四个页签和一个新建会话按钮。平板上，列表和打开的内容左右并排，宽度足够时页签会移到侧边。

- **会话**：你的所有对话。**需要你处理**的排在前面，然后是运行中的、**有新结果**的，其余按日期排列；置顶的始终在最上面。长按一行可以打开操作菜单。筛选可以只看某个项目、聊天或标签，**全部已读**会清掉新结果。
- **助手**：你的[个人助手](/zh/guide/assistants)。
- **任务**：点标题可在[待办](/zh/guide/tasks)、Pull Request 和 Issues 之间切换。
- **设置**：电脑及其 SpaceRing 账号、智能体与模型、偏好，还有桌面版放在侧边栏里的页面：仓库面板、自动化、无限画布、驾驭工程、Token 用量和额度。打开文件夹、克隆仓库和项目引导也在这里。除快捷键外，所有设置页面都有。

## 在对话中工作 {#work-in-a-conversation}

手机上看到的就是桌面上的同一个对话，输入框、[智能体设置](/zh/guide/conversations)和各种卡片都一样。智能体请求权限、提问或给出计划时，卡片会出现在输入框上方，在应用里手机还会振动。

右上角的面板按钮打开**文件与改动**：会话详情与计划、文件、差异、提交，项目的待办、议题和拉取请求，最后一个页签是**终端**，位于该对话的文件夹中。**⋯** 按钮可以重命名、置顶、导出或删除对话。

在终端里复制粘贴，请用**复制**和**粘贴**按钮。

## 通知 {#notifications}

在应用里打开**设置 → 常规**，开启**推送到这台设备**。可以选择哪些事件要通知：回合结束、权限请求、提问或错误。点通知会打开对应的对话。→ [哪些会推送](/zh/guide/remote-access#notifications)

通知内容在你的电脑上加密，到手机上才解开，Codeg 的推送服务以及 Apple、Google 都读不到。不想让标题出现在锁屏上，可以再开启**隐藏通知内容**。

每台电脑各有自己的开关。没有 Google Play 服务的 Android 手机，只能在应用打开时收到提醒。

## 不装应用 {#without-the-app}

用手机浏览器打开你的 Codeg 地址，手机和平板会自动进入触屏界面，地址是 `/mobile`。如果打开的是桌面布局，页面上会有一行提示，点**切换**即可。

把页面添加到主屏幕，就有了图标并能全屏显示。浏览器里的通知需要通过[中继](/zh/guide/remote-access#notifications)。

## 移除手机或电脑 {#remove-a-phone-or-a-computer}

- **手机丢了？** 在电脑上打开**设置 → 远程访问 → 设备**，移除它。所有连接方式会立即断开。→ [设备丢了怎么办](/zh/guide/remote-access#if-you-lose-a-device)
- **不再使用某台电脑？** 在应用的电脑列表里点 **⋯ → 移除**。应用也会请那台电脑忘记这部手机；如果它现在离线，之后会再试。

## 连不上时 {#if-it-won-t-connect}

- **「连不上 …」**：电脑休眠了、Codeg 没在运行，或者这台电脑只能从局域网连接而手机不在同一网络。最后一种情况，加一个中继就能解决。
- iOS 提示**无法访问本地网络**：在手机的「设置 → Codeg → 本地网络」中允许。
- **电脑上的 Codeg 版本太旧**：升级电脑上的 Codeg。
- **「请更新 Android System WebView」**：在 Google Play 更新后重新打开应用，需要 111 或更高版本。
- **证书不受信任**：`https://` 地址需要使用公共机构签发的证书。

更多情况见[远程访问](/zh/guide/remote-access#if-something-doesn-t-connect)。

## 相关内容 {#related}

- [远程访问](/zh/guide/remote-access)：中继、直接访问，以及远程设备能做什么。
- [远程控制](/zh/guide/conversations#continue-on-your-phone-—-remote-control)：这是另一回事，是 Claude Code 自带的功能，可以在 Claude 应用中继续某个会话。
- [聊天频道](/zh/guide/chat-channels)：改用 Telegram、飞书或微信驱动智能体。
- [隐私与安全](/zh/reference/privacy#relays-and-push)
