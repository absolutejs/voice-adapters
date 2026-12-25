import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { elevenlabs as rawelevenlabs } from "./elevenlabs";
export const elevenlabs: typeof rawelevenlabs = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("elevenlabs", rawelevenlabs, args[0]),
    "elevenlabs",
  );
export type {
  ElevenLabsOutputFormat,
  ElevenLabsTTSModel,
  ElevenLabsTTSOptions,
  ElevenLabsTTSTransport,
  ElevenLabsWebSocketOptions,
  ElevenLabsVoiceSettings,
} from "./types";
