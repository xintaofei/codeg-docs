---
title: 自建中继
description: 用 Docker Compose 或单个可执行文件在 Linux 服务器上运行 codeg-relay，连接 Codeg，并保持更新和安全。
---

# 自建中继 {#host-your-own-relay}

中继让你的设备可以从任何网络访问你的电脑。你可以使用 [SpaceRing 的中继](/zh/guide/remote-access#turn-on-the-spacering-relay)，也可以自己运行 **`codeg-relay`**，让连接只经过你自己的机器。（手机应用的[通知](/zh/reference/privacy#relays-and-push)仍会以加密形式经过 Codeg 的推送服务以及 Apple 或 Google。）它占用很小，不需要数据库，一个中继可以供多台电脑使用。

这里说的只是中继。如果想把 Codeg 本身运行在服务器上，见[部署](/zh/getting-started/deployment)。

## 准备工作 {#what-you-need}

- 一台公网可访问的 **Linux** 机器，x64 或 arm64，小型 VPS 就够用。
- 一个指向它的**域名**，例如 `relay.example.com`。
- 开放 **80 和 443** 端口。
- 浏览器信任的证书。用 Compose 部署会自动申请；自签名证书不能用。

## 用 Docker Compose 部署 {#docker-compose}

这个 Compose 文件把中继放在 Caddy 后面，由 Caddy 申请和续期证书。

```bash
curl -fsSLO https://raw.githubusercontent.com/spacering-net/codeg/main/docker-compose.relay.yml
echo "DOMAIN=relay.example.com" > .env
docker compose -f docker-compose.relay.yml up -d
```

第一次启动时，中继会打印一次带访问密钥的链接：

```bash
docker compose -f docker-compose.relay.yml logs codeg-relay | grep '#key='
# https://relay.example.com/#key=crk_…
```

把这个链接存进密码管理器，它就是你这个中继的钥匙。它会留在容器日志里，直到日志轮转。重新创建容器可以清掉：

```bash
docker compose -f docker-compose.relay.yml up -d --force-recreate codeg-relay
```

请保留 `relay-data` 和 `caddy-data` 两个卷，前者存密钥，后者存证书。

## 在 Codeg 中添加 {#connect-codeg-to-it}

1. 在 Codeg 中打开**设置 → 远程访问**，在**添加自建中继**一行点**添加**。
2. 粘贴完整链接，点**检查并添加**。有问题时 Codeg 会说明原因：不是中继、证书不受信任，或密钥被拒绝。
3. 点**添加设备**，[配对手机或浏览器](/zh/guide/remote-access#pair-through-a-relay)。

一个 Codeg 最多可以有 5 个自建中继，另外还能用 SpaceRing 的。设备会使用能连上的那一个，所以多加一个中继可以互为备份。

`codeg-server` 前没有屏幕时，把 `CODEG_RELAY_LINKS` 设为这个链接，多个用逗号分隔。中继会在启动时添加并开启。添加时不做检查，请之后到设置里看一下状态。每次添加设备，都需要一个能直接访问服务器的浏览器和访问令牌。如果服务器只监听 `127.0.0.1`，请先建立 SSH 隧道：`ssh -L 3080:127.0.0.1:3080 you@server`，再打开 `http://localhost:3080`。

::: warning 在浏览器里，一个中继地址只对应一台电脑
浏览器按网站保存配对，而你的中继是一个网站。在同一个浏览器里配对第二台电脑时，会询问是否替换第一台。想在一个浏览器里访问多台电脑，请给每台电脑配一个独立域名的中继，或使用不同的浏览器配置文件。SpaceRing 中继和[手机应用](/zh/guide/mobile)没有这个限制。
:::

## 不使用 Docker {#single-binary}

每个[中继版本](https://github.com/spacering-net/codeg/releases?q=relay-v&expanded=true)都提供 x64 和 arm64 的可执行文件，需要 glibc 2.35 以上，例如 Ubuntu 22.04 或 Debian 12。

```bash
V=0.1.7; ARCH=x64   # or arm64
base=https://github.com/spacering-net/codeg/releases/download/relay-v$V
curl -fsSLO "$base/codeg-relay-linux-$ARCH.tar.gz"
curl -fsSLO "$base/codeg-relay-linux-$ARCH.tar.gz.sha256"
sha256sum -c "codeg-relay-linux-$ARCH.tar.gz.sha256"
tar xzf "codeg-relay-linux-$ARCH.tar.gz"
sudo install "codeg-relay-linux-$ARCH/codeg-relay" /usr/local/bin/
```

作为服务运行，写入 `/etc/systemd/system/codeg-relay.service`：

```ini
[Unit]
Description=Codeg relay
After=network-online.target
Wants=network-online.target

[Service]
User=codeg-relay
StateDirectory=codeg-relay
StateDirectoryMode=0700
ExecStart=/usr/local/bin/codeg-relay serve \
  --listen 127.0.0.1:8080 \
  --public-url https://relay.example.com \
  --data-dir /var/lib/codeg-relay \
  --trust-proxy
TimeoutStopSec=40
Restart=on-failure
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
```

```bash
sudo useradd --system --home-dir /var/lib/codeg-relay --shell /usr/sbin/nologin codeg-relay
sudo systemctl daemon-reload
sudo systemctl enable --now codeg-relay
journalctl -u codeg-relay | grep '#key='
```

链接会留在系统日志里，能读日志的人都能看到密钥。`sudo journalctl --rotate && sudo journalctl --vacuum-time=1s` 可以清掉，但也会清掉这台机器上其他已归档的日志。

中继使用普通 HTTP，需要在前面放一个 HTTPS 代理。用 Caddy 时，完整配置只有这些：

```text
relay.example.com {
	reverse_proxy 127.0.0.1:8080
}
```

使用 nginx 或其他代理时：放行 WebSocket 升级，把读取超时设长（一小时），把 `X-Forwarded-For` 设为客户端地址，不要缓存或改写响应。[完整的部署文档](https://github.com/spacering-net/codeg/blob/main/docs/relay-hosting.md)中有 nginx 的完整示例。

## 日常维护 {#look-after-it}

**更新。** 中继的版本与 Codeg 的版本相互独立。随 Codeg 0.61.0 发布的 **0.1.7** 在手机相机打开的页面上加了**在 Codeg App 中打开**，浏览器里的通知也会说明对话为什么停下。更旧的中继可以配 Codeg 0.61.0 使用，0.1.7 也可以配更旧的 Codeg。

```bash
docker compose -f docker-compose.relay.yml pull
docker compose -f docker-compose.relay.yml up -d
```

中继停止前会给已有连接留 30 秒，恢复后设备会自动重连。

**更换密钥。** 密钥泄露或丢失时：

```bash
docker compose -f docker-compose.relay.yml exec codeg-relay \
  codeg-relay key rotate --data-dir /data
```

它会打印新的链接。仍在使用旧密钥的电脑几秒内就会断开；在 Codeg 中删除这个中继，再用新链接添加。不使用 Docker 时，运行 `sudo -u codeg-relay codeg-relay key rotate --data-dir /var/lib/codeg-relay`。

**检查。** 访问 `https://relay.example.com/v1`，会返回中继的版本和 `"auth":"access-key"`。能看到它，就说明代理工作正常。

## 选项 {#options}

写在 `serve` 后面，或设置环境变量：`CODEG_RELAY_` 加上大写的选项名，例如 `CODEG_RELAY_MAX_DEVICES`。

| 选项 | 默认值 | 作用 |
| --- | --- | --- |
| `--public-url` | *（必填）* | 设备使用的 `https://` 地址，必须与粘贴到 Codeg 的链接一致。 |
| `--listen` | `127.0.0.1:8080` | 普通 HTTP 的监听地址和端口。容器中为 `0.0.0.0:8080`。 |
| `--data-dir` | *（必填）* | 保存密钥哈希的位置。设置了 `CODEG_RELAY_ACCESS_KEY` 时可以省略。 |
| `--trust-proxy` | 关闭 | 从 `X-Forwarded-For` 读取客户端地址。只有在中继必须经过你的代理才能访问时才开启。 |
| `--max-devices` | `64` | 每台电脑可配对的设备数。`0` 表示不限。 |
| `--max-conns` | `64` | 每台电脑的同时连接数。`0` 表示不限。 |
| `--max-bps` | `0` | 每台电脑每秒的字节数，两个方向合计。`0` 表示不限。 |
| `--max-sockets` | `4096` | 整个中继同时保持的连接数。 |
| `--metrics-listen` | 关闭 | 在单独的地址上提供 Prometheus 指标。 |

设置 `CODEG_RELAY_ACCESS_KEY` 可以自己指定密钥，格式为 `crk_` 加 43 个字符。要更换这样的密钥，修改变量后重启即可。

## 中继能看到什么 {#what-the-relay-can-see}

它读不到经过的内容，数据在你的设备和电脑之间是加密的。它能看到地址、时间和数据量，并且负责提供**浏览器**用来配对和解密的页面。控制这台机器的人可以改动那个页面，所以请像保护电脑一样保护这台服务器。中继换了域名后，需要重新配对设备。

→ [是否私密](/zh/guide/remote-access#is-it-private)

## 相关内容 {#related}

- [远程访问](/zh/guide/remote-access)
- [设置 → 远程访问](/zh/reference/settings/remote-access)
- [中继协议](https://github.com/spacering-net/codeg/blob/main/docs/relay-protocol.md)：供实现者参考。
