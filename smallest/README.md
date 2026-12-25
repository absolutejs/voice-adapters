# `@absolutejs/voice-smallest`

Smallest AI text-to-speech adapter for `@absolutejs/voice`.

Wraps Smallest AI's `/api/v1/{model}/get_speech` HTTP endpoint behind voice's `TTSAdapter` seam. Lightning + Lightning-v2 models, English + Hindi.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-smallest@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { smallest } from "@absolutejs/voice-smallest";

const app = voice({
  tts: smallest({
    apiKey: process.env.SMALLEST_API_KEY!,
    voiceId: "george",
    // optional:
    model: "lightning", // default; or 'lightning-v2'
    sampleRate: 24_000, // default
    language: "en",
    speed: 1.0,
    similarity: 0.5,
    consistency: 0.5,
    enhancement: 1,
  }),
});
```

## Options

| Option                                              | Required | Default                         | Notes                                                                    |
| --------------------------------------------------- | -------- | ------------------------------- | ------------------------------------------------------------------------ |
| `apiKey`                                            | yes      | —                               | Smallest API key, sent as `Authorization: Bearer <key>`.                 |
| `voiceId`                                           | yes      | —                               | Smallest voice id.                                                       |
| `model`                                             | no       | `lightning`                     | Selects the URL path segment (`/api/v1/{model}/get_speech`).             |
| `sampleRate`                                        | no       | `24_000`                        | Forwarded as `sample_rate`. Adapter emits PCM s16le frames at this rate. |
| `language`                                          | no       | —                               | `en`, `hi`.                                                              |
| `speed`, `similarity`, `consistency`, `enhancement` | no       | —                               | Forwarded to Smallest.                                                   |
| `baseUrl`                                           | no       | `https://waves-api.smallest.ai` | Override for staging.                                                    |
| `fetch`                                             | no       | `globalThis.fetch`              | Inject for tests; opportunistic HTTP/2 multiplexing on outbound HTTPS.   |

## Notes

- Whitespace-only `send()` is a no-op.
- Adapter requests `add_wav_header: false` so the body is raw PCM.
- `session.close(reason)` aborts in-flight requests and refuses further sends.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `smallest` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming Smallest; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Read from the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
