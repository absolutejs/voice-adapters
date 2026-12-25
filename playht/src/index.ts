import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { playht as rawplayht } from "./playht";
export const playht: typeof rawplayht = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("playht", rawplayht, args[0]),
    "playht",
  );
export type {
  PlayHTOutputFormat,
  PlayHTQuality,
  PlayHTSampleRate,
  PlayHTTTSOptions,
  PlayHTVoiceEngine,
} from "./types";
