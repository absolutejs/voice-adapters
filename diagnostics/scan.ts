import { scanCalls, type ImportedCall } from "@absolutejs/doctor/source";
import type { DiagnosticsProvider, Finding } from "@absolutejs/doctor";
import { dirname } from "node:path";

type Inspect = (
  call: ImportedCall,
) => Pick<Finding, "status" | "detail"> | undefined;
function sameInstallation(pkg: string, file: string) {
  try {
    return (
      Bun.resolveSync(pkg + "/diagnostics", dirname(file)) === import.meta.path
    );
  } catch {
    return false;
  }
}
export function scan(
  pkg: string,
  from: string,
  inspect: Inspect,
  methods: string[] = [],
): DiagnosticsProvider {
  return {
    contract: 1,
    check(ctx) {
      const findings: Finding[] = [];
      const result = scanCalls(
        ctx.root,
        (code) => code.includes(from),
        (call, { id, file, label }) => {
          if (call.from !== from) return;
          const finding = inspect(call);
          if (!finding) return;
          if (findings.length >= 96) return false;
          const api = call.name + (call.method ? "." + call.method : "");
          findings.push({
            id,
            label: label.slice(-64) + " " + api,
            ...(sameInstallation(pkg, call.importFile ?? file)
              ? finding
              : {
                  status: "skip" as const,
                  detail:
                    "Different Voice installation. Check from its project root.",
                }),
          });
        },
        ctx.signal,
        { followImports: true, methods: new Set(methods) },
      );
      if (
        result.truncated ||
        result.skipped ||
        result.configIssues ||
        result.presetWarning ||
        findings.length >= 96
      )
        findings.push({
          id: "partial",
          label: "Voice discovery",
          status: "warn",
          detail: "Incomplete scan. Check source size, aliases and syntax.",
        });
      if (!findings.length && ctx.scope !== "quick")
        findings.push({
          id: "wiring",
          label: "Voice wiring",
          status: "skip",
          detail: "No supported calls found.",
        });
      return findings;
    },
  };
}
