import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { smallest as rawsmallest } from "./smallest";
export const smallest: typeof rawsmallest = (...args) =>
  guardVoiceAdapter(rawsmallest(...args), "smallest");
export type {
  SmallestLanguage,
  SmallestModel,
  SmallestSampleRate,
  SmallestTTSOptions,
} from "./types";
