# `@absolutejs/voice-gladia`

Gladia real-time speech-to-text adapter for `@absolutejs/voice`.

Implements Gladia's two-step v2 live handshake directly (no Gladia SDK dep): POST `/v2/live` to create a session and receive a one-time WebSocket URL, connect, stream binary PCM/μ-law/A-law audio, and consume `transcript` / `end_of_utterance` JSON messages. Excellent at multilingual code-switch (Hindi-English, Catalan-Spanish, etc.) thanks to Gladia's language model.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-gladia@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { gladia } from "@absolutejs/voice-gladia";

const app = voice({
  stt: gladia({
    apiKey: process.env.GLADIA_API_KEY!,
    // optional:
    model: "solaria-1",
    languages: ["en"], // language detection seed
    codeSwitching: true, // for multilingual callers
    realtimeProcessing: { sentences: true },
  }),
  // ... tts + other options ...
});
```

For mixed Hindi/English callers (CoSHE-style), pair with `languageStrategy`:

```ts
app.use({
  stt: gladia({ apiKey, codeSwitching: true }),
  // and at open() time:
  // languageStrategy: { mode: 'allow-switching', primaryLanguage: 'en', secondaryLanguages: ['hi'] }
});
```

## Options

| Option               | Required | Default                 | Notes                                                                                            |
| -------------------- | -------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| `apiKey`             | yes      | —                       | Gladia API key, sent as `X-Gladia-Key`.                                                          |
| `model`              | no       | `solaria-1`             | Gladia model id.                                                                                 |
| `languages`          | no       | —                       | Default language list, overridden when `STTAdapterOpenOptions.languageStrategy` resolves a list. |
| `codeSwitching`      | no       | —                       | Enable mid-utterance language switching.                                                         |
| `realtimeProcessing` | no       | —                       | Forwarded to Gladia's `realtime_processing` config (sentences, diarization, etc.).               |
| `punctuationConfig`  | no       | —                       | Forwarded to `punctuation_config`.                                                               |
| `baseUrl`            | no       | `https://api.gladia.io` | Override for staging / enterprise endpoints.                                                     |
| `sessionPath`        | no       | `/v2/live`              | Override if you proxy Gladia behind a gateway.                                                   |
| `connectTimeoutMs`   | no       | `8000`                  | Time to wait for the WebSocket `open` event.                                                     |
| `fetch`              | no       | `globalThis.fetch`      | Inject for tests; opportunistic HTTP/2 multiplexing on outbound HTTPS.                           |
| `webSocket.factory`  | no       | `new WebSocket(url)`    | Inject a fake socket for tests.                                                                  |

## Notes

- Audio sent before the WebSocket open completes is buffered and flushed once the socket is ready.
- `transcript` messages → `partial` when `data.is_final !== true`, `final` otherwise. Confidence + per-utterance `start` / `end` (converted to ms) are lifted onto the transcript.
- `end_of_utterance` / `speech_end` → `endOfTurn` with `reason: "vendor"`.
- `session.close(reason)` sends `{ "type": "stop_recording" }` and then closes the socket cleanly.
- Supported encodings on `STTAdapterOpenOptions.format.encoding`: `pcm_s16le` → `wav/pcm`, `mulaw` / `pcm_mulaw` → `wav/ulaw`, `alaw` / `pcm_alaw` → `wav/alaw`.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `gladia` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming Gladia; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

The session request reads the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down; socket open failures and timeouts are read too.

## Voice 0.9

This adapter is restricted to offline Bun test fixtures. Live opening is blocked.
