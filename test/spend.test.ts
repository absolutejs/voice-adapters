import { test, expect } from "bun:test";
const config = {
  apiKey: "fixture",
  voiceId: "fixture",
  region: "test",
  subscriptionKey: "test",
  accessToken: "test",
  userId: "test",
  voice: "test",
  speaker: "cove",
  project: "fixture",
} as never;
test("assemblyai requires admission", async () => {
  const { assemblyai } = await import("../assemblyai/src/index");
  const adapter = assemblyai(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("azureTTS requires admission", async () => {
  const { azureTTS } = await import("../azure/src/index");
  const adapter = azureTTS(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("azureSTT requires admission", async () => {
  const { azureSTT } = await import("../azure/src/index");
  const adapter = azureSTT(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("cartesia requires admission", async () => {
  const { cartesia } = await import("../cartesia/src/index");
  const adapter = cartesia(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("deepgram requires admission", async () => {
  const { deepgram } = await import("../deepgram/src/index");
  const adapter = deepgram(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("elevenlabs requires admission", async () => {
  const { elevenlabs } = await import("../elevenlabs/src/index");
  const adapter = elevenlabs(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("gemini requires admission", async () => {
  const { gemini } = await import("../gemini/src/index");
  const adapter = gemini(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("gladia requires admission", async () => {
  const { gladia } = await import("../gladia/src/index");
  const adapter = gladia(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("googleSpeech requires admission", async () => {
  const { googleSpeech } = await import("../google-speech/src/index");
  const adapter = googleSpeech(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("googleSpeechStream requires admission", async () => {
  const { googleSpeechStream } = await import("../google-speech/src/index");
  const adapter = googleSpeechStream(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("lmnt requires admission", async () => {
  const { lmnt } = await import("../lmnt/src/index");
  const adapter = lmnt(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("neets requires admission", async () => {
  const { neets } = await import("../neets/src/index");
  const adapter = neets(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("openai requires admission", async () => {
  const { openai } = await import("../openai/src/index");
  const adapter = openai(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("openaiWhisper requires admission", async () => {
  const { openaiWhisper } = await import("../openai-whisper/src/index");
  const adapter = openaiWhisper(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("playht requires admission", async () => {
  const { playht } = await import("../playht/src/index");
  const adapter = playht(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("rime requires admission", async () => {
  const { rime } = await import("../rime/src/index");
  const adapter = rime(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("smallest requires admission", async () => {
  const { smallest } = await import("../smallest/src/index");
  const adapter = smallest(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("soniox requires admission", async () => {
  const { soniox } = await import("../soniox/src/index");
  const adapter = soniox(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
test("speechmatics requires admission", async () => {
  const { speechmatics } = await import("../speechmatics/src/index");
  const adapter = speechmatics(config);
  await expect(
    Promise.resolve().then(() => adapter.open({} as never)),
  ).rejects.toThrow(/policy/);
});
