import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { soniox as rawsoniox } from "./soniox";
export const soniox: typeof rawsoniox = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("soniox", rawsoniox, args[0]),
    "soniox",
  );
export type {
  SonioxAudioEncoding,
  SonioxModel,
  SonioxSTTOptions,
} from "./types";
