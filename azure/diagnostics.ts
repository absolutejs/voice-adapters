import { adapter } from "../diagnostics/rules";
export default adapter("azure", {
  azureSTT({ region, positive }) {
    region();
    positive("connectTimeoutMs");
  },
  azureTTS({ region, speed }) {
    region();
    speed("styleDegree");
  },
});
