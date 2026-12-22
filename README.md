# AbsoluteJS Voice Adapters

Provider adapters for `@absolutejs/voice`.

These releases support Voice >=0.1.3 and <0.3.0. When adopting Voice 0.2, classify every tool and configure durable write approvals before enabling call actions. See the [Voice migration guide](https://github.com/absolutejs/voice#migrating-to-voice-02). Adapter compatibility does not authorize tool calls or paid sessions.

## Speech to text

- `@absolutejs/voice-azure`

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

## Session authorization in 0.1

Install the Voice 0.1 peer and Billing 0.27 alongside each adapter. Keep one [authorized spending run](https://github.com/absolutejs/billing/blob/main/docs/spend.md) open from the initial provider selection through final close.

```ts
import { withSpendRun } from "@absolutejs/billing/spend";

await withSpendRun(policy, async () => {
  const session = await adapter.open(options);
  try {
    await handleSession(session);
  } finally {
    await session.close();
  }
});
```

The host must verify and enforce one maximum over the entire session, including reconnects, streamed data and buffered flushes. Reject routes without this capability. Never use the test preload on a live provider.

## WebSocket errors

Bun 1.4.2 omits the HTTP status when a WebSocket upgrade fails. An unknown refusal produces a generic error. Bun 1.4.4 reports the status and allows the adapters to recognize a 401 as a credentials failure. The offline workspace tests probe this difference with a local server. Deepgram keeps the first error received before a listener attaches.
