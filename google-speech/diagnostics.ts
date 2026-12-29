import { adapter } from "../diagnostics/rules";
export default adapter("google-speech", {
  googleSpeech({ positive, check }) {
    positive("maxBufferedBytes");
    check(
      "flushOnClose",
      (v) => v === false,
      "Flush Google Speech turns explicitly",
    );
  },
  googleSpeechStream({ strings, check }) {
    strings("languages");
    check(
      "recognizer",
      (v) =>
        typeof v === "string" &&
        /^projects\/[^/\s]+\/locations\/[^/\s]+\/recognizers\/[^/\s]+$/.test(v),
      "Use the full Google recognizer resource path",
    );
    for (const k of ["project", "location"])
      check(
        k,
        (v) => typeof v === "string" && !!v.trim() && !/[/?#\s]/.test(v),
        "Use a single Google resource identifier for " + k,
      );
  },
});
