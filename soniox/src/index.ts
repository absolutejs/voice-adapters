import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { soniox as rawsoniox } from "./soniox";
export const soniox: typeof rawsoniox = (...args) =>
  guardVoiceAdapter(rawsoniox(...args), "soniox");
export type {
  SonioxAudioEncoding,
  SonioxModel,
  SonioxSTTOptions,
} from "./types";
