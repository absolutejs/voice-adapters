import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { lmnt as rawlmnt } from "./lmnt";
export const lmnt: typeof rawlmnt = (...args) =>
  guardVoiceAdapter(voiceProviderAdapter("lmnt", rawlmnt, args[0]), "lmnt");
export type {
  LMNTAudioFormat,
  LMNTLanguage,
  LMNTModel,
  LMNTSampleRate,
  LMNTTTSOptions,
} from "./types";
