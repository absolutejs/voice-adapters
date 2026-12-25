import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { cartesia as rawcartesia } from "./cartesia";
export const cartesia: typeof rawcartesia = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("cartesia", rawcartesia, args[0]),
    "cartesia",
  );
export type {
  CartesiaOutputContainer,
  CartesiaOutputEncoding,
  CartesiaOutputFormat,
  CartesiaSampleRate,
  CartesiaTTSModel,
  CartesiaTTSOptions,
  CartesiaTTSTransport,
  CartesiaVoice,
  CartesiaVoiceMode,
} from "./types";
