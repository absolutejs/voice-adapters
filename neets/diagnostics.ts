import { adapter } from "../diagnostics/rules";
export default adapter("neets", {
  neets({ positive, check }) {
    positive("sampleRate");
    check(
      "temperature",
      (v) => typeof v === "number" && Number.isFinite(v) && v >= 0,
      "Supply a nonnegative Neets temperature",
    );
  },
});
