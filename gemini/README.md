# @absolutejs/voice-gemini

## Migrating to 0.1

Use Voice 0.1 with [Billing 0.27 spend admission](https://github.com/absolutejs/billing/blob/main/docs/spend.md). Before opening a remote session require a gateway that enforces a hard maximum. Await close inside the same authorized run and verify the final cost independently.

Gemini Live realtime adapter for `@absolutejs/voice`.

```ts
import { gemini } from "@absolutejs/voice-gemini";

const realtime = gemini({
  apiKey: process.env.GEMINI_API_KEY!,
  model: "gemini-2.5-flash-native-audio-preview-12-2025",
});
```

The adapter targets the Google AI Gemini Live WebSocket API and normalizes input transcripts, output transcripts, assistant audio, turn completion, and errors into the shared `RealtimeAdapter` contract.
