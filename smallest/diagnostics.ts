import { adapter } from "../diagnostics/rules";
export default adapter("smallest", {
  smallest({ speed }) {
    speed();
  },
});
