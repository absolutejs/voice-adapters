import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { neets as rawneets } from "./neets";
export const neets: typeof rawneets = (...args) =>
  guardVoiceAdapter(voiceProviderAdapter("neets", rawneets, args[0]), "neets");
export type {
  NeetsAudioFormat,
  NeetsLanguage,
  NeetsModel,
  NeetsSampleRate,
  NeetsTTSOptions,
} from "./types";
