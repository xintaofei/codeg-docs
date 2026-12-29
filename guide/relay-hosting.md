---
title: Host Your Own Relay
description: Run codeg-relay on a Linux server with Docker Compose or a single binary, connect Codeg to it, and keep it updated and secure.
---

# Host Your Own Relay

A relay lets your devices reach your computer from any network. You can use [SpaceRing's](/guide/remote-access#turn-on-the-spacering-relay), or run **`codeg-relay`** yourself so the connection only passes through your own machine. (The mobile app's [notifications](/reference/privacy#relays-and-push), encrypted, still go through Codeg's push service and Apple or Google.) It's small, needs no database, and one relay can serve several computers.

This is only the relay. To run Codeg itself on a server, see [Deployment](/getting-started/deployment).

## What you need

- A **Linux** machine reachable from the internet, x64 or arm64. A small VPS is enough.
- A **domain name** pointing at it, such as `relay.example.com`.
- Ports **80 and 443** open.
- A certificate that browsers trust. The Compose setup gets one for you. A self-signed certificate doesn't work.

## Set it up with Docker Compose {#docker-compose}

The Compose file runs the relay behind Caddy, which gets and renews the certificate.

```bash
curl -fsSLO https://raw.githubusercontent.com/spacering-net/codeg/main/docker-compose.relay.yml
echo "DOMAIN=relay.example.com" > .env
docker compose -f docker-compose.relay.yml up -d
```

On its first start the relay prints a link with its access key, once:

```bash
docker compose -f docker-compose.relay.yml logs codeg-relay | grep '#key='
# https://relay.example.com/#key=crk_…
```

Save the link in a password manager. It's the key to your relay, and it stays in the container's logs until they rotate. Recreate the container to clear them:

```bash
docker compose -f docker-compose.relay.yml up -d --force-recreate codeg-relay
```

Keep the `relay-data` and `caddy-data` volumes. The first holds the key, the second the certificates.

## Connect Codeg to it

1. In Codeg, open **Settings → Remote access** and press **Add** on the **Add self-hosted relay** row.
2. Paste the whole link and press **Check and add**. If something is wrong, Codeg says what: not a relay, an untrusted certificate, a rejected key.
3. Press **Add device** and [pair your phone or browser](/guide/remote-access#pair-through-a-relay).

A Codeg can have up to five relays of its own, plus SpaceRing's. Devices use whichever connects, so a second relay covers for the first.

On a `codeg-server` without a screen, set `CODEG_RELAY_LINKS` to the link, or several separated by commas. The relays are added and switched on at startup. They aren't checked first, so look at the status in Settings afterwards. Adding a device always takes a browser with direct access to the server, and its access token. If the server only listens on `127.0.0.1`, open it through an SSH tunnel: `ssh -L 3080:127.0.0.1:3080 you@server`, then `http://localhost:3080`.

::: warning In a browser, one relay address holds one computer
A browser remembers the pairing per site, and your relay is one site. Pairing a second computer in the same browser asks to replace the first. To reach several from one browser, give each its own relay domain or use separate browser profiles. SpaceRing's relay and the [mobile app](/guide/mobile) don't have this limit.
:::

## Without Docker {#single-binary}

Each [relay release](https://github.com/spacering-net/codeg/releases?q=relay-v&expanded=true) has a binary for x64 and arm64. It needs glibc 2.35 or later, such as Ubuntu 22.04 or Debian 12.

```bash
V=0.1.7; ARCH=x64   # or arm64
base=https://github.com/spacering-net/codeg/releases/download/relay-v$V
curl -fsSLO "$base/codeg-relay-linux-$ARCH.tar.gz"
curl -fsSLO "$base/codeg-relay-linux-$ARCH.tar.gz.sha256"
sha256sum -c "codeg-relay-linux-$ARCH.tar.gz.sha256"
tar xzf "codeg-relay-linux-$ARCH.tar.gz"
sudo install "codeg-relay-linux-$ARCH/codeg-relay" /usr/local/bin/
```

Run it as a service, in `/etc/systemd/system/codeg-relay.service`:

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

The link stays in the journal, where anyone who can read it finds the key. `sudo journalctl --rotate && sudo journalctl --vacuum-time=1s` clears it, along with the machine's other archived logs.

The relay speaks plain HTTP, so put an HTTPS proxy in front. With Caddy that's the whole configuration:

```text
relay.example.com {
	reverse_proxy 127.0.0.1:8080
}
```

With nginx or another proxy: pass WebSocket upgrades, set a long read timeout (an hour), set `X-Forwarded-For` to the client's address, and don't cache or rewrite responses. The [full hosting reference](https://github.com/spacering-net/codeg/blob/main/docs/relay-hosting.md) has a complete nginx example.

## Look after it

**Update.** Relay releases are separate from Codeg's. **0.1.7**, out with Codeg 0.61.0, adds **Open in the Codeg app** to the page a phone's camera opens, and notifications in a browser say why a conversation stopped. Older relays work with Codeg 0.61.0 too, and 0.1.7 works with an older Codeg.

```bash
docker compose -f docker-compose.relay.yml pull
docker compose -f docker-compose.relay.yml up -d
```

A relay that's stopping gives open connections 30 seconds, and devices reconnect by themselves once it's back.

**Replace the key** if it leaked or you lost it:

```bash
docker compose -f docker-compose.relay.yml exec codeg-relay \
  codeg-relay key rotate --data-dir /data
```

It prints a new link. Computers using the old key are cut off within seconds; delete the relay in Codeg and add it again with the new link. Without Docker, run `sudo -u codeg-relay codeg-relay key rotate --data-dir /var/lib/codeg-relay`.

**Check it.** `https://relay.example.com/v1` answers with the relay's version and `"auth":"access-key"`. If that works, your proxy is passing requests through.

## Options

Pass them after `serve`, or set the environment variable `CODEG_RELAY_` plus the name in capitals, for example `CODEG_RELAY_MAX_DEVICES`.

| Option | Default | What it does |
| --- | --- | --- |
| `--public-url` | *(required)* | The `https://` address devices use. It has to match the link you paste into Codeg. |
| `--listen` | `127.0.0.1:8080` | Address and port for plain HTTP. The container listens on `0.0.0.0:8080`. |
| `--data-dir` | *(required)* | Where the hashed key is kept. Not needed with `CODEG_RELAY_ACCESS_KEY`. |
| `--trust-proxy` | off | Takes the client's address from `X-Forwarded-For`. Use it only when the relay can't be reached except through your proxy. |
| `--max-devices` | `64` | Paired devices per computer. `0` means no limit. |
| `--max-conns` | `64` | Connections at once per computer. `0` means no limit. |
| `--max-bps` | `0` | Bytes per second per computer, both directions together. `0` means no limit. |
| `--max-sockets` | `4096` | Connections the whole relay holds open. |
| `--metrics-listen` | off | Serves Prometheus metrics on a separate address. |

`CODEG_RELAY_ACCESS_KEY` sets the key yourself, as `crk_` and 43 characters, instead of a generated one. To replace such a key, change the variable and restart.

## What the relay can see

It can't read what passes through: that's encrypted between your device and your computer. It does see addresses, times and amounts, and it serves the page a **browser** uses to pair and decrypt. Whoever controls the machine could change that page, so keep the server as safe as the computer behind it. If you move the relay to another domain, pair the devices again.

→ [Is it private?](/guide/remote-access#is-it-private)

## Related

- [Remote Access](/guide/remote-access)
- [Settings → Remote access](/reference/settings/remote-access)
- [Relay protocol](https://github.com/spacering-net/codeg/blob/main/docs/relay-protocol.md) — for implementers.
