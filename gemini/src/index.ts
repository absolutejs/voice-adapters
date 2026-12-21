import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { gemini as rawgemini } from "./gemini";
export const gemini: typeof rawgemini = (...args) =>
  guardVoiceAdapter(rawgemini(...args), "gemini");
export type {
  GeminiLiveAdapterOptions,
  GeminiLiveModel,
  GeminiLiveResponseModality,
  GeminiLiveVoiceName,
} from "./types";
