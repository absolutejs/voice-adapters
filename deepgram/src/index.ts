import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { deepgram as rawdeepgram } from "./deepgram";
export const deepgram: typeof rawdeepgram = (...args) =>
  guardVoiceAdapter(rawdeepgram(...args), "deepgram");
export type {
  DeepgramConversationalOptions,
  DeepgramFluxModel,
  DeepgramModel,
  DeepgramNovaModel,
  DeepgramSTTOptions,
  DeepgramTranscriptionOptions,
} from "./types";
