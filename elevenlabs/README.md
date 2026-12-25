# `@absolutejs/voice-elevenlabs`

ElevenLabs text-to-speech adapter for `@absolutejs/voice`.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```bash
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-elevenlabs@0.1.0
```

## Setup

```ts
import { elevenlabs } from "@absolutejs/voice-elevenlabs";

const tts = elevenlabs({
  apiKey: process.env.ELEVENLABS_API_KEY!,
  voiceId: "JBFqnCBsd6RMkjVDRZzb",
  modelId: "eleven_flash_v2_5",
  outputFormat: "pcm_16000",
});
```

The adapter uses ElevenLabs' official streaming text-to-speech endpoint and emits normalized `audio` events with PCM chunks.

If you need a warm persistent TTS session for lower turn startup latency, you can opt into ElevenLabs' WebSocket transport:

```ts
const tts = elevenlabs({
  apiKey: process.env.ELEVENLABS_API_KEY!,
  voiceId: "JBFqnCBsd6RMkjVDRZzb",
  modelId: "eleven_flash_v2_5",
  outputFormat: "ulaw_8000",
  transport: "websocket",
  websocket: {
    autoMode: true,
    inactivityTimeoutSec: 180,
  },
});
```

## What It Maps

- HTTP chunked audio stream -> `audio`
- warm WebSocket stream-input session -> `audio`
- request failures -> normalized `error`
- adapter close -> normalized `close`

This adapter currently supports PCM output formats for compatibility with `@absolutejs/voice` audio events.

## Options

Supported options include:

- `apiKey`
- `voiceId`
- `modelId`
- `outputFormat`
- `languageCode`
- `voiceSettings`
- `seed`
- `enableLogging`
- `optimizeStreamingLatency`
- `transport`
- `websocket`

## API Key

Set `ELEVENLABS_API_KEY` in your runtime environment, or pass the key explicitly in the adapter config.

ElevenLabs references used for this adapter design:

- https://elevenlabs.io/docs/api-reference/text-to-speech
- https://elevenlabs.io/docs/api-reference/streaming
- https://elevenlabs.io/docs/capabilities/text-to-speech

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `elevenlabs` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming ElevenLabs; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

Both transports read ElevenLabs' status words (quota_exceeded, invalid_api_key, too_many_concurrent_requests, system_busy), so quota_exceeded sent with a 401 is still allowance. HTTP otherwise reads the HTTP status and the response body: 401 or 403 is credentials, 402 or a body that says the credit or quota is used up is allowance, 429 is busy, a 5xx or an unreachable provider is down; the WebSocket reads its close reason and generation timeouts.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
