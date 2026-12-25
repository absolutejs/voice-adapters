import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { speechmatics as rawspeechmatics } from "./speechmatics";
export const speechmatics: typeof rawspeechmatics = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("speechmatics", rawspeechmatics, args[0]),
    "speechmatics",
  );
export type {
  SpeechmaticsAudioEncoding,
  SpeechmaticsDiarizationMode,
  SpeechmaticsOperatingPoint,
  SpeechmaticsRegion,
  SpeechmaticsSTTOptions,
} from "./types";
