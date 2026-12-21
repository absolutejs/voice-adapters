import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { gladia as rawgladia } from "./gladia";
export const gladia: typeof rawgladia = (...args) =>
  guardVoiceAdapter(rawgladia(...args), "gladia");
export type {
  GladiaEncoding,
  GladiaLanguageConfig,
  GladiaModel,
  GladiaSTTOptions,
} from "./types";
