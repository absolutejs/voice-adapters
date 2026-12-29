import { adapter } from "../diagnostics/rules";
export default adapter("rime", {
  rime({ telephony, speed }) {
    telephony("audioFormat");
    speed("speedAlpha");
  },
});
