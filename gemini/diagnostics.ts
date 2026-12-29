import { adapter } from "../diagnostics/rules";
export default adapter("gemini", {
  gemini({ positive, fraction, strings }) {
    strings("responseModalities", ["AUDIO", "TEXT"]);
    positive("maxOutputTokens");
    positive("topK");
    fraction("topP");
  },
});
