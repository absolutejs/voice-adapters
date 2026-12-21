import { guardVoiceAdapter } from "@absolutejs/voice/spend";
import { azureTTS as rawazureTTS } from "./azure";
export const azureTTS: typeof rawazureTTS = (...args) =>
  guardVoiceAdapter(rawazureTTS(...args), "azureTTS");
import { azureSTT as rawazureSTT } from "./azureStt";
export const azureSTT: typeof rawazureSTT = (...args) =>
  guardVoiceAdapter(rawazureSTT(...args), "azureSTT");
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
