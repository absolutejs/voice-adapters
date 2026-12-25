import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { rime as rawrime } from "./rime";
export const rime: typeof rawrime = (...args) =>
  guardVoiceAdapter(voiceProviderAdapter("rime", rawrime, args[0]), "rime");
export type {
  RimeAudioFormat,
  RimeModel,
  RimeSampleRate,
  RimeTTSOptions,
} from "./types";
