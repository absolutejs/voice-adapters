import {
  mkdtempSync,
  mkdirSync,
  symlinkSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import type { DiagnosticsProvider } from "@absolutejs/doctor";
const root = mkdtempSync(join(tmpdir(), "voice-diagnostics-"));
try {
  const meta = await Bun.file(join(process.cwd(), "package.json")).json();
  const pkg = meta.name;
  mkdirSync(join(root, "node_modules/@absolutejs"), { recursive: true });
  symlinkSync(process.cwd(), join(root, "node_modules", pkg));
  const provider: DiagnosticsProvider = (
    await import(Bun.resolveSync(pkg + "/diagnostics", root))
  ).default;
  assert.equal(provider.contract, 1);
  async function verify(code: string, expected: string) {
    writeFileSync(join(root, "app.ts"), code + ";throw Error('NEVER_EXECUTE')");
    const rows = await provider.check({
      root,
      scope: "focused",
      capabilities: ["local"],
      signal: new AbortController().signal,
    });
    const info = JSON.stringify(rows);
    assert(!info.includes("PRIVATE_MARKER"));
    assert.equal(rows.length, 1, info);
    assert.equal(rows[0]?.status, expected, info);
  }
  // Each case changes one adapter option without removing valid credentials.
  const voiceCases = {
    assemblyai: ["endOfTurnConfidenceThreshold", "1", "1.01"],
    azureSTT: ["connectTimeoutMs", "10", "0"],
    azureTTS: ["styleDegree", "1", "-1"],
    cartesia: [
      "outputFormat",
      "{container:'raw',encoding:'pcm_f32le'}",
      "{container:'wav'}",
    ],
    deepgram: ["keepAliveMs", "0", "-1"],
    elevenlabs: [
      "websocket",
      "{inactivityTimeoutSec:180}",
      "{inactivityTimeoutSec:181}",
    ],
    gemini: ["responseModalities", "['AUDIO']", "['IMAGE']"],
    gladia: ["languages", "['en']", "['en','']"],
    googleSpeech: ["flushOnClose", "false", "true"],
    googleSpeechStream: [
      "recognizer",
      "'projects/test/locations/global/recognizers/_'",
      "'wrong'",
    ],
    lmnt: ["sampleRate", "8000", "16000"],
    neets: ["temperature", "0", "-1"],
    openai: ["maxOutputTokens", "'inf'", "0"],
    openaiWhisper: ["flushOnClose", "false", "true"],
    playht: ["sampleRate", "8000", "16000"],
    rime: ["sampleRate", "8000", "16000"],
    smallest: ["speed", "1", "0"],
    soniox: ["languageHints", "['en']", "[1]"],
    speechmatics: ["maxDelay", "1", "0"],
  } as const;
  function extra(api: string) {
    switch (api) {
      case "elevenlabs":
        return "transport:'websocket',";
      case "lmnt":
        return "format:'mulaw',";
      case "playht":
        return "outputFormat:'mulaw',";
      case "rime":
        return "audioFormat:'mulaw',";
      default:
        return "";
    }
  }
  for (const { name } of meta.absolutejs.doctorWiring.self) {
    const [key, valid, broken] = voiceCases[name as keyof typeof voiceCases];
    const prefix = "import {" + name + " as make} from '" + pkg + "'; make(";
    for (const input of [valid, broken, "dynamic"]) {
      await verify(
        prefix +
          "{apiKey:'PRIVATE_MARKER'," +
          extra(name) +
          key +
          ":" +
          input +
          "})",
        input === valid
          ? "ok"
          : input === broken
            ? name === "elevenlabs"
              ? "warn"
              : "fail"
            : "skip",
      );
    }
    await verify(prefix + "options)", "skip");
  }
  console.log(pkg, "provider verified");
} finally {
  rmSync(root, { recursive: true, force: true });
}
