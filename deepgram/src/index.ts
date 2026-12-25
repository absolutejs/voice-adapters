import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { deepgram as rawdeepgram } from "./deepgram";
export const deepgram: typeof rawdeepgram = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("deepgram", rawdeepgram, args[0]),
    "deepgram",
  );
export type {
  DeepgramConversationalOptions,
  DeepgramFluxModel,
  DeepgramModel,
  DeepgramNovaModel,
  DeepgramSTTOptions,
  DeepgramTranscriptionOptions,
} from "./types";
