import { adapter } from "../diagnostics/rules";
export default adapter("playht", {
  playht({ telephony, speed }) {
    telephony("outputFormat");
    speed();
  },
});
