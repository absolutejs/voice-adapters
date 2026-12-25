import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { googleSpeech as rawgoogleSpeech } from "./googleSpeech";
export const googleSpeech: typeof rawgoogleSpeech = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("googleSpeech", rawgoogleSpeech, args[0]),
    "googleSpeech",
  );
export type { GoogleSpeechSession } from "./googleSpeech";
import { googleSpeechStream as rawgoogleSpeechStream } from "./googleSpeechStream";
export const googleSpeechStream: typeof rawgoogleSpeechStream = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("googleSpeechStream", rawgoogleSpeechStream, args[0]),
    "googleSpeechStream",
  );
export type {
  GoogleSpeechStreamOptions,
  GoogleSpeechStreamTransport,
  GoogleSpeechStreamTransportFactory,
  GoogleSpeechStreamTransportFactoryInput,
} from "./googleSpeechStream";
export type {
  GoogleSpeechAuth,
  GoogleSpeechEncoding,
  GoogleSpeechModel,
  GoogleSpeechSTTOptions,
} from "./types";
