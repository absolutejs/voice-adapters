import { scan } from "./scan";
import { absent, unknown, type ImportedCall } from "@absolutejs/doctor/source";
function context(
  call: ImportedCall,
  invalid: string[],
  pending: string[],
  warnings: string[],
) {
  const get = (key: string) => call.literal(key);
  function check(
    key: string,
    valid: (v: ReturnType<typeof get>) => boolean,
    message: string,
    advisory = false,
  ) {
    const v = get(key);
    if (v === absent) return;
    if (
      v === unknown &&
      !call.objectLiteral?.(key) &&
      !call.isArray?.(key) &&
      call.callback?.(key) !== true
    )
      pending.push(key);
    else if (!valid(v)) (advisory ? warnings : invalid).push(message);
  }
  const positive = (key: string, min = 1) =>
    check(
      key,
      (v) => typeof v === "number" && Number.isSafeInteger(v) && v >= min,
      key + " must be an integer of at least " + min,
    );
  const fraction = (key: string) =>
    check(
      key,
      (v) => typeof v === "number" && v >= 0 && v <= 1,
      "Choose " + key + " between zero and one",
    );
  const speed = (key = "speed") =>
    check(
      key,
      (v) => typeof v === "number" && Number.isFinite(v) && v > 0,
      "Choose a positive " + key,
    );
  function strings(key: string, choices?: string[]) {
    if (get(key) === absent) return;
    const entries = call.members?.(key, "list");
    if (!entries && get(key) === unknown && !call.objectLiteral?.(key)) {
      pending.push(key);
      return;
    }
    if (!entries?.length) {
      invalid.push("Supply a nonempty list for " + key);
      return;
    }
    for (const item of entries) {
      const value = item.literal("$self");
      if (value === unknown) pending.push(key);
      else if (
        typeof value !== "string" ||
        !value.trim() ||
        (choices && !choices.includes(value))
      ) {
        invalid.push(
          "Check " +
            key +
            (choices ? " using " + choices.join(" or ") : " for blank entries"),
        );
        break;
      }
    }
  }
  function telephony(key: string) {
    if (get(key) === "mulaw")
      check(
        "sampleRate",
        (v) => v === 8000,
        "Match sampleRate to the 8000 Hz mulaw stream",
      );
  }
  function region() {
    if (get("baseUrl") === absent)
      check(
        "region",
        (v) => typeof v === "string" && /^[a-z0-9-]+$/i.test(v),
        "Supply a region label without a domain or path",
      );
  }
  return {
    get,
    check,
    positive,
    speed,
    fraction,
    strings,
    telephony,
    region,
    invalid,
  };
}

type Rule = (options: ReturnType<typeof context>) => void;
export function adapter(name: string, rules: Record<string, Rule>) {
  const pkg = "@absolutejs/voice-" + name;
  return scan(pkg, pkg, (call) => {
    if (call.method || !Object.hasOwn(rules, call.name)) return;
    if (!call.objectLiteral?.("$self"))
      return call.literal("$self") === unknown &&
        !call.isArray?.("$self") &&
        call.argumentCallback?.(0) !== true
        ? {
            status: "skip",
            detail: "Dynamic options require runtime validation.",
          }
        : { status: "fail", detail: "Provide an adapter options object." };
    const invalid: string[] = [],
      pending: string[] = [],
      warnings: string[] = [];
    rules[call.name]!(context(call, invalid, pending, warnings));
    if (invalid.length) return { status: "fail", detail: invalid.join(". ") };
    if (warnings.length) return { status: "warn", detail: warnings.join(". ") };
    if (pending.length)
      return {
        status: "skip",
        detail: "Dynamic options require runtime validation.",
      };
    return {
      status: "ok",
      detail:
        "Static transport options checked. Verify credentials and service availability separately.",
    };
  });
}
