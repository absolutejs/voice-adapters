import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { openaiWhisper as rawopenaiWhisper } from "./openaiWhisper";
export const openaiWhisper: typeof rawopenaiWhisper = (...args) =>
  guardVoiceAdapter(rawopenaiWhisper(...args), "openaiWhisper");
export type { OpenAIWhisperSession } from "./openaiWhisper";
export type {
  OpenAIWhisperModel,
  OpenAIWhisperResponseFormat,
  OpenAIWhisperSTTOptions,
} from "./types";
