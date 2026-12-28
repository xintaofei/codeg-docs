---
title: Download and install
description: Download Codeg for macOS, Windows, Linux, iPhone, iPad, or Android, then connect to your workspace and run your first session.
---

# Download and install

Codeg has two complementary parts. The **desktop app** runs agents and projects on macOS, Windows, or Linux. The **mobile app** for iOS and Android opens that Codeg on your phone or tablet, so you can keep a task moving away from your computer.

## Desktop app

Install the desktop app when you want Codeg and its agents to run on this computer. To run Codeg headlessly on a dedicated machine instead, see [Deployment](/getting-started/deployment).

Updating an existing installation? Read [Upgrade Codeg](/getting-started/upgrading) first: upgrading from 0.56.0 or earlier migrates the database, and going back to an older version needs a copy of the data directory made before the upgrade.

<Download />

## Mobile apps

Use the mobile app to start and follow conversations, answer permission requests, review changes and get notified when an agent needs you. It isn't an agent runtime of its own: your files, agent CLIs, and conversations stay on the machine running Codeg.

<MobileDownload />

On Android, open the downloaded `.apk` and allow installation from your browser or file manager if Android asks. A SHA-256 checksum is published beside it. If you have the 1.x app, install 2.0 over it: it takes over your saved servers.

### Connect a mobile app {#connect-a-mobile-app}

1. **Update Codeg on the computer** to 0.57.0 or later.
2. **Turn on remote access.** On the computer, open **Settings → Remote access**. The SpaceRing relay works from any network; direct access works on the same one.
3. **Add the computer.** Press **Add device** there, choose **Scan code** in the app, and click **Allow** on the computer.

→ [Codeg on Your Phone](/guide/mobile) · [Remote Access](/guide/remote-access)

## Install the desktop app

### macOS

The macOS build is signed with an Apple Developer ID and **notarized by Apple**, so it opens without any Gatekeeper workaround.

1. Open the `.dmg` — pick **aarch64** for Apple Silicon (M-series) or **x64** for Intel.
2. Drag **Codeg** into **Applications**.
3. Launch it from Applications or Spotlight. macOS may ask you to confirm opening an app downloaded from the internet the first time.

### Windows

1. Run the `…_x64-setup.exe` you downloaded (or the `arm64` installer on Arm devices).
2. If **SmartScreen** shows an "unknown publisher" notice, choose **More info → Run anyway** — the installer isn't yet distributed with an Authenticode certificate.
3. Codeg installs and appears in your Start menu. Updates apply passively (see below).

### Linux

- **AppImage (x64):** make it executable and run it —
  ```bash
  chmod +x codeg_*_amd64.AppImage
  ./codeg_*_amd64.AppImage
  ```
- **Debian / Ubuntu:** `sudo apt install ./codeg_*_amd64.deb`
- **Fedora / RHEL:** `sudo dnf install ./codeg-*.x86_64.rpm`

Codeg's UI runs on a **WebKitGTK** runtime (`libwebkit2gtk-4.1`). The `.deb` / `.rpm` packages pull it in automatically; for the AppImage, install it yourself if it isn't already present. No AppImage is published for arm64 — use the `.deb` or `.rpm` there.

## Desktop system requirements

- A 64-bit desktop OS: **macOS** (Apple Silicon or Intel), **Windows 10/11**, or a modern **Linux** distribution with WebKitGTK.
- To *drive* agents you need at least one agent CLI. Codeg finds the ones you already have and can install most of the others for you, on its welcome page or in **Settings → Agents**. Its own copies of **Claude Code**, **Codex**, **Pi** and **OpenCode** need nothing else; agents that run through `npx` expect **Node.js** on your `PATH`. Four, **Kiro CLI**, **ZCode**, **TRAE CLI** and **MiniMax Code**, you install with their vendors' own installers, and Codeg picks them up from there. See [Supported Agents](/guide/supported-agents).

::: tip Multi-agent delegation works out of the box
The desktop app bundles the `codeg-mcp` companion, so [multi-agent collaboration](/guide/multi-agent) is available immediately — no extra setup.
:::

## First desktop session

The first time you open Codeg, its **welcome** page takes you from a fresh install to a running session:

1. **Set up an agent.** Codeg looks for the agents on your computer and lists what each still needs, with a button for it — **Install**, **Sign in**. One that's ready is enough. → [Set up your agents the first time](/guide/agents#first-run)
2. **Bring in your history**, if you like: the sessions your agents have already saved on this computer. → [Conversation Aggregation](/guide/aggregation)
3. **Start a session.** Open a project folder, choose your agent and model in the composer, and send your first prompt. To use an API key instead of a subscription, open the agent in **Settings → Agents** and click **Add connection**. → [Connections](/guide/connections)

**Welcome and setup** in the workspace opens this page again later.

## Staying up to date

- **iPhone and iPad:** updates arrive through the App Store.
- **Android:** download the new APK from the [mobile releases](https://github.com/spacering-net/codeg/releases?q=mobile-v&expanded=true) and install it over the old one.
- **Desktop:** **Settings → System → Software Update** downloads the signed release and restarts Codeg — on Windows, by closing it and letting the installer reopen it. Since **0.36.0** an update installs only if its signature names the version on offer. See [System settings](/reference/settings/system#software-update).

## Other ways to connect

- **Use Codeg from a terminal or CI job** — `codeg-cli`, bundled since **0.38.0**, runs agents through your desktop app or server and saves each run as a conversation. → [Command Line](/guide/command-line)
- **Use your desktop app from a browser** — turn on **Settings → Remote access** and open your Codeg from another computer, over your own network or through an encrypted relay. No separate server needed. → [Remote Access](/guide/remote-access)
- **Run it on a dedicated server** — for headless or team use, deploy `codeg-server` and use Codeg from any browser. → [Deployment](/getting-started/deployment)
- **Build from source** — see the [Development](/reference/development) guide.

## Next steps

- [**Supported Agents**](/guide/supported-agents) — which agents Codeg aggregates, and where each keeps its sessions.
- [**Guide**](/guide/) — multi-agent collaboration, chat channels, automations, and more.
- [**Configuration**](/getting-started/configuration) — environment variables and runtime options.
