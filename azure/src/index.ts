import {
  guardVoiceAdapter,
  voiceProviderAdapter,
} from "@absolutejs/voice/spend";
import { azureTTS as rawazureTTS } from "./azure";
export const azureTTS: typeof rawazureTTS = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("azureTTS", rawazureTTS, args[0]),
    "azureTTS",
  );
import { azureSTT as rawazureSTT } from "./azureStt";
export const azureSTT: typeof rawazureSTT = (...args) =>
  guardVoiceAdapter(
    voiceProviderAdapter("azureSTT", rawazureSTT, args[0]),
    "azureSTT",
  );
export type {
  AzureSTTAuth,
  AzureSTTOptions,
  AzureSTTOutputFormat,
  AzureSTTProfanityMode,
  AzureSTTRecognitionMode,
  AzureTTSAuth,
  AzureTTSOptions,
  AzureTTSOutputFormat,
  AzureTTSProsody,
} from "./types";
