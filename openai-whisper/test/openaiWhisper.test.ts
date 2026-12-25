import { test, expect } from "bun:test";
import { openaiWhisper } from "../src";
const options = {
  sessionId: "stable",
  format: {
    channels: 1,
    container: "raw",
    encoding: "pcm_s16le",
    sampleRateHz: 16000,
  },
} as const;
function make(fail = false, flushOnClose = false) {
  const calls: string[] = [],
    received: number[] = [],
    events: string[] = [];
  const adapter = openaiWhisper({
    maxBufferedBytes: 6,
    flushOnClose,
    async authorize(turn) {
      calls.push(turn.turnId);
      return turn;
    },
    gateway: {
      mode: "turn",
      async transcribe(_, input) {
        received.push(...input.data);
        if (fail) throw Error("private");
        return { text: "verified" };
      },
    },
  });
  const session = adapter.open(options);
  for (const key of ["final", "endOfTurn", "close", "error"] as const)
    session.on(key, () => {
      events.push(key);
    });
  return { adapter, session, calls, received, events };
}
test("coalesces flushes and drains close with one grant per turn", async () => {
  const { session, calls, received, events } = make();
  const bytes = new Uint8Array([1, 2]);
  await session.send(bytes);
  bytes.fill(0);
  await session.send(new Uint8Array([3, 4]));
  await Promise.all([session.flush(), session.flush()]);
  await session.send(bytes);
  await session.flush();
  await Promise.all([session.close(), session.close()]);
  expect(received).toEqual([1, 2, 3, 4, 0, 0]);
  expect(new Set(calls).size).toBe(2);
  expect(events).toEqual(["final", "endOfTurn", "final", "endOfTurn", "close"]);
});
test("holds ambiguous turns without retry", async () => {
  const { session, calls, events } = make(true);
  await session.send(new Uint8Array(2));
  await expect(session.flush()).rejects.toThrow("review");
  await expect(session.close()).rejects.toThrow("review");
  expect(calls.length).toBe(1);
  expect(events).toEqual(["error", "close"]);
});
test("rejects unsupported input and honors close policy", async () => {
  expect(() => make(false, true)).toThrow();
  for (const enabled of [false]) {
    const { session, adapter, calls } = make(false, enabled);
    expect(() =>
      adapter.open({
        ...options,
        format: { ...options.format, sampleRateHz: 8000 },
      }),
    ).toThrow();
    await expect(session.send(new Uint8Array(8))).rejects.toThrow();
    await session.send(new Uint8Array(2));
    await session.close();
    expect(calls.length).toBe(Number(enabled));
  }
  expect(() => openaiWhisper({} as never)).toThrow();
});
