import { adapter } from "../diagnostics/rules";
export default adapter("assemblyai", {
  assemblyai({ positive, fraction, get, invalid }) {
    fraction("endOfTurnConfidenceThreshold");
    positive("minEndOfTurnSilenceWhenConfident", 0);
    positive("maxTurnSilence");
    const min = get("minEndOfTurnSilenceWhenConfident"),
      max = get("maxTurnSilence");
    if (typeof min === "number" && typeof max === "number" && min > max)
      invalid.push("Keep minimum turn silence within maxTurnSilence");
  },
});
