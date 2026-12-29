import { adapter } from "../diagnostics/rules";
export default adapter("gladia", {
  gladia({ positive, strings }) {
    positive("connectTimeoutMs");
    strings("languages");
  },
});
