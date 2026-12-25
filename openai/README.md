# `@absolutejs/voice-openai`

Input transcription log probabilities are requested by default and normalized
as `Transcript.tokens`, with aggregate transcript confidence available for
provider-neutral routing and calibration. Set `inputTranscriptionLogprobs: false`
to omit the optional Realtime field.

OpenAI realtime adapter for `@absolutejs/voice`.

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

## Install

```ts
bun add @absolutejs/billing@0.27.0 @absolutejs/voice@0.1.0 @absolutejs/voice-openai@0.1.0
```

## Setup

```ts
import { openai } from "@absolutejs/voice-openai";

const realtime = openai({
  apiKey: process.env.OPENAI_API_KEY!,
  model: "gpt-realtime-mini",
  voice: "marin",
  instructions: "Be concise and clear.",
  inputTranscriptionModel: "gpt-transcribe",
});
```

This adapter uses OpenAI's official Realtime WebSocket API and normalizes it into the core `RealtimeAdapter` contract.

## What It Maps

- `conversation.item.input_audio_transcription.delta` -> `partial`
- `conversation.item.input_audio_transcription.completed` -> `final`
- completed input transcription -> normalized `endOfTurn`
- `response.output_audio.delta` -> `audio`
- realtime `error` events -> normalized `error`
- websocket close -> normalized `close`

For string input, the adapter emits a local final transcript immediately and then requests an OpenAI response. For audio input, it buffers PCM audio and commits the turn after a short inactivity window.

The response transcript events (`response.audio_transcript.*`, `response.output_audio_transcript.*`, `response.output_text.*`) are disabled by default to keep the adapter focused on user-input STT. Enable them only if your application intentionally consumes assistant output transcripts.

## Input Audio Format

OpenAI Realtime currently expects `pcm16` audio at `24kHz` mono for streaming audio input. This adapter enforces that requirement when you call `send(audio)`.

Output audio is normalized as raw `pcm_s16le` at `24kHz` mono.

## Options

Supported options include:

- `apiKey`
- `model`
- `emitResponseTranscripts`
- `voice`
- `instructions`
- `inputTranscriptionModel`
- `inputTranscriptionLanguage`
- `inputTranscriptionPrompt`
- `maxOutputTokens`
- `autoCommitSilenceMs`
- `noiseReduction`
- `responseMode`
- `speed`
- `temperature`

## API Key

Set `OPENAI_API_KEY` in your runtime environment, or pass the key explicitly in the adapter config.

OpenAI references used for this adapter design:

- https://developers.openai.com/api/reference/resources/realtime
- https://developers.openai.com/api/docs/models

### Migration to 0.2

Input transcription defaults to gpt-transcribe over WebSocket for committed turns. Set inputTranscriptionModel to null to disable it. Legacy input transcription IDs are rejected before opening the socket. Continue using the bounded Voice session policy and account for all transcription charges. This session does not use the separate buffered turn gateway. See [Realtime transcription](https://developers.openai.com/api/docs/guides/realtime-transcription).

## Health

[`@absolutejs/voice/health`](https://www.npmjs.com/package/@absolutejs/voice) judges speech per provider. This adapter names itself `openai` and says what each failure means by setting `voiceFailure` on the errors it raises. A refused key (`credentials`) or used-up credit (`allowance`) fails the speech check at once, naming OpenAI; rate limits, timeouts and outages count only when they keep happening. Nothing to configure: it needs `@absolutejs/voice` 0.1.3 or later.

OpenAI's error codes are read (invalid_api_key is credentials, insufficient_quota allowance, rate_limit_exceeded busy), as are the status of a refused upgrade and a session that closes or times out before it is ready.

## Voice 0.9

Use managedVoiceProviders.bind with a single-use grant, the built-in transport and a supervised spending limit. Follow the [Voice provider cutover](https://github.com/absolutejs/voice#voice-09-provider-cutover) before enabling live traffic.
