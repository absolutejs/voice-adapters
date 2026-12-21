import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { speechmatics as rawspeechmatics } from "./speechmatics";
export const speechmatics: typeof rawspeechmatics = (...args) =>
  guardVoiceAdapter(rawspeechmatics(...args), "speechmatics");
export type {
  SpeechmaticsAudioEncoding,
  SpeechmaticsDiarizationMode,
  SpeechmaticsOperatingPoint,
  SpeechmaticsRegion,
  SpeechmaticsSTTOptions,
} from "./types";
