<p align="center">
  <a href="https://elreco.github.io/opendive/"><img src="docs/banner.png" width="600" alt="OpenDive — Your desktop, by voice or text."></a>
  <br>
  <a href="https://apps.microsoft.com/detail/9PC95D0GF9H9"><img src="docs/ms-store.svg" width="161" height="44" alt="Get OpenDive from Microsoft Store"></a>
</p>

# OpenDive — an open-source alternative to OpenAI Skydive

**OpenDive is a free AI desktop agent for macOS, Windows and Linux.** Tell it what to do by voice or text. It can open apps, point to buttons, click, scroll and type across windows. Use ChatGPT through Codex, stream your screen with Gemini Live or [run offline with Ollama and Whisper](docs/local.md).

**[Download OpenDive](#download)** · [28-second demo](https://elreco.github.io/opendive/#demo) · [Setup guides](https://elreco.github.io/opendive/guides/) · [Français](https://elreco.github.io/opendive/fr/) · [Compare with Skydive](#opendive-vs-openai-skydive) · [FAQ](#frequently-asked-questions) · [74 languages](docs/languages/README.md)

<p align="center">
  <a href="https://elreco.github.io/opendive/#demo"><img src="docs/demo/opendive.gif" width="640" alt="OpenDive adds two Amazon purchases to an expense sheet and drafts a reimbursement email."></a>
</p>

**“Check my Amazon orders. Add the delivered studio gear to my expense sheet, then draft a reimbursement email. Don’t send it.”** Watch the [illustrated demo](#turn-amazon-orders-into-an-expense-report) with sample data.

<p align="center">
  <a href="https://github.com/elreco/opendive/actions/workflows/ci.yml"><img alt="Build and test" src="https://github.com/elreco/opendive/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1767d6"></a>
  <a href="docs/linux.md"><img alt="Omarchy setup" src="https://img.shields.io/badge/Omarchy-Hyprland-165d74"></a>
</p>

**[Cua Driver](docs/cua-driver.md) is the only engine for app launches, mouse and keyboard input in standard mode.** Built-in commands and model requests share it. OpenDive handles voice, screen capture, approvals and folder shortcuts. The [experimental niri and Sway mode](docs/linux.md#niri-and-sway) handles scrolling separately.

Type `open Firefox` in the command bar. OpenDive uses Cua Driver automatically. **Settings → Preferences → Apps & tools** is optional. Spoken replies are on by default. Gemini Live, OpenRouter Live and OpenAI Realtime use native audio. Other connections use an installed voice unless you choose a cloud reader. Choose a voice or switch off **Speak replies** under **Settings → Connection**. Provider audio charges may apply.

Use the chevron to reduce the bar. Click the label to expand it. With OpenDive focused, **Ctrl+D** (**⌘D** on Mac) starts voice input or toggles the microphone. **Live screen** means the screen can keep updating even with the microphone muted. **Snapshots** means images are sent with requests and actions. **Stop** ends the session. [Compare voice connections](https://elreco.github.io/opendive/guides/voice/).

## Download

On Windows, [install from Microsoft Store](https://apps.microsoft.com/detail/9PC95D0GF9H9) for Store-managed updates. Store releases may arrive later than GitHub releases.

**[Download OpenDive for Windows, macOS or Linux](https://elreco.github.io/opendive/download/)** · [Source ZIP](https://github.com/elreco/opendive/archive/refs/heads/main.zip) · [Build from source](#build-from-source) · [Releases](https://github.com/elreco/opendive/releases)

Choose an installer or archive for x64 or ARM64. The download page recommends a file when it can identify your processor. Packaged builds include the runtime. On Linux, install the [desktop tools](docs/linux.md) first.

Windows packages are unsigned. The macOS app has an ad hoc signature and is not notarized by Apple. Your system may warn you or block the app. Each release includes SHA-256 checksums.

**Try it without an account or API key.** Choose **Skip for now**, type `label Hello` and press Enter. A label appears on your screen. Next, type `open downloads` to open your Downloads folder. Both commands run on your computer.

**Using voice on Mac?** Open **Settings → Permissions → Microphone** and click **Allow**. If the button says **Settings**, enable OpenDive in **Privacy & Security → Microphone**, then quit and reopen the app. Choose a model marked **Voice** or **Live audio + video** in **Connection**.

**Using Omarchy?** Follow the [Hyprland guide](docs/linux.md) to float the bar and bind shortcuts to show and stop it. Use one active display on Hyprland. X11 uses the bundled Cua Driver.

**Using GNOME on Wayland?** [Set up the desktop portal](docs/linux.md#gnome-on-wayland). Approve GNOME’s permission dialog when it opens.

**Using niri or Sway?** There’s an [experimental mode](docs/linux.md#niri-and-sway) for `scroll`, `screenshot`, `open` and `label` on one active display. Keyboard commands, voice and model requests are disabled.

### Updates

Choose **Check for Updates** from the tray or **Settings → Preferences**. Turn on **Check GitHub daily for updates** for automatic checks. Use the [download page](https://elreco.github.io/opendive/download/) for manual updates on Windows, macOS and Linux archives. The Linux AppImage supports in-app updates when a matching update manifest is available. Keep it in a writable folder.

## Quick start

For voice control or questions about your screen, open **Settings → Connection → Help me choose**.

| What you want to do | Where to start |
| --- | --- |
| Control your desktop offline | Run a vision model in [Ollama or MonstarX Studio](docs/local.md) and add [Whisper](docs/local.md#add-voice-with-whisper) for voice. |
| Use your ChatGPT subscription | [Sign in through Codex](docs/fast-voice.md#i-have-a-chatgpt-subscription-and-want-quick-commands). You can keep microphone audio local with Whisper. |
| Ask questions as the screen changes | Choose [Gemini Live](docs/fast-voice.md#i-want-it-to-follow-my-screen-as-i-talk) for live microphone and screen sharing. |
| Connect your own model server | Choose [OpenAI-compatible API](SECURITY.md#custom-gateways) and enter a model that supports images and tool calls. |

[All connections](#choose-a-connection) · [Costs](#what-does-it-cost) · [Screenshots](#inside-opendive) · [What each provider receives](SECURITY.md#what-leaves-your-computer)

1. **Pick a model.** OpenDive can detect an existing ChatGPT sign-in or provider key. For speech, look for **Voice** or **Live audio + video** next to the model, or set up local Whisper on a supported connection.
2. Select **Continue → Check all permissions**. On Mac, allow Accessibility and Screen Recording, then reopen OpenDive if prompted. On Windows, OpenDive can’t control elevated windows. On Linux, it checks for the required desktop tools. Allow microphone access for voice.
3. Choose **Start listening** or **Use text only**. For a text model, choose **Save changes**. The bar shows your provider and model below the input. Change either in **Settings → Connection**.

Press <kbd>Ctrl</kbd> + <kbd>Space</kbd> or choose **Show OpenDive** from the tray. The compact bar keeps the model under your command. Drag the logo to move it. Settings opens at full width, then the bar returns to the spot you chose. Check **Preferences** for your shortcut if another app already uses it.

To skip launching OpenDive by hand after signing in, turn on **Settings → Preferences → Start OpenDive at login**. OpenDive starts quietly in the tray, and <kbd>Ctrl</kbd> + <kbd>Space</kbd> works straight away. Starting at login doesn’t turn on the microphone or screen sharing, even if **Listen automatically on launch** is on; voice starts when you open the bar and ask. Choose **Quit OpenDive** in Settings or from the tray to close it completely. It won’t come back until the next login or until you launch it yourself.

To open OpenDive from a fully closed state, use an OS launcher shortcut. On Windows and Mac, the Start menu or Applications folder already has OpenDive; pin it or make a desktop shortcut if you want one. On Linux, see [launcher shortcuts](docs/linux.md#4-open-opendive-from-a-launcher). The Omarchy binding below runs `opendive` too.

> [!IMPORTANT]
> Use **Stop** in the bar or tray to end the session. **Gemini Live and MiniCPM Live share your mic and primary screen even when you’re silent.** MiniCPM processes them locally. If you enable **Listen automatically on launch**, sharing starts as soon as you open OpenDive. Close private windows and watch each action. [What leaves your computer?](SECURITY.md)

Where global shortcuts work, press <kbd>Esc</kbd> during a task to stop. Press it again within a second to hide the bar. On Hyprland, use the [stop shortcut](packaging/omarchy/opendive.lua) or run `opendive --stop`.

**Try “point to the Search button.”** [OpenDive uses Cua Driver](https://elreco.github.io/opendive/guides/desktop-control/) to interact with your desktop. A click can move the system pointer. Review prompts let you inspect the proposed action and choose **Allow once** or **Cancel**. [How targeting and review work](docs/commands.md#how-opendive-checks-a-target)

**Using a gamepad to move the mouse?** Choose **Settings → Preferences → Pointer tolerance → Controller** if stick drift keeps pausing commands. It works without an account or API key. [How to test it](docs/commands.md#gamepads-and-pointer-drift)

### Use your language

<p align="center">
  <a href="docs/languages/es.md">Español</a> ·
  <a href="docs/languages/fr.md">Français</a> ·
  <a href="docs/languages/de.md">Deutsch</a> ·
  <a href="docs/languages/pt-BR.md">Português</a> ·
  <a href="docs/languages/ar.md">العربية</a> ·
  <a href="docs/languages/sw.md">Kiswahili</a> ·
  <a href="docs/languages/hi.md">हिन्दी</a> ·
  <a href="docs/languages/bn.md">বাংলা</a> ·
  <a href="docs/languages/zh.md">简体中文</a> ·
  <a href="docs/languages/ja.md">日本語</a> ·
  <a href="docs/languages/ko.md">한국어</a> ·
  <a href="docs/languages/README.md"><strong>All languages →</strong></a>
</p>

Onboarding, settings, and the main controls follow your operating system’s preferred language, with English as the fallback. The source build includes English, Korean, Simplified Chinese and Traditional Chinese.

For Chinese, an explicit script (`zh-Hans` or `zh-Hant`) takes priority. Otherwise Taiwan, Hong Kong, and Macao use Traditional Chinese and other Chinese locales use Simplified Chinese.

The **Language** menu controls commands and replies independently. Changing the interface language does not change built-in command syntax or which languages a model understands.

[Read OpenDive’s README in 74 languages](docs/languages/README.md). Each guide covers installation, permissions, choosing a model, local voice control, latency, costs and troubleshooting. I kept the setting names in English so you can find them in the app.

Open **Settings → Connection → Language**. Leave it on **Automatic** to switch languages, or pick one for short voice commands and replies. [See the picker](docs/screenshots/languages.png).

Try typing `Desplázate hacia abajo`, `مرر للأسفل`, `Sogeza chini` or `向下滚动` in Automatic mode. All four scroll down locally. More complex requests depend on your model. For offline speech, use [multilingual Whisper](docs/local.md#add-voice-with-whisper). [See which commands it recognized and how long they took](docs/benchmarks/whisper.md).

## OpenDive vs. OpenAI Skydive

Both apps let you control your desktop by voice or text. With OpenDive, you choose the model and whether it processes your screen and audio locally or in the cloud.

| | OpenDive | OpenAI Skydive |
| --- | --- | --- |
| Desktop | [macOS, Windows and Linux](#download) | ChatGPT desktop app for macOS 26 or later |
| Access | Free under the [MIT license](LICENSE). Built-in commands need no account. Hosted models can cost extra. | Eligible ChatGPT Pro plans and Business Premium seats |
| Voice and screen | [Local speech and vision](docs/local.md), screenshots on demand or live sharing with Gemini Live | Live screen video and microphone audio in voice mode |
| Models | [ChatGPT, Gemini, OpenAI Realtime, OpenRouter, TrustedRouter, local models and compatible APIs](#choose-a-connection) | OpenAI models in ChatGPT |

Skydive availability varies by region. See [OpenAI’s access guide](https://learn.chatgpt.com/docs/features/skydive) and [launch announcement](https://openai.com/index/meet-skydive/) for the December 2026 details.

[Compare setups for your platform](https://elreco.github.io/opendive/openai-skydive-alternative/) or [see how latency was measured](#how-fast-is-it).

## Turn Amazon orders into an expense report

OpenDive skips a cancelled order, adds two deliveries to an expense sheet and drafts a $348 reimbursement email. You review the changes and the email stays in Drafts.

[![Turn Amazon orders into an expense report](docs/demo/orders-preview.jpg)](https://elreco.github.io/opendive/#demo)

[**Turn Amazon orders into an expense report · 28 s**](https://elreco.github.io/opendive/#demo) · [MP4](https://elreco.github.io/opendive/demo/orders.mp4)

## Play an evening mix

Play a record, skip to the next track and pause it. OpenDive turns three spoken commands into keyboard shortcuts for a music player.

[![Play an evening mix](docs/demo/mix-preview.jpg)](https://elreco.github.io/opendive/#mix)

[**Play an evening mix · 16 s**](https://elreco.github.io/opendive/#mix) · [MP4](https://elreco.github.io/opendive/demo/mix.mp4)

These two animations use fictional examples, synthetic voice commands and an original score. [Demo source](demo/showcase/) · [Measured performance](#how-fast-is-it)

## Inside OpenDive

<table>
<tr><td width="50%"><img src="docs/screenshots/command.png" alt="Light command bar with a typed calendar request and active ChatGPT model"></td><td width="50%"><img src="docs/screenshots/listening.png" alt="Dark listening bar with a calendar answer, waveform and stop control"></td></tr>
<tr><td align="center">Type a request</td><td align="center">Ask out loud</td></tr>
<tr><td><img src="docs/screenshots/connect.png" alt="ChatGPT sign-in detected and voice-capable model selected"></td><td><img src="docs/screenshots/permissions.png" alt="Permissions checklist for desktop control, screen capture and microphone"></td></tr>
<tr><td align="center">Choose your connection and model</td><td align="center">Check permissions before listening</td></tr>
<tr><td><img src="docs/screenshots/gemini.png" alt="Google Gemini Live connection with the model and screen sharing notice"></td><td><img src="docs/screenshots/openrouter-neon.png" alt="OpenRouter API connection and model selector"></td></tr>
<tr><td align="center">Stream with Gemini Live</td><td align="center">Choose an OpenRouter model</td></tr>
<tr><td><img src="docs/screenshots/studio.png" alt="MonstarX Studio with its local Qwen4 model and Whisper ready"></td><td><img src="docs/screenshots/minicpm.png" alt="MiniCPM Live showing the local server and screen sharing notice"></td></tr>
<tr><td align="center">Use a model loaded in Studio</td><td align="center">Ask MiniCPM about your screen offline</td></tr>
</table>

<details>
<summary>See the shortcut, mouse speed and custom instructions</summary>
<p align="center">
  <img width="48%" src="docs/screenshots/preferences.png" alt="Preferences for the shortcut, custom instructions and mouse speed">
</p>
</details>

These screenshots show OpenDive on macOS with sample data. Permission checks vary by desktop.

## How fast is it?

**An earlier Mac test measured 266 ms for “scroll down” with local Whisper and ChatGPT connected.** This measurement predates the switch to Cua Driver in OpenDive 1.0. It covers the time from the last voiced audio block to the first changed pixels in an offscreen Electron window. The scroll used no screenshots or model calls. The median with Whisper alone was 267 ms.

All 20 warm scrolls went the right way in **262–271 ms** using generated speech on an M3 Max. A real microphone, OS input and physical display add work. Finding a button or finishing a task takes a different test.

**[Get the same setup, see how it works and rerun the test →](docs/fast-voice.md)** · [Raw data](docs/benchmarks/README.md) · [Engineering blog](https://elreco.github.io/opendive/inside-opendive/)

### Which setup should I use?

| I want to… | I’d start with | Historical test results |
| --- | --- | --- |
| Get started with live screen sharing | **Gemini 4 Live** and a [Google AI Studio key](https://aistudio.google.com/apikey). One connection handles voice and screen updates. | **1.31 s** to request a label after a color change. |
| Navigate quickly with my ChatGPT plan | **Local Whisper + ChatGPT via Codex**. Select Terra if your account offers it. | **266 ms** in the pre-Cua Driver scroll test. A request that needs ChatGPT takes longer. |
| Keep speech and images on my computer | **[Ollama + Whisper](docs/local.md#ollama)** with `qwen3-vl:2b-instruct`, or a vision model in **[MonstarX Studio](docs/local.md#monstarx-studio)**. | **1.14 s** for the 2B model to point at a control from a screenshot. Built-in scroll commands skip the vision model. |

Those are three different tasks. [How each test was timed](docs/latency.md)

### What if the screen changes while I talk?

I asked Gemini Live to label the background color on a simulated desktop. Halfway through the voice clip, I switched the screen from blue to red. **All eight runs came back red**, four per model.

| Live model | Time to connect | End of speech to first action request |
| --- | ---: | ---: |
| Gemini 4 Live · Google AI Studio | 0.83 s | **1.31 s** |
| Gemini 3.8 Live · OpenRouter | 3.47 s | **1.16 s** |

These are medians from real API calls with generated speech. Setup happens once per session. The second timer starts at the end of the clip and stops when an action is ready, before any click or keystroke. [See all eight runs and try the test yourself](docs/latency.md).

### How fast are local models?

I asked each model to point at seven controls in the [benchmark screens](docs/benchmarks/README.md). The clock starts with an image in memory and stops when OpenDive has checked the proposed mark. Every attempt counts, including misses.

| Vision model | Median wait | Points inside the control |
| --- | ---: | ---: |
| Qwen3-VL 2B · Ollama | **1.14 s** | 7/7 |
| Gemma 3 4B · Ollama | 1.58 s | 1/7 |
| Qwen4 35B-A3B · [MonstarX Studio](https://github.com/saadkamal/monstarx-studio) | 1.77 s | 7/7 |
| Qwen3-VL 4B · Ollama | 2.33 s | 7/7 |
| Qwen3-VL 8B · Ollama | 4.94 s | 7/7 |

**MiniCPM Live** answered a different question. I changed the color of a circle while speaking. It named the new color in all six warm trials, with a median wait of **1.31 s** for text. Studio’s Memory Saver reduced the server’s sampled peak from **11.47 to 9.89 GiB** in a separate session. MiniCPM can answer questions on its own. For desktop actions, choose a vision model and Whisper.

[Run locally](docs/local.md) · [Timing methods and scoring correction](docs/latency.md#local-models) · [Raw results](docs/benchmarks/)

### Does it work like [Skydive](https://learn.chatgpt.com/docs/features/skydive)?

[OpenAI’s Skydive](https://openai.com/index/meet-skydive/) streams screen video and voice to the model while it works. OpenDive’s closest option is **Gemini Live**. It streams speech and checks for screen changes about once a second. A change immediately after a frame can take nearly a second to show up.

For “scroll down” I took a shortcut. Whisper starts transcribing while OpenDive waits for the pause at the end of the command. If you keep talking, OpenDive throws away that early transcript. If you stop and the command matches, it can scroll immediately.

![OpenDive starts local transcription during the pause. An exact command scrolls locally. Requests that need vision take a separate route.](docs/voice-paths.svg)

[OpenAI’s speed test](https://openai.com/index/meet-skydive/) starts with new information on screen and ends with a click. My scroll test starts with the end of speech and measures a page moving. The results can’t establish which app is faster.

## Choose a connection

Open **Settings → Connection → Help me choose** for a recommendation. [Compare the three setups](docs/fast-voice.md) or pick a provider below.

| In Settings → Connection | How it works | What you need |
| --- | --- | --- |
| ChatGPT subscription · Codex | Sends a voice clip and screenshot after you pause. With [local Whisper](docs/local.md#using-whisper-with-a-chatgpt-subscription), simple navigation runs on your computer and other requests send text and a screenshot. | [Codex CLI](https://developers.openai.com/codex/cli/) signed in with ChatGPT. Choose a **Voice** model or enable **Use local Whisper for voice**. |
| Gemini Live · Google AI Studio | Streams audio and screen updates. Defaults to `gemini-4-live`. | [Google Gemini API key](https://aistudio.google.com/apikey) |
| Gemini Live · OpenRouter | Streams to `google/gemini-3.8-live`. | [OpenRouter key](https://openrouter.ai/settings/keys) with realtime access (alpha) |
| OpenAI API · Realtime | Streams audio and sends screenshots as you speak. Defaults to `gpt-realtime-2.1`. | OpenAI API key with Realtime access. Billed separately from ChatGPT. |
| [OpenAI-compatible API](docs/screenshots/custom.png) | Sends text and screenshots to your own Chat Completions endpoint. | Base URL, a model ID with image and tool support, and a key if required. Add [local Whisper](docs/local.md#add-voice-with-whisper) for voice. |
| DeepSeek API · [source build](#build-from-source) | Sends text and a screenshot on demand. Defaults to `deepseek-flash` with thinking off. | [DeepSeek API key](https://platform.deepseek.com/api_keys) and optional [local Whisper](docs/local.md#add-voice-with-whisper) for voice. |
| Vercel AI Gateway | Sends text and a screenshot on demand. Defaults to `google/gemini-4-neon-fast`. | [AI Gateway key](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai-gateway%2Fapi-keys) and optional [local Whisper](docs/local.md#add-voice-with-whisper) for voice. |
| OpenRouter API | Sends a prompt or voice clip with a screenshot. Defaults to `google/gemini-4-neon` when available. | [OpenRouter key](https://openrouter.ai/settings/keys) and a [model](https://openrouter.ai/models) that supports images and tools. Look for **Voice** for audio. |
| TrustedRouter API · [source build](#build-from-source) | Sends prompts and screenshots on demand through TrustedRouter. Defaults to `anthropic/claude-haiku-5.5`. | [TrustedRouter key](https://trustedrouter.com/console/api-keys) and optional [local Whisper](docs/local.md#add-voice-with-whisper) for voice. |
| Ollama | Local commands and screen questions. Add Whisper for speech. | [Ollama](https://ollama.com/) with `qwen3-vl:2b-instruct` or another installed vision model. |
| [MonstarX Studio](https://github.com/saadkamal/monstarx-studio) | Uses the vision model you’ve loaded in Studio. Add Whisper for speech. | The [local API](docs/local.md#monstarx-studio) on this computer. |
| MiniCPM Live | Processes audio and a screen image every second on your computer. Replies in text and cannot click or type. | [Studio’s MiniCPM server](docs/local.md#minicpm-live). No second model or API key. |

<details>
<summary>Signing in, changing models and tuning voice speed</summary>

- **ChatGPT.** Select **Sign in** or run `codex login`. OpenDive keeps Codex ready between requests. On supported models such as [GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra), choosing **Fast** or **Ultrafast** also shortens the pause that ends a command from 360 to 260 ms. Both can use more of your allowance. If you pause mid-sentence, stick with **Use Codex settings**. A failed request never switches you to API billing.
- **Gemini Live.** Use the mic to start sharing. **Stop** ends both streams. In text-only mode, OpenDive sends images on demand. Replies appear as text in the bar.
- **OpenAI Realtime.** Try [GPT-Realtime-2.1 mini](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini) for short commands. OpenDive uploads a screenshot when you start speaking and sends a fresh one if the screen has changed by the time you pause. Select a model or enter its ID. A saved choice overrides `OPENDIVE_MODEL`.
- **OpenAI-compatible API.** Open [Settings → Connection](docs/screenshots/custom.png) and enter the model ID your gateway uses. With `https://gateway.example.com/v1` as the base URL, OpenDive sends requests to `/v1/chat/completions`. For a server on this computer, you can use an address like `http://127.0.0.1:8080/v1`. Leave the key blank for a server that accepts anonymous requests. For voice, start [local Whisper](docs/local.md#add-voice-with-whisper) and click **Refresh**. [What the server receives and how to set an environment key](SECURITY.md#custom-gateways).
  For Azure OpenAI, enter `https://<resource>.openai.azure.com` and use the deployment name as the model ID. OpenDive adds `/openai/v1/chat/completions` to a bare resource URL. An explicit `/openai/v1` base also works.
- **Vercel AI Gateway.** In **Settings → Connection**, choose **Vercel AI Gateway**, paste your gateway key and [pick a model](docs/screenshots/vercel.png). The default is [Gemini 4 Neon Fast](https://vercel.com/ai-gateway/models/google/gemini-4-neon-fast). It uses a higher-priced tier. For continuous voice and video, use **Gemini Live · Google AI Studio** with a Google key. The list shows models that advertise image input and tool calls. You can also enter a custom `provider/model` ID. For voice, start [Whisper](docs/local.md#add-voice-with-whisper) and click **Refresh**. Audio stays on your computer. Vercel and the model provider receive the transcript and screen images when you need the model.
- **DeepSeek.** Choose **DeepSeek API** and paste your key. The list shows DeepSeek models that accept images. The default is `deepseek-flash`. OpenDive turns thinking off so actions start sooner. For voice, start [Whisper](docs/local.md#add-voice-with-whisper) and click **Refresh**. Audio stays on your computer. DeepSeek receives the transcript and screen images when you need the model.
- **TrustedRouter.** Choose **TrustedRouter API** and paste your key. The catalog shows models that advertise image input and tool calls. You can also enter a custom model ID. For voice, start local Whisper and click **Refresh**. [What the provider receives](SECURITY.md#what-leaves-your-computer).
- **API keys.** Paste your key in Settings or set `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `TRUSTEDROUTER_API_KEY`, `AI_GATEWAY_API_KEY`, `DEEPSEEK_API_KEY` or `OPENAI_API_KEY` before launch. Both OpenRouter options share one key. Switching providers turns off automatic listening until you enable it again.
- **Ollama.** Start Ollama, run `ollama pull qwen3-vl:2b-instruct` and select the model in Settings. OpenDive connects to `127.0.0.1:11434`. Disable Ollama’s cloud features for offline use.

</details>

## What does it cost?

OpenDive is free. Built-in commands and [local models](docs/local.md) have no API fees. ChatGPT uses your Codex allowance.

For paid APIs, I assumed 30 six-second voice commands per hour, one action and a follow-up per command, and a new session every three commands.

| Connection | 1 hour | 5 hours | 8 hours |
| --- | ---: | ---: | ---: |
| OpenAI · GPT-Realtime-2.1 mini | $0.22 | $1.10 | $1.76 |
| OpenAI · GPT-Realtime-2.1 | $1.33 | $6.63 | $10.61 |
| Vercel AI Gateway · Gemini 4 Neon Fast | $0.92 | $4.58 | $7.34 |
| DeepSeek · V4.1 Flash, off-peak | $0.02 | $0.12 | $0.20 |
| OpenRouter · Gemini 4 Neon | $0.55 | $2.76 | $4.41 |
| Gemini Live · 10 min of sharing per hour | $0.63 | $3.15 | $5.04 |
| Gemini Live · 60 min of sharing per hour | $3.08 | $15.39 | $24.63 |

Both Gemini Live estimates cover the same 30 commands. The difference is how long you leave sharing on between requests. DeepSeek charges double during peak hours (01:00–04:00 and 06:00–10:00 UTC on weekdays, except Chinese public holidays). [See the rates and adjust the estimate for your own use](docs/costs.md). All amounts are in USD.

## Local commands

Type one command at a time to skip the model. If you’re already sharing your screen or mic, press **Stop** first to end that stream.

Try `open downloads`, `next tab`, `zoom in`, `double click` and `bold the selection`. For a follow-up, enter `scroll down a bit`, then `a little more` within 15 seconds. With local Whisper, the same shortcuts work by voice with Ollama, MonstarX Studio, Vercel AI Gateway, DeepSeek, TrustedRouter and OpenAI-compatible APIs.

[Browse the local commands and see what stays on your computer →](docs/commands.md)

| Type this | What happens |
| --- | --- |
| `open calculator` · `open files` · `open browser` | Open an app. The available apps depend on your desktop. |
| `scroll down` · `scroll up 400` | Scroll under the pointer. |
| `click` | Click at the pointer. Submit with Enter. |
| `type Hello` | Type `Hello` into the active app. |
| `press primary+a` | Send Command+A on Mac or Ctrl+A on Windows and Linux. |
| `label Look here` | Show a temporary label on the screen. |
| `screenshot` | Copy the screen to the clipboard, replacing its contents. |
| `record 3` | Save a silent WebM in Movies or Videos. Choose 1–15 seconds. |

I ran `label` 20 times on an Apple Silicon Mac with the bar already open. The median was **7.7 ms** and the 95th percentile was **10.1 ms** from submission to the overlay update, before the screen refreshed. Try `npm run smoke` on your machine.

## Frequently asked questions

### Can I use OpenDive without ChatGPT?

Yes. Type [built-in commands](docs/commands.md) with no account, [run a model locally](docs/local.md) or connect another [provider](#choose-a-connection). A ChatGPT subscription is optional.

### Can voice control work offline?

Yes. Download a local vision model and Whisper first. Keep the servers on your computer and disable cloud features in Ollama. With that setup, you can disconnect from the internet and ask OpenDive to scroll, find a button or explain a screenshot. [Set up offline voice control](docs/local.md).

### Why does my custom gateway show JSON instead of taking an action?

If the bar shows `{"steps": ...}` or `</tool_call>`, the model may have written an action as plain text. OpenDive displays text in `message.content` and only considers actions sent through `message.tool_calls`. In **Settings → Connection**, choose a model that supports both images and native tool calls. If you run the gateway, check that it forwards tool calls in the Chat Completions response.

### Can I ask OpenDive to show me where to click?

Try **“Point to the mute button.”** OpenDive can mark the control on screen. For an action that brings up a review, check the target and choose **Allow once** or **Cancel**. Built-in commands can act immediately. Use **Stop** in the bar or tray to end the session. [How action review works](docs/commands.md#reviewing-an-action).

## Build from source

OpenDive uses its own settings directory and checks [this repository](https://github.com/elreco/opendive/releases) for updates. Use the `OPENDIVE_` prefix for app-specific environment variables. The [MonstarX Studio helper commands](docs/local.md#add-voice-with-whisper) belong to a separate project and keep their original names.

Use Node.js 24 and npm. On Linux, install the [desktop tools](docs/linux.md) first.

```sh
git clone https://github.com/elreco/opendive.git
cd opendive
npm ci
npm run driver
npm start
```

| Command | Purpose |
| --- | --- |
| `npm run check` | Check formatting and run the offline tests. |
| `npm run audit:deps` | [Check dependencies](SECURITY.md#dependency-checks) for known vulnerabilities and verify registry signatures. Requires internet access. |
| `npm run test:scroll` | Time a spoken scroll in an isolated window with [local Whisper](docs/fast-voice.md#run-the-test). |
| `npm run test:gemini` | Time a [Gemini Live request](docs/latency.md#run-it-yourself) with a simulated desktop. API charges may apply. |
| `npm run smoke` | Launch an isolated graphical test with synthetic screen data. |
| `npm run pack` | Build and inspect an unpacked app for this OS. |
| `npm run dist` | Build installers and archives for your platform. |
| `npm run test:local -- ollama` | [Test a local model](docs/latency.md#local-models) on the sample screenshots. |

If you try OpenDive on a new desktop, I’d love to hear which shortcuts worked and whether the clicks landed where you expected. [Report a bug](https://github.com/elreco/opendive/issues/new?template=bug.yml) or [find your way around the code](CONTRIBUTING.md).

## Credits

OpenDive is an independent fork of [Opensky](https://github.com/saadkamal/opensky) by Saad Kamal and contributors. The engineering article, measurements and benchmark recordings come from that project. The Amazon and music demos were created for OpenDive. The interactive article uses OpenDive illustrations. The original model inputs are isolated in the test fixtures.

## License

OpenDive is an independent project. You can use, change and fork the app under the [MIT license](LICENSE). The desktop drivers, tests and artwork are here too. You don’t need an OpenDive account or a private backend. Third-party tools, models and hosted services have their own terms. [Benchmark credits](demo/README.md#credits).

Copyright 2026 Saad Kamal and Opensky contributors.
