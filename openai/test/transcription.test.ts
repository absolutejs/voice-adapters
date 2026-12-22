import { test, expect } from "bun:test";
import { openai } from "../src/openai";
test("legacy transcription settings fail before opening a socket", () => {
  expect(() =>
    openai({
      apiKey: "test",
      inputTranscriptionModel: "whisper-1",
    } as never).open({} as never),
  ).toThrow("gpt-transcribe");
});
