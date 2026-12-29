---
title: Codeg on Your Phone
description: Use Codeg from an iPhone, iPad or Android device — add your computer, find your way around the touch interface, approve requests and get notifications.
---

# Codeg on Your Phone

The Codeg app for iOS and Android opens the Codeg running on **your** computer or server, in an interface made for touch. The agents and the files stay there; the phone is a window onto them. The same interface opens in a phone's browser too, without the app.

<div class="phone-shots">
  <img src="/images/mobile-sessions-en.jpg" width="720" height="1566" alt="The Sessions tab, with three conversations that have new results" loading="lazy">
  <img src="/images/mobile-permission-en.jpg" width="720" height="1566" alt="An agent asking to edit a file, with the change shown and Allow and Reject buttons" loading="lazy">
  <img src="/images/mobile-result-en.jpg" width="720" height="1566" alt="A finished turn, with its reply and the files it changed" loading="lazy">
</div>

## Before you start

- **Codeg 0.57.0 or later on the computer.** Update it first; the app can't open an older one.
- **The app.** iOS and iPadOS 17.4 or later, from the App Store as **Codeg Client**. Android 11 or later, as an APK. → [Download](/getting-started/installation#mobile-apps)
- **A way in.** Turn on [remote access](/guide/remote-access) on the computer: a relay to reach it from anywhere, direct access for the same network, or both.

Because the interface comes from your computer, most new features reach the phone when you update Codeg there, not when you update the app.

## Add your computer {#add-your-computer}

On the computer, open **Settings → Remote access** and press **Add device**. Then, in the app, choose one of three:

- **Scan code.** Point the camera at the code. Through a relay, check that both screens show the same six digits. For a direct-access code over plain `http://`, tap **Use anyway** first. Then click **Allow** on the computer.
- **Add from SpaceRing.** Sign in with the account your computer uses for the relay and pick it from the list, then click **Allow** on the computer. On Android, the app may first ask you to let it open `codeg.app` links; it shows the steps.
- **Enter address.** Type the address and the access token of [direct access](/reference/settings/remote-access#direct-access), such as `192.168.1.5:3080`. You can paste a pairing link here too. Over plain `http://` the app warns you first, because others on the same network can read the token.

Scan once and the app asks the computer for the other way in too, so one computer shows as **LAN + relay**. With both, it tries the local network first and falls back to the relay. To force one, use the computer's **⋯** menu → **Connect via**.

::: info Scanned a relay code? The local network waits for your OK
If the computer's local address is plain `http://`, the app keeps to the relay until you agree. Choose **⋯ → Connect via → LAN**, tap **Use anyway**, then set it back to **Automatic**.
:::

Add as many computers as you like. The app opens the last one you used, and since app version **2.2.0** a computer reached through a relay or `https://` shows its page at once while the app connects behind it. To change, go to **Settings → Switch computer**.

::: tip Coming from the 1.x app
Update over it. On first start, 2.0 takes over the servers you had saved and their tokens, and adds each one as soon as it can be reached. A plain `http://` address waits for you to agree to it.
:::

## Find your way around

A phone has four tabs along the bottom and a button for a new conversation. A tablet puts the list and what you opened side by side, with the tabs on a rail when there's room.

- **Sessions** — your conversations, with the ones that **need you** near the top, then those running, those with **new results**, and the rest by date. Pinned ones come first. Press and hold a row for its actions. The filter narrows the list to a project, to chats or to tags, and **Mark all read** clears the new results. The search button finds conversations by their titles and, since Codeg **0.61.0**, by [what was said in them](/guide/conversations#find-what-was-said); a result opens at that message, and you can narrow the search to a project or an agent.
- **Assistant** — your [personal assistants](/guide/assistants).
- **Tasks** — tap the title to switch between your [to-dos](/guide/tasks), pull requests and issues.
- **Settings** — the computer and its SpaceRing account, agents and models, preferences, and the pages the desktop keeps in its sidebar: the repository panel, automations, the canvas, Harness Engineering, token usage and subscription limits. Opening a folder, cloning a repository and Project Boot are here too. Every Settings screen is included except keyboard shortcuts.

## Work in a conversation

It's the same conversation as on the desktop, with the same composer, [agent settings](/guide/conversations) and cards. When an agent asks for permission, asks a question or presents a plan, the card appears above the message box, and in the app the phone vibrates.

With Codeg **0.61.0** on the computer, the pickers of the message box, such as the agent settings, the folder and the branch, open from the bottom of the screen. Select text in a message, and **Quote** and **Ask** are in a bar below the messages.

The panel button at the top right opens **Files & changes**: the session's details and plan, files, diffs, commits, the project's to-dos, issues and pull requests, and, last, a **terminal** in the conversation's folder. The **⋯** button renames, pins, exports or deletes the conversation.

To dictate a message, tap the **microphone** in the message box. It needs Codeg **0.60.0** on the computer and app version **2.3.0**. → [Voice Input](/reference/settings/voice)

In the terminal, use the **Copy** and **Paste** buttons.

## Notifications

In the app, open **Settings → General** and turn on **Push to this device**. You can choose which events to hear about: a finished turn, a permission request, a question, or an error. Tapping a notification opens that conversation. → [What gets pushed](/guide/remote-access#notifications)

When a conversation stops because its [connection](/guide/connections) can't go on, the notification says why: the usage limit is reached, there's no balance left, or you have to sign in again. This needs Codeg **0.61.0** on the computer and app version **2.4.0**; an older app only says that the agent is waiting for an answer.

The contents are encrypted on your computer and opened on the phone, so neither Codeg's push service nor Apple or Google can read them. Turn on **Hide notification contents** to keep titles off the lock screen as well.

Each computer has its own switch. An Android phone without Google Play services can only be alerted while the app is open.

## Without the app

Open your Codeg's address in the phone's browser. A phone or tablet gets the touch interface by itself, at `/mobile`. If you land on the desktop layout, a line on the page offers to **Switch**.

Adding the page to the home screen gives you an icon and a full screen. Notifications in a browser need a [relay](/guide/remote-access#notifications).

## Remove a phone or a computer

- **Lost the phone?** On the computer, go to **Settings → Remote access → Devices** and remove it. It's disconnected at once, on every route. → [If you lose a device](/guide/remote-access#if-you-lose-a-device)
- **Done with a computer?** In the app's computer list, **⋯ → Remove**. The app also asks the computer to forget this phone, and keeps asking later if it's offline right now.

## If it won't connect

When the connection drops, a small notice floats over the page: *Reconnecting…*, then what's wrong and **Try again**. Codeg keeps trying by itself. You can go on reading and write a message, which you send once it's connected. This needs Codeg 0.59.0 or later on the computer; before, a full-screen message covered the page.

- **"Can't reach …"** — the computer is asleep, Codeg isn't running, or the phone isn't on the same network for a LAN-only computer. Adding a relay fixes the last one.
- **"Codeg can't reach your local network"** on iOS — allow it in the phone's Settings → Codeg → Local Network.
- **"Codeg on … is too old"** — update Codeg on the computer.
- **"Update Android System WebView"** — update it on Google Play, then open the app again. It needs version 111 or later.
- **The certificate isn't trusted** — an `https://` address needs a certificate from a public authority.

More under [Remote Access](/guide/remote-access#if-something-doesn-t-connect).

## Related

- [Remote Access](/guide/remote-access) — relays, direct access and what a remote device may do.
- [Remote Control](/guide/conversations#continue-on-your-phone-—-remote-control) — something different: Claude Code's own way to carry one session on in the Claude app.
- [Chat Channels](/guide/chat-channels) — drive agents from Telegram, Lark or Weixin instead.
- [Privacy & Security](/reference/privacy#relays-and-push)
