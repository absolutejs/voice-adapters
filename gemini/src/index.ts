import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { gemini as rawgemini } from "./gemini";
export const gemini: typeof rawgemini = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("gemini", rawgemini, args[0]),
    "gemini",
  );
export type {
  GeminiLiveAdapterOptions,
  GeminiLiveModel,
  GeminiLiveResponseModality,
  GeminiLiveVoiceName,
} from "./types";
