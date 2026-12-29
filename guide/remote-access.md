---
title: Remote Access
description: Use the Codeg on your computer from a phone or another computer — through SpaceRing's end-to-end encrypted relay, a relay of your own, or directly over your network.
---

# Remote Access

Your agents, projects and conversations stay on the computer Codeg runs on. **Remote access** lets a phone, a tablet or another computer use that Codeg: follow a long run from the sofa, approve a permission request on the train, start a task before you're back at your desk.

There are two kinds of way in, and you can have several on at once. A phone in the Codeg app picks whichever one can connect.

| | Works from | You need | How a device gets in |
| --- | --- | --- | --- |
| **SpaceRing relay** | any network | a SpaceRing account | scan a code, then **Allow** on the computer |
| **Self-hosted relay** | any network | a Linux server and a domain name | scan a code, then **Allow** on the computer |
| **Direct access** | the same network, or your own domain or VPN | nothing else | scan a code with the app, or open the address and enter the access token |

A **relay** needs no open port and no public address: your computer and your phone both connect out to it, and it passes the encrypted traffic between them. If you're unsure, start with the SpaceRing relay.

::: info Which version you need
Relays arrived in Codeg **0.56.0**. The [mobile app](/guide/mobile) needs **0.57.0** or later on the computer. Everything here works the same on a [`codeg-server`](/getting-started/deployment) opened in a browser by direct access.
:::

## Turn on the SpaceRing relay

1. Open **Settings → Remote access** and press **Turn on with SpaceRing relay** (**Turn on SpaceRing relay** if direct access is already on). The status bar's [remote access button](/reference/settings/remote-access#from-the-status-bar) offers the same thing.
2. Sign in to SpaceRing in the browser page that opens. Codeg carries on by itself when you're done.
3. The first time, **choose a region**. Codeg measures the delay from this computer to each one and marks the fastest as *Recommended*. Seoul, Tokyo, Dallas and Frankfurt are available at the time of writing.

The page then says **Reachable from any network**. You can change the region later from the same row, and paired devices follow by themselves.

Your SpaceRing plan limits how many computers can use the relay and how many devices each can have; the account row shows your numbers.

## Add a phone or another computer {#add-a-device}

Press **Add device** in Settings → Remote access, or in the status bar.

### Through a relay {#pair-through-a-relay}

On the **Any network · Scan to pair** tab:

1. **Scan the QR code.** Use **Scan code** in the Codeg app, or the phone's camera to open it in the browser. The page there also has **Open in the Codeg app**, if you'd rather go on in the app; it needs codeg-relay **0.1.7** or later. For another computer, press **Copy link** and open the link there.
2. **Compare the six digits.** Both screens show a code.
3. **If they match, click Allow** on the computer.

After that the device connects on its own. A code works for one device and lasts five minutes; the dialog shows a new one when it runs out.

::: warning Allow only what you just scanned
An allowed device can do what you can do at the computer: read and change code, use the terminal and run agents. Removing it later cuts off its access, but can't undo what it did. If a request appears that you didn't start, press **Deny**. One exception: a phone you already added may ask to add relay or LAN access, and is marked *Already one of your devices*. An unanswered request is denied after five minutes.
:::

### Directly {#add-directly}

On the **Direct access** tab, turn it on if it's off, then:

- **With the Codeg app:** scan the code, tap **Use anyway** if the phone warns about an unencrypted connection, and click **Allow** on the computer. The access token isn't in the code.
- **With a browser:** choose **Add manually**. Open the address on the other device and enter the access token once. After that the browser uses a token of its own.

### From your SpaceRing account

If the computer is signed in to SpaceRing with its relay on, the mobile app can list it for you: tap **Add from SpaceRing**, sign in with the same account, and pick the computer. There's no code to scan; you still click **Allow** on the computer.

You can turn that last step off in the SpaceRing row: **Devices signed in to the same SpaceRing account don't need confirmation**. It's off by default, because anyone who takes over your SpaceRing account could then fully control the computer.

## Use it from a browser

A browser that paired through a relay opens Codeg at that relay's address. Bookmark it, or add it to the home screen.

- **On an iPhone or iPad, add it to the Home Screen.** Safari deletes the pairing if you use it for seven days without opening the page. The Home Screen version keeps it, but doesn't share Safari's data, so pair once more inside it: the relay's page shows the steps and has **Copy pairing link**.
- **One tab at a time.** Opening Codeg in a second tab asks whether to move it there.
- **The first load takes longer**, since the interface itself comes from your computer. Later visits are quicker.
- **Uploads are limited to 512 MB** per file through a relay.
- It needs Safari 17, Chrome 137, Edge 137 or Firefox 130 or later, and not a private window.

For daily use on a phone, the [mobile app](/guide/mobile) is the easier choice.

## Get notified {#notifications}

A paired device can get a push notification when a turn finishes, an agent asks for permission or has a question, a [connection](/guide/connections#when-one-runs-out) runs out and Codeg asks how to go on, or something fails, even with Codeg closed. Set it up on that device, under **Settings → General → Push to this device**: turn it on, choose the events, and press **Send a test push**. **Hide notification contents** leaves out the conversation title and the agent.

A finished turn or an error is pushed for conversations you drive yourself, not for automations, board tasks, assistants or delegated work. A device that's showing Codeg at that moment isn't notified.

- **In the mobile app**, notifications work whether the phone is connected directly or through a relay. Android needs Google Play services.
- **In a browser**, they work for devices paired through a relay. An iPhone or iPad needs iOS 17 and the page on the Home Screen. Chrome delivers through Google's FCM, which your computer has to be able to reach.

## If you lose a device

[Remove it](/reference/settings/remote-access#devices) at once: every way in for that device stops working.

Treat a lost phone that was unlocked as you would a lost computer. Whoever holds it can run commands and agents on your computer as you. If someone may have used it, also regenerate the access token, [reset the identity](/reference/settings/remote-access#reset-the-identity), and check the device list for anything you don't recognise.

In everyday use, a device that came in through a relay doesn't get the controls for who gets in. Adding and approving devices, relays, direct access, the access token, the computer's SpaceRing sign-in and command-line access say **Manage it on the computer**. That keeps a phone from letting another device in by accident; it doesn't hold back someone who can use its terminal. A browser added by direct access has to enter the access token for most of these.

## Is it private? {#is-it-private}

Traffic between your device and your computer is **end-to-end encrypted**, with keys only those two hold. The relay forwards ciphertext, and sees your network addresses, when you connect and roughly how much passes.

One thing to know about **browsers**: the page that does the encrypting is loaded from the relay's own site. Whoever runs that relay could, in principle, serve a page that isn't honest. For SpaceRing's relay you're trusting SpaceRing with that; with [your own relay](/guide/relay-hosting) you're trusting yourself. The **mobile app** carries that code inside the app instead, so the relay can't replace it.

→ [Privacy & Security](/reference/privacy#relays-and-push)

## If something doesn't connect

- **The status says SpaceRing needs you to sign in again, or needs re-authorization.** Press the button beside it. Paired devices come back without scanning again.
- **"Your computer is offline."** The computer is asleep, Codeg isn't running, or the relay is off. If you rely on it while you're away, set the computer not to sleep.
- **"Over the device limit".** The relay has no room for another device. Remove one you no longer use under **Devices**.
- **Pairing or sign-in fails right away.** Check the computer's clock: more than five minutes off is enough to break it, and the page warns you.
- **The device says it's no longer accepted.** It was removed, or the [remote access identity](/reference/settings/remote-access#reset-the-identity) was reset. Add it again.
- **Direct access works on the computer but not on the phone.** Check that it listens on **All interfaces**, that both are on the same network, and that the firewall lets the port through.
- **The relay is slow or keeps dropping behind a proxy.** Since **0.61.0** relays can [bypass the network proxy](/reference/settings/remote-access#relay-proxy).

## Related

- [Codeg on Your Phone](/guide/mobile) — the iOS and Android app, and the touch interface.
- [Host Your Own Relay](/guide/relay-hosting) — run `codeg-relay` on a server of yours.
- [Settings → Remote access](/reference/settings/remote-access) — each control, the port and token, and the device list.
- [Deployment](/getting-started/deployment) — run Codeg itself on a server.
