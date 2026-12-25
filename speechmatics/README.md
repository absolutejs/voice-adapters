# `@absolutejs/voice-speechmatics`

Speechmatics real-time speech-to-text adapter for `@absolutejs/voice`.

Speaks Speechmatics' v2 WebSocket protocol directly: connect → `StartRecognition` → binary audio frames → `AddPartialTranscript` / `AddTranscript` / `EndOfTranscript` → `EndOfStream`. No Speechmatics SDK dependency.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```sh
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-speechmatics@0.1.0
```

`@absolutejs/voice` is a required peer.

## Use

```ts
import { voice } from "@absolutejs/voice";
import { speechmatics } from "@absolutejs/voice-speechmatics";

const app = voice({
  stt: speechmatics({
    apiKey: process.env.SPEECHMATICS_API_KEY!,
    region: "eu2", // 'eu' | 'eu2' | 'usa'
    language: "en",
    operatingPoint: "enhanced", // or 'standard' for lower latency
    enablePartials: true,
    diarization: "speaker", // optional
  }),
  // ... tts + other options ...
});
```

For pre-issued JWT tokens (e.g., short-lived browser sessions):

```ts
speechmatics({ region: "eu2", jwt: shortLivedJwt, language: "en" });
```

## Options

| Option                                                         | Required | Default                              | Notes                                                                                                   |
| -------------------------------------------------------------- | -------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `apiKey` / `jwt`                                               | one of   | —                                    | API key or pre-issued JWT; passed as `?jwt=<token>` on the WebSocket URL per the Speechmatics protocol. |
| `region`                                                       | no       | `eu2`                                | `eu`, `eu2`, `usa`, or any region prefix that resolves to `wss://{region}.rt.speechmatics.com`.         |
| `baseUrl`                                                      | no       | `wss://{region}.rt.speechmatics.com` | Override for private/staging endpoints.                                                                 |
| `language`                                                     | no       | `en`                                 | BCP-47 code. Overridden when `STTAdapterOpenOptions.languageStrategy` fixes a language.                 |
| `operatingPoint`                                               | no       | `enhanced`                           | `enhanced` (higher quality) or `standard` (lower latency).                                              |
| `enablePartials`                                               | no       | `true`                               | Stream partial hypotheses.                                                                              |
| `diarization`                                                  | no       | —                                    | `speaker`, `channel`, `channel_and_speaker`, or `none`.                                                 |
| `maxDelay`, `speakerChangeSensitivity`, `punctuationOverrides` | no       | —                                    | Forwarded to `transcription_config`.                                                                    |
| `connectTimeoutMs`                                             | no       | `8000`                               | Time to wait for the `RecognitionStarted` ACK.                                                          |
| `webSocket.factory`                                            | no       | `new WebSocket(url)`                 | Inject a fake socket for tests.                                                                         |

## Notes

- Audio sent before the `RecognitionStarted` ACK is buffered and flushed once recognition starts.
- `AddPartialTranscript` → `partial` event, `AddTranscript` → `final` event, `EndOfTranscript` → `endOfTurn`.
- Punctuation tokens are joined to the preceding word (`Hello`, `world`, `.` → `Hello world.`).
- Average per-token confidence is lifted onto the transcript.
- `session.close(reason)` sends `EndOfStream` with the last `seq_no` and then closes the socket cleanly.
- Supported encodings on `STTAdapterOpenOptions.format.encoding`: `pcm_s16le`, `pcm_f32le`, `mulaw` / `pcm_mulaw`.

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `speechmatics` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming Speechmatics; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Speechmatics' error types are read: not_authorised is credentials, insufficient_funds and timelimit_exceeded are allowance, quota_exceeded (the contract's concurrent-session cap) is busy, internal_error is down. A close before recognition starts reads its code and reason.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
