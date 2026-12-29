import { adapter } from "../diagnostics/rules";
export default adapter("lmnt", {
  lmnt({ telephony, speed }) {
    telephony("format");
    speed();
  },
});
