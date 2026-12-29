import { adapter } from "../diagnostics/rules";
export default adapter("openai-whisper", {
  openaiWhisper({ check }) {
    check("flushOnClose", (v) => v === false, "Flush Whisper turns explicitly");
  },
});
