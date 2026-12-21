import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { openai as rawopenai } from "./openai";
export const openai: typeof rawopenai = (...args) =>
  guardVoiceAdapter(rawopenai(...args), "openai");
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
