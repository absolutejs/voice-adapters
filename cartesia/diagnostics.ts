import { adapter } from "../diagnostics/rules";
export default adapter("cartesia", {
  cartesia({ check, positive }) {
    check(
      "outputFormat.container",
      (v) => v === "raw",
      "Stream Cartesia in a raw container",
    );
    check(
      "outputFormat.encoding",
      (v) =>
        typeof v === "string" &&
        ["pcm_s16le", "pcm_f32le", "pcm_mulaw", "mulaw", "pcm_alaw"].includes(
          v,
        ),
      "Choose a supported raw Cartesia encoding",
    );
    positive("outputFormat.sampleRate");
  },
});
