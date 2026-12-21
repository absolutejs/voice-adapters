import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { rime as rawrime } from "./rime";
export const rime: typeof rawrime = (...args) =>
  guardVoiceAdapter(rawrime(...args), "rime");
export type {
  RimeAudioFormat,
  RimeModel,
  RimeSampleRate,
  RimeTTSOptions,
} from "./types";
