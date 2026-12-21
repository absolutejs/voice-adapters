import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { neets as rawneets } from "./neets";
export const neets: typeof rawneets = (...args) =>
  guardVoiceAdapter(rawneets(...args), "neets");
export type {
  NeetsAudioFormat,
  NeetsLanguage,
  NeetsModel,
  NeetsSampleRate,
  NeetsTTSOptions,
} from "./types";
