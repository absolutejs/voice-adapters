# AbsoluteJS Voice Adapters

Provider adapters for `@absolutejs/voice`.

## Speech to text

- `@absolutejs/voice-assemblyai`
- `@absolutejs/voice-deepgram`
- `@absolutejs/voice-gladia`
- `@absolutejs/voice-google-speech`
- `@absolutejs/voice-openai-whisper`
- `@absolutejs/voice-soniox`
- `@absolutejs/voice-speechmatics`

## Text to speech

- `@absolutejs/voice-azure`
- `@absolutejs/voice-cartesia`
- `@absolutejs/voice-elevenlabs`
- `@absolutejs/voice-lmnt`
- `@absolutejs/voice-neets`
- `@absolutejs/voice-playht`
- `@absolutejs/voice-rime`
- `@absolutejs/voice-smallest`

## Realtime speech-to-speech

- `@absolutejs/voice-gemini`
- `@absolutejs/voice-openai`

Each adapter remains an independently versioned npm package. This repository is the source monorepo.

## Installation

Install the core voice contracts and only the providers used by a deployment:

```sh
bun add @absolutejs/voice @absolutejs/voice-deepgram @absolutejs/voice-elevenlabs
```

Each adapter page documents credentials, supported streaming modes, audio formats, provider-specific options, limitations, and a minimal construction example.

## Doctor

Run `absolute doctor --voice --production` for a project review or select a direct package with a flag such as `--voice-deepgram`. Doctor 0.25 reads the generated package declarations without contacting vendors. The manifest generator shares credential and required setting names with setup recipes and adds runtime alternatives, model-specific options and raw audio constraints. Run `bun run verify:manifests` after changes. See [Voice diagnostics](https://github.com/absolutejs/doctor/blob/main/docs/voice-review.md).
