import { adapter } from "../diagnostics/rules";
export default adapter("soniox", {
  soniox({ strings, positive }) {
    strings("languageHints");
    positive("connectTimeoutMs");
  },
});
