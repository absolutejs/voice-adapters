import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { googleSpeech as rawgoogleSpeech } from "./googleSpeech";
export const googleSpeech: typeof rawgoogleSpeech = (...args) =>
  guardVoiceAdapter(rawgoogleSpeech(...args), "googleSpeech");
export type { GoogleSpeechSession } from "./googleSpeech";
import { googleSpeechStream as rawgoogleSpeechStream } from "./googleSpeechStream";
export const googleSpeechStream: typeof rawgoogleSpeechStream = (...args) =>
  guardVoiceAdapter(rawgoogleSpeechStream(...args), "googleSpeechStream");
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
