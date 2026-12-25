# `@absolutejs/voice-rime`

Rime text-to-speech adapter for `@absolutejs/voice`.

Wraps Rime's `/v1/rime-tts` HTTP streaming endpoint behind voice's `TTSAdapter` seam. Supports the mist / mistv2 / arcana voice models for fast, conversational TTS.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-rime@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { rime } from "@absolutejs/voice-rime";

const app = voice({
  // ... stt + other voice options ...
  tts: rime({
    apiKey: process.env.RIME_API_KEY!,
    speaker: "cove",
    // optional:
    modelId: "mistv2", // default; or 'mist' / 'arcana'
    audioFormat: "pcm", // default; or 'mulaw' for telephony
    sampleRate: 22_050, // default
    speedAlpha: 1.0,
    lang: "eng",
    reduceLatency: true,
    pauseBetweenBrackets: true,
    phonemizeBetweenBrackets: true,
  }),
});
```

For telephony at 8 kHz μ-law:

```ts
rime({
  apiKey,
  speaker: "cove",
  audioFormat: "mulaw",
});
```

## Options

| Option                                                                                     | Required | Default                 | Notes                                                                  |
| ------------------------------------------------------------------------------------------ | -------- | ----------------------- | ---------------------------------------------------------------------- |
| `apiKey`                                                                                   | yes      | —                       | Rime API key, sent as `Authorization: Bearer <key>`.                   |
| `speaker`                                                                                  | yes      | —                       | Rime speaker id (`cove`, `marsh`, `river`, etc.).                      |
| `modelId`                                                                                  | no       | `mistv2`                | `mist`, `mistv2`, `arcana`, or a future Rime model id.                 |
| `audioFormat`                                                                              | no       | `pcm`                   | Must be `pcm` (PCM s16le) or `mulaw` (telephony @ 8 kHz).              |
| `sampleRate`                                                                               | no       | `22050`                 | Ignored for `mulaw`.                                                   |
| `lang`                                                                                     | no       | —                       | Language hint (`eng`, etc.).                                           |
| `speedAlpha`, `inlineSpeedAlpha`                                                           | no       | —                       | Forwarded to Rime.                                                     |
| `reduceLatency`, `pauseBetweenBrackets`, `phonemizeBetweenBrackets`, `noTextNormalization` | no       | —                       | Forwarded as boolean controls.                                         |
| `baseUrl`                                                                                  | no       | `https://users.rime.ai` | Override for staging hosts.                                            |
| `fetch`                                                                                    | no       | `globalThis.fetch`      | Inject for tests; opportunistic HTTP/2 multiplexing on outbound HTTPS. |

## Notes

- Whitespace-only `send()` is a no-op.
- `session.close(reason)` aborts in-flight requests and refuses further sends.
- This adapter targets Rime's HTTP streaming endpoint. If you need their WebSocket transport, open an issue.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `rime` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming Rime; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Read from the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
