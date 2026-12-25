# `@absolutejs/voice-neets`

Neets text-to-speech adapter for `@absolutejs/voice`.

Wraps Neets's `/v1/tts` HTTP endpoint for low-cost TTS using their ar-diff-50k / style-tts-2 / vits models. Streams audio body straight through to voice's runtime.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-neets@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { neets } from "@absolutejs/voice-neets";

const app = voice({
  tts: neets({
    apiKey: process.env.NEETS_API_KEY!,
    voiceId: "us-male-2",
    // optional:
    model: "ar-diff-50k", // default; or 'style-tts-2' / 'vits'
    format: "pcm", // default; only "pcm" is supported for streaming
    sampleRate: 22_050, // default
    language: "en-us",
    temperature: 0.7,
  }),
});
```

## Options

| Option        | Required | Default                | Notes                                                                                    |
| ------------- | -------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| `apiKey`      | yes      | —                      | Neets API key, sent as `X-API-Key`.                                                      |
| `voiceId`     | yes      | —                      | Neets voice id.                                                                          |
| `model`       | no       | `ar-diff-50k`          | `ar-diff-50k`, `style-tts-2`, `vits`, or a future Neets model id.                        |
| `format`      | no       | `pcm`                  | Must be `pcm`. `mp3` / `wav` are rejected because they aren't streamable frame-by-frame. |
| `sampleRate`  | no       | `22050`                | Forwarded as `sample_rate`.                                                              |
| `language`    | no       | —                      | Forwarded as `language` (e.g. `en-us`, `es-es`).                                         |
| `temperature` | no       | —                      | Forwarded inside `params`.                                                               |
| `baseUrl`     | no       | `https://api.neets.ai` | Override for staging.                                                                    |
| `fetch`       | no       | `globalThis.fetch`     | Inject for tests; opportunistic HTTP/2 multiplexing on outbound HTTPS.                   |

## Notes

- Whitespace-only `send()` is a no-op.
- `session.close(reason)` aborts in-flight requests and refuses further sends.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `neets` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming Neets; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Read from the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
