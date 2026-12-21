import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { assemblyai as rawassemblyai } from "./assemblyai";
export const assemblyai: typeof rawassemblyai = (...args) =>
  guardVoiceAdapter(rawassemblyai(...args), "assemblyai");
export type { AssemblyAISpeechModel, AssemblyAISTTOptions } from "./types";
