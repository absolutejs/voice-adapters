import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { smallest as rawsmallest } from "./smallest";
export const smallest: typeof rawsmallest = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("smallest", rawsmallest, args[0]),
    "smallest",
  );
export type {
  SmallestLanguage,
  SmallestModel,
  SmallestSampleRate,
  SmallestTTSOptions,
} from "./types";
