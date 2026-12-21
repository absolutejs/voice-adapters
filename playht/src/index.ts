import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { playht as rawplayht } from "./playht";
export const playht: typeof rawplayht = (...args) =>
  guardVoiceAdapter(rawplayht(...args), "playht");
export type {
  PlayHTOutputFormat,
  PlayHTQuality,
  PlayHTSampleRate,
  PlayHTTTSOptions,
  PlayHTVoiceEngine,
} from "./types";
