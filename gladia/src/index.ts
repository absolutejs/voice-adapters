import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { gladia as rawgladia } from "./gladia";
export const gladia: typeof rawgladia = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("gladia", rawgladia, args[0]),
    "gladia",
  );
export type {
  GladiaEncoding,
  GladiaLanguageConfig,
  GladiaModel,
  GladiaSTTOptions,
} from "./types";
