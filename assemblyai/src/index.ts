import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { assemblyai as rawassemblyai } from "./assemblyai";
export const assemblyai: typeof rawassemblyai = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("assemblyai", rawassemblyai, args[0]),
    "assemblyai",
  );
export type { AssemblyAISpeechModel, AssemblyAISTTOptions } from "./types";
