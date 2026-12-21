import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { lmnt as rawlmnt } from "./lmnt";
export const lmnt: typeof rawlmnt = (...args) =>
  guardVoiceAdapter(rawlmnt(...args), "lmnt");
export type {
  LMNTAudioFormat,
  LMNTLanguage,
  LMNTModel,
  LMNTSampleRate,
  LMNTTTSOptions,
} from "./types";
