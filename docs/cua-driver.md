# Control your desktop with Cua Driver

OpenDive 1.0 includes [Cua Driver 0.76.3](https://github.com/trycua/cua/releases/tag/cua-driver-rs-v0.76.3). The desktop packages include the driver, its notices and the OpenDive Sunset cursor. You can use the command bar without opening any advanced tools.

## Try it locally

1. Choose **Skip for now** or stop any live voice session.
2. Open **Settings → Preferences → Browse apps**. Search for a familiar app and note its exact display name. You can launch it from this list.
3. Return to the command bar. Type `open Firefox` if Firefox is listed, or use another name from the list. French commands like `ouvre Firefox` also work. Choose an entry manually if several apps have the same name.
4. Type `scroll down` with the pointer over a long page. Use **Stop** in the bar or tray to interrupt an action. Completed actions stay in effect.

## How requests reach the desktop

```mermaid
flowchart TD
    bar[OpenDive command bar] --> local[Recognized local command]
    bar --> model[Model request]
    local --> checks[OpenDive checks and approvals]
    model --> checks
    checks --> driver[Cua Driver]
    driver --> mac[macOS]
    driver --> windows[Windows]
    driver --> linux[Linux]
```

Typed built-ins can skip the model. A request such as “find the next meeting in this calendar” may need a model to interpret the screen. An active Live session can transmit audio and screen updates even during a simple command. See [what leaves your computer](../SECURITY.md).

Both routes use Cua for app launches, pointer movement, clicks, scrolling and keyboard input in normal desktop mode. OpenDive handles the bar, shortcuts, review, screen sharing, screen annotations, folder shortcuts, recording and provider connections. The limited niri and Sway command mode has its own [compositor-specific restrictions](linux.md#niri-and-sway).

## Cursor and voice

Under **Settings → Preferences**, use **Show agent cursor**, **Cursor theme** and **Slower mouse movement**. Choose **OpenDive · Sunset** or **Cua · Original**. Cua renders the pointer where the session supports it. The indicator does not guarantee independent input or background interaction. An action can still move your pointer or bring an app forward.

**Speak replies** plays the audio returned by Gemini Live, OpenRouter Live or the OpenAI Realtime API. It starts off. Enable it before connecting and ask a question that needs a spoken answer. Local commands and other connections keep text feedback. Use headphones to limit microphone echo. Stop interrupts playback. Provider audio charges may apply. See [Gemini Live](https://ai.google.dev/gemini-api/docs/live-guide) and [OpenAI Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations).

## Advanced tools

In **Browse apps → Advanced tools**, the list comes from the running driver's MCP catalog. Select a tool to inspect its schema. Try `check_permissions` with `{}` and review the request before running it. Results in this window stay separate from the model conversation. Tools can change files and applications. Avoid commands you do not understand.

The model can discover tools and request an individual call. OpenDive asks for approval before execution and can return text from the result to the provider. Scripts, batched steps, raw executable launches, configuration changes and some other operations are reserved for manual use. A model can request an installed app by display name. OS permission checks still apply to every route.

## Platform notes

- **Windows** runs with your normal desktop permissions. Elevated apps and some background interactions may be unavailable.
- **macOS** uses Cua's embedded host. Allow Accessibility and Screen Recording for OpenDive under Privacy & Security. Restart after changing permissions. The overlay needs a graphical session.
- **Linux** uses the direct driver on X11. Wayland behavior depends on the compositor and available helpers. Check the [Linux setup guide](linux.md) before relying on screen capture or input.

See the [Cua reference](https://cua.ai/docs/cua-driver/reference), [platform matrix](https://cua.ai/docs/cua-driver/concepts/platform-support), [embedding guide](https://github.com/trycua/cua/blob/cua-driver-rs-v0.76.3/libs/cua-driver/rust/Skills/cua-driver/EMBEDDING.md) and [cursor theme format](https://github.com/trycua/cua/blob/cua-driver-rs-v0.76.3/libs/cua-driver/docs/cursor-themes.md).

## Run from source

```sh
npm ci
npm run driver
npm run test:driver
npm start
```

The staging script downloads the official archive for the target platform and verifies its pinned SHA-256 digest. The driver check starts a local session, inspects the catalog and permissions, and checks theme selection. It can install the bundled theme in Cua’s user theme store. No model key is required.
