import { adapter } from "../diagnostics/rules";
export default adapter("elevenlabs", {
  elevenlabs({ get, check }) {
    if (get("transport") !== "websocket") return;
    check(
      "websocket.inactivityTimeoutSec",
      (v) => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 180,
      "ElevenLabs rounds and clamps inactivityTimeoutSec to 1–180 seconds",
      true,
    );
    const idle = get("websocket.finalIdleTimeoutMs");
    for (const [field, min] of [
      ["keepAliveIntervalMs", 1000],
      ["finalIdleTimeoutMs", 50],
      [
        "generationTimeoutMs",
        typeof idle === "number" ? Math.max(50, idle) : 50,
      ],
    ] as const)
      check(
        "websocket." + field,
        (v) => typeof v === "number" && v >= min,
        "ElevenLabs raises short " + field + " values to its effective minimum",
        true,
      );
  },
});
