import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { openai as rawopenai } from "./openai";
export const openai: typeof rawopenai = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("openai", rawopenai, args[0]),
    "openai",
  );
export type {
  OpenAIBuiltInVoice,
  OpenAICustomVoice,
  OpenAIInputTranscriptionModel,
  OpenAINoiseReduction,
  OpenAIRealtimeAdapterOptions,
  OpenAIRealtimeModel,
  OpenAIRealtimeVoice,
  OpenAIResponseMode,
} from "./types";
