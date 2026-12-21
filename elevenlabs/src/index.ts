import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { elevenlabs as rawelevenlabs } from "./elevenlabs";
export const elevenlabs: typeof rawelevenlabs = (...args) =>
  guardVoiceAdapter(rawelevenlabs(...args), "elevenlabs");
export type {
  ElevenLabsOutputFormat,
  ElevenLabsTTSModel,
  ElevenLabsTTSOptions,
  ElevenLabsTTSTransport,
  ElevenLabsWebSocketOptions,
  ElevenLabsVoiceSettings,
} from "./types";
