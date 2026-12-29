import { adapter } from "../diagnostics/rules";
export default adapter("speechmatics", {
  speechmatics({ speed, positive, region }) {
    region();
    positive("connectTimeoutMs");
    speed("maxDelay");
  },
});
