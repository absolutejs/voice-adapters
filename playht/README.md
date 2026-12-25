# `@absolutejs/voice-playht`

PlayHT text-to-speech adapter for `@absolutejs/voice`.

Wraps PlayHT's `/api/v2/tts/stream` HTTP endpoint behind the `TTSAdapter` seam so the voice runtime can stream Play3.0-mini / PlayDialog / PlayHT2.0-turbo audio out as soon as the first byte arrives.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-playht@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { playht } from "@absolutejs/voice-playht";

const app = voice({
  // ... stt + other voice options ...
  tts: playht({
    apiKey: process.env.PLAYHT_API_KEY!,
    userId: process.env.PLAYHT_USER_ID!,
    voice: "s3://voice-cloning-zero-shot/.../jennifer.json",
    // optional:
    voiceEngine: "Play3.0-mini", // default
    outputFormat: "raw", // default
    sampleRate: 24_000, // default
    language: "english",
    quality: "premium",
    speed: 1.0,
    temperature: 1.0,
    voiceGuidance: 1.5,
  }),
});
```

For telephony at 8 kHz μ-law:

```ts
playht({
  apiKey,
  userId,
  voice,
  outputFormat: "mulaw", // PlayHT serves μ-law @ 8 kHz
});
```

## Options

| Option                                                         | Required | Default               | Notes                                                                                                                             |
| -------------------------------------------------------------- | -------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `apiKey`                                                       | yes      | —                     | PlayHT API key, sent as `Authorization: Bearer <key>`.                                                                            |
| `userId`                                                       | yes      | —                     | PlayHT user id, sent as `X-USER-ID`.                                                                                              |
| `voice`                                                        | yes      | —                     | Voice id string (`s3://...json` for stock voices, or your own cloned voice id).                                                   |
| `voiceEngine`                                                  | no       | `Play3.0-mini`        | `Play3.0-mini` / `PlayDialog` / `PlayHT2.0-turbo` / `PlayHT2.0`.                                                                  |
| `outputFormat`                                                 | no       | `raw`                 | Must be `raw` (PCM s16le) or `mulaw` (telephony @ 8 kHz). `mp3`/`wav` are rejected because they aren't streamable frame-by-frame. |
| `sampleRate`                                                   | no       | `24_000`              | Ignored for `mulaw` (PlayHT forces 8 kHz).                                                                                        |
| `language`, `quality`, `speed`, `temperature`, `voiceGuidance` | no       | —                     | Forwarded as-is to PlayHT.                                                                                                        |
| `baseUrl`                                                      | no       | `https://api.play.ht` | Override for staging / enterprise hosts.                                                                                          |
| `fetch`                                                        | no       | `globalThis.fetch`    | Inject for tests; opportunistic HTTP/2 multiplexing is enabled for HTTPS targets.                                                 |

## Notes

- `session.close(reason)` aborts in-flight requests and refuses further `send()` calls.
- Whitespace-only `send()` is a no-op (matches the Cartesia / ElevenLabs / Azure adapters).
- This adapter does not currently use PlayHT's WebSocket streaming endpoint; for low TTFB, the HTTP streaming endpoint is good enough. Open an issue if you need WebSocket.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `playht` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming PlayHT; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Read from the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
