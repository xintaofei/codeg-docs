---
title: Remote access
description: The Remote access settings screen — the SpaceRing relay, self-hosted relays, whether relays use the network proxy, direct access with its port and token, and the devices that can reach this computer.
---

# Remote access

**Settings → Remote access** decides how other devices reach this Codeg, and which ones may. For what to choose and how to pair a phone, start with the [Remote Access guide](/guide/remote-access); this page goes through the controls.

::: info This used to be Web Service
Until 0.55.0 the screen was called **Web Service** and had only what is now [Direct access](#direct-access). Your port, address and token carried over.
:::

It works in the desktop app and in a browser on a `codeg-server`. Opened through a relay it only says **Manage it on the computer**, and a [remote-workspace window](/guide/workspace#desktop-and-browser) doesn't list it: remote access is managed on the machine it belongs to.

## The status card

The card at the top answers one question: can other devices reach this computer now?

- **Reachable from any network** — a relay is connected. It lists what's in use.
- **Only reachable through direct access** — no relay is connected, so a device has to be on your network or come through your own domain.
- **Other devices can't reach this computer right now** — a relay is on but hasn't connected yet.
- An amber card names a problem and has a button for the fix, such as **Sign in again** or **Choose a region**.

It also shows how many devices are using Codeg at the moment. **Add device** opens the [pairing dialog](/guide/remote-access#add-a-device).

## Connection methods

Each method has its own switch, and several can be on together.

### SpaceRing relay {#spacering-relay}

Before you've signed in, the row's button is **Sign in and turn on**. After that it's a switch, and the row opens to show:

- **Region** — which SpaceRing region this computer connects through, with its delay. **Refresh** measures again. Choose the one nearest you and your devices; paired devices follow when you change it.
- **Account** — the SpaceRing account in use and what its plan allows. **Manage in System settings** goes to the account card in [System](/reference/settings/system).
- **Devices signed in to the same SpaceRing account don't need confirmation** — off by default. With it on, a phone signed in to your account can add this computer without anyone clicking **Allow** here. Whoever gets into that account can too.

Signing out of SpaceRing disconnects the devices that use this relay until you sign in again.

### Self-hosted relays {#self-hosted-relays}

**Add self-hosted relay → Add** takes the link your relay printed when it first started, `https://relay.example.com/#key=crk_…`. **Check and add** confirms that a compatible relay answers there and accepts the key before saving it. You can add up to five, each with a switch, a name and a delete button.

→ [Host Your Own Relay](/guide/relay-hosting)

### Direct access {#direct-access}

Codeg listens on a port of this computer, and a browser or the mobile app connects to it. This is the former Web Service. The switch turns it on and off, and Codeg remembers it: if it was on when you quit, it's on after the next start.

With **All interfaces** as the address, turning it on asks **Open Codeg to the local network?** first, because every device on that network can then try to connect.

The row shows the address, with **Copy** and **Open**. If the computer has several addresses, click it to choose which one to show; all of them work. Open the row for the settings:

- **Access token** — what a new browser enters the first time. Show, copy or regenerate it. Regenerating stops the old token at once, but devices you already added keep working. Leave the field empty to have one generated.
- **Port** — **3080** by default. Ports below 1024 usually need administrator rights.
- **Listen on** — **All interfaces (0.0.0.0)** or **This computer only (127.0.0.1)**. Choose the second when a reverse proxy, VPN or Tailscale Serve on this computer does the exposing.

Turn direct access off to change the port or address. If another program holds the port, the row says so; pick another, or close that program.

In a browser on a `codeg-server` there's nothing to switch, since you're using it to see the page. Port and address come from [`CODEG_PORT` and `CODEG_HOST`](/getting-started/configuration#core-settings). The token is `CODEG_TOKEN`, or the one the server printed at startup; a browser added as a device isn't shown it here.

::: warning Plain HTTP
Direct access has no encryption of its own. On a network you don't trust, put HTTPS or a VPN in front of it, or use a relay.
:::

## Devices {#devices}

Every phone and browser that can reach this computer, with when it was last seen and how it gets in: **QR paired** through a relay, **Direct access**, or both. **Notifications** marks one that receives pushes.

- **Rename** a paired device, or **Remove** any device. A removed device is disconnected at once and has to be added again. A phone with both routes loses both.
- **Remove all direct-access browsers** clears every direct-access device in one go, phones added with the app included. A phone that also has a relay route loses that too. Devices that only use a relay stay.
- A device unused for **90 days** is removed by itself. Only time when this computer is on counts.
- Direct access holds up to **64** devices. Past that a new browser can still get in with the token, but isn't listed until you make room; the mobile app is refused.

## Relays and the network proxy {#relay-proxy}

New in **0.61.0**: **Advanced → Reach relays through the network proxy**. It's on by default, so relay connections use the proxy set in [System settings](/reference/settings/system), as before. Turn it off if the proxy slows the relay down or breaks the connection, and Codeg connects to relays directly. It applies to every relay, SpaceRing's and your own, and changing it reconnects them all.

## Reset the identity {#reset-the-identity}

**Advanced → Reset identity** gives this computer a new identity for relays. Use it if you think the old one leaked. Every device paired through a relay is disconnected and has to pair again, and a phone with both routes loses both. Devices that only use direct access aren't affected.

## From the status bar {#from-the-status-bar}

The remote access button near the right end of the [status bar](/guide/workspace#the-layout) is green while a way in is working and amber when something needs you. A number beside it counts the devices in use.

Click it to see how far this Codeg reaches, which devices are connected, and a switch for each method. **Add device** and **Remote access settings** are there too, and a problem comes with its fix.

It isn't shown in a remote-workspace window or when you came in through a relay.

## On a server {#on-a-server}

In a browser that was added as a device, the actions that decide who gets in, such as switching relays or their use of the proxy, pairing, approving and resetting the identity, ask for the **access token** each time. It's used for that one action and not stored. Removing or renaming a device and deleting a relay don't ask.

For a server without anyone at a screen, set [`CODEG_RELAY_LINKS`](/getting-started/configuration#core-settings) to add self-hosted relays at startup.

## Good to know

- **None of this syncs or restores.** Relays, devices and the direct-access settings stay out of [configuration sync](/reference/settings/system#configuration-sync), and restoring a [backup](/reference/settings/system#backup-restore) keeps the ones this computer has.
- **Webhooks arrive by direct access.** The desktop app receives the [Repository panel's webhooks](/guide/repository#set-up-the-webhook) only while direct access is on and the forge can reach it. A relay doesn't carry them.
- **Quitting closes it.** Remote access works while Codeg is running.

## Related

- [Remote Access](/guide/remote-access) — choosing a method, pairing and notifications.
- [Codeg on Your Phone](/guide/mobile) — the mobile app.
- [Deployment](/getting-started/deployment) — run Codeg headlessly on a server.
- [Privacy & Security](/reference/privacy#exposing-codeg-to-the-network) — what each way in exposes.
- [Reference overview](/reference/) — the full 15-screen Settings map.
