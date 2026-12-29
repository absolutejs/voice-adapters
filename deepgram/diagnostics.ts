import { adapter } from "../diagnostics/rules";
export default adapter("deepgram", {
  deepgram({ positive, fraction, check }) {
    positive("keepAliveMs", 0);
    positive("connectTimeoutMs");
    positive("eotTimeoutMs");
    fraction("eotThreshold");
    fraction("eagerEotThreshold");
    check(
      "endpointing",
      (v) =>
        v === false ||
        (typeof v === "number" && Number.isSafeInteger(v) && v >= 0),
      "Set endpointing to false or nonnegative milliseconds",
    );
  },
});
