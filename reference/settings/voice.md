---
title: Voice Input
description: The Voice Input settings screen — dictate into Codeg's message boxes, with speech recognized on your own computer or by a cloud provider, and tidy the text before it's inserted.
---

# Voice Input

New in **0.60.0**. A **microphone** button sits in the message boxes of conversations, [assistants](/guide/assistants), [to-dos](/guide/tasks) and [automations](/guide/automations): press it, speak, and your words are inserted as text. **Settings → Voice Input** is where you choose what recognizes them.

## Set it up

Press the microphone for the first time and Codeg asks what should turn your speech into text:

- **On this machine.** Downloads a speech model once, then recognizes on the computer Codeg runs on. When Codeg runs on a server, the choice reads **On the server**, and recordings go there and no further.
- **Cloud.** Sends recordings to a [model provider](/guide/authentication) of yours that has an OpenAI-compatible address, with the model you name.

You can change this later, or turn off **Enable voice input** to remove the button.

## Dictate

- **Press the microphone**, speak, then press **Done**. **Discard** drops the recording.
- **Or use the shortcut**, <kbd>⌘⇧D</kbd> by default (<kbd>Ctrl⇧D</kbd> on Windows and Linux): hold it while you talk, or press once to start and again to finish.
- **Press Send while recording** and the message goes out as soon as the text is ready.

A recording can last up to 10 minutes. The text is added to what's already in the box.

## Speech models

| Model | Download | Good for |
| ----- | -------- | -------- |
| **Cohere Transcribe 2 Nano** | 528 MB | The all-round choice, for every language Codeg's interface speaks |
| **Qwen3-ASR 0.6B** | 850 MB | Chinese and mixed speech; uses your terms while listening. Best with a graphics card |
| **SenseVoice Small** | 253 MB | The lightest on memory. Chinese, English and Japanese |

**Graphics acceleration** uses the graphics card where there is one; turn it off if the text comes out garbled. **Free the memory after** sets how long an unused model stays loaded.

## Tidy the text

- **Remove filler words** drops "um", "uh" and the like.
- **Your terms** lists words that are often misheard, one per line: `worktree = word tree, work tree`.
- **Polish with an agent** has an agent of your choice fix punctuation, numbers and spoken corrections before the text is inserted. It's off by default, adds a few seconds and uses that agent's quota.

**Try it** records up to 10 seconds and shows what each step makes of it.

## On a phone or in a browser

- **In the [Codeg app](/guide/mobile)**, voice input needs app version **2.3.0** or later.
- **In a browser**, the page must be open over `https://` or through a [relay](/guide/remote-access): browsers don't allow the microphone on plain `http://` pages. With [your own relay](/guide/relay-hosting), update it to **0.1.6** or later.

The computer does the recognizing, not the phone.

## Good to know

- **What leaves your computer.** With a model on this machine, recordings don't leave it. With the cloud, they go to the provider you chose. Polishing sends text only: what was recognized, and up to 500 characters on either side of it in the box.
- **No microphone?** Allow Codeg to use it in your system's or browser's settings, and check the device under **Microphone and shortcut**.

## Related

- [Shortcuts](/reference/settings/shortcuts) — change the voice input key.
- [Privacy & Security](/reference/privacy) — when Codeg uses the network.
- [Reference overview](/reference/) — the full 15-screen Settings map.
