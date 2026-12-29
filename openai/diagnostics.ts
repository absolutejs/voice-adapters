import { adapter } from "../diagnostics/rules";
export default adapter("openai", {
  openai({ positive, speed, check }) {
    check(
      "inputTranscriptionModel",
      (v) => v === null || v === "gpt-transcribe",
      "Use gpt-transcribe or null for committed turns",
    );
    positive("autoCommitSilenceMs");
    speed();
    check(
      "maxOutputTokens",
      (v) =>
        v === "inf" ||
        (typeof v === "number" && Number.isSafeInteger(v) && v > 0),
      "Set maxOutputTokens to a positive integer or inf",
    );
  },
});
