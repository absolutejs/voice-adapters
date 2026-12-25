# `@absolutejs/voice-assemblyai`

AssemblyAI speech-to-text adapter for `@absolutejs/voice`.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```bash
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-assemblyai@0.1.0
```

## Setup

```ts
import { assemblyai } from "@absolutejs/voice-assemblyai";

const stt = assemblyai({
  apiKey: process.env.ASSEMBLYAI_API_KEY!,
  speechModel: "universal-streaming-english",
  formatTurns: true,
});
```

The adapter accepts `16kHz` mono `pcm_s16le` audio from core and sends it to AssemblyAI's official streaming WebSocket API.

## What It Maps

- streaming `Turn` with `end_of_turn=false` -> `partial`
- streaming `Turn` with `end_of_turn=true` -> `final`
- streaming `Turn` with `end_of_turn=true` -> normalized `endOfTurn`
- websocket errors -> normalized `error`
- websocket close -> normalized `close`

AssemblyAI's streaming output is immutable, so the adapter treats in-progress turns as partial updates and the terminal turn message as the final transcript for that turn.

## Options

Supported options include:

- `apiKey`
- `speechModel`
- `formatTurns`
- `keytermsPrompt`
- `endOfTurnConfidenceThreshold`
- `minEndOfTurnSilenceWhenConfident`
- `maxTurnSilence`
- `token`

## API Key

Set `ASSEMBLYAI_API_KEY` in your runtime environment, or pass the key explicitly in the adapter config.

AssemblyAI references used for this adapter design:

- https://www.assemblyai.com/docs/speech-to-text/streaming
- https://www.assemblyai.com/docs/streaming/universal-streaming
- https://www.assemblyai.com/docs/universal-streaming/turn-detection

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `assemblyai` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming AssemblyAI; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

AssemblyAI's account close codes are reported as errors, since a close alone reads as a dropped stream: 4001 (not authorized) is credentials, 4002 (insufficient funds) and 4003 (free tier) are allowance. Socket errors are read too.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
