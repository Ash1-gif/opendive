Which voice connection should I use?
Gemini Live, ChatGPT or local voice control? | OpenDive
Compare voice input, spoken replies, screen sharing and provider costs in OpenDive. Fix silent replies and choose a connection for your desktop.

Choose **Gemini Live** for a changing screen, **ChatGPT via Codex** to use an eligible existing account, or **Ollama with Whisper** to work offline after setup. OpenDive is free. External providers can charge for model, audio and image usage.

Changing voice providers changes how speech is processed. In standard mode [Cua Driver](../desktop-control/) still performs the clicks, scrolling and typing.

## What does each provider receive?

| Connection | Data path | Spoken replies |
| --- | --- | --- |
| Gemini Live through Google or OpenRouter | Audio and primary-screen updates while listening, including during silence | On by default |
| OpenAI Realtime API | Live audio, prompts and selected screen images | On by default |
| ChatGPT via Codex | Prompts, selected screenshots and voice clips by default. Local Whisper can replace clips with transcripts. | Text feedback |
| Ollama with Whisper | Speech and vision on your own machine with local servers | Text feedback |
| MiniCPM Live | Audio and repeated screen images to a local Studio server | Text feedback |

## What do the voice settings change?

Whisper converts speech into text. The Live model generates your reply. Its voice setting changes how it sounds. The microphone indicator reads five frequency bands from the same input stream and settles when the room is quiet.

## Why can OpenDive hear me but not speak?

1. Check the connection name. A ChatGPT sign-in and the OpenAI Realtime API are separate connections.
2. For Gemini Live, OpenRouter Live or OpenAI Realtime, check **Settings → Connection → Speak replies**. Playback is on by default unless you turned it off. A provider may bill for audio. Select a voice for direct Gemini Live or OpenAI Realtime. OpenRouter Live uses its default voice.
3. Check your audio output. Start listening and ask a question that needs a model response, such as “What is the heading on this page?” A built-in command can finish with just text feedback.
4. Press **Stop** in the bar or tray to end playback and sharing.

## What can I do for free?

[Built-in commands](../commands/) work without a hosted model. [Local vision and speech](../offline/) have no per-request API charge. They use your computer’s memory, storage and processing power. Hosted services have their own limits and prices. Check the [cost examples and assumptions](https://github.com/elreco/opendive/blob/main/docs/costs.md) against your provider’s current rates.

[Privacy and AI reporting](../../privacy/) · [All supported connections](https://github.com/elreco/opendive#choose-a-connection)
