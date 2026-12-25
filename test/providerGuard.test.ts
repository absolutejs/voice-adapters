import { test, expect } from "bun:test";
const spend = await import(
  Bun.resolveSync("@absolutejs/voice/spend", import.meta.dir + "/../neets")
);
const options = {
  sessionId: "fixture",
  format: {
    container: "raw",
    encoding: "pcm_s16le",
    channels: 1,
    sampleRateHz: 16000,
  },
};
const config = {
  apiKey: "test",
  subscriptionKey: "test",
  region: "westus",
  speaker: "x",
  voice: "x",
  voiceId: "x",
  userId: "x",
  transport: "http",
};
function bind(name: string, make: Function, settings: object = config) {
  let row: any,
    allowed = true;
  const api = spend.managedVoiceProviders({
    ledger: {
      async transaction(k: string, f: Function) {
        return f({}, row, (r: unknown) => {
          row = r;
        });
      },
      budget() {
        return { reserve: async () => true, held: async () => true };
      },
    },
    live: () => true,
    authorize: async () => allowed,
  });
  const grant = {
    provider: name,
    actor: "u",
    tenant: "t",
    account: "a",
    session: "fixture",
    grantId: "g",
    revision: "r",
    enforced: true,
    configDigest: spend.voiceProviderConfigDigest(name, settings),
    deadline: Date.now() + 60000,
    maxOperations: 100,
    cost: {
      kind: "standalone",
      budget: "b",
      period: "today",
      maximumMicros: 10,
    },
  };
  const adapter = api.bind(grant, () => make(settings));
  return {
    adapter,
    revoke() {
      allowed = false;
    },
  };
}
for (const vendor of [
  "azure",
  "neets",
  "cartesia",
  "playht",
  "smallest",
  "rime",
  "elevenlabs",
])
  test(vendor + " closes before revoked synthesis", async () => {
    const name = vendor === "azure" ? "azureTTS" : vendor;
    const make = (await import("../" + vendor + "/src/index.ts"))[name];
    const original = globalThis.fetch;
    let sends = 0,
      audio = 0;
    globalThis.fetch = (async (url: URL, init: RequestInit) => {
      sends++;
      expect(init.redirect).toBe("error");
      const r = new Response(new Uint8Array([1, 2, 3, 4]));
      Object.defineProperty(r, "url", { value: url.href });
      return r;
    }) as never;
    try {
      const { adapter, revoke } = bind(name, make);
      const session = await adapter.open(options);
      session.on("audio", () => audio++);
      await session.send("approved");
      expect(sends).toBe(1);
      expect(audio).toBeGreaterThan(0);
      revoke();
      await expect(session.send("denied")).rejects.toThrow();
      await session.close();
      expect(sends).toBe(1);
      await expect(adapter.open(options)).rejects.toThrow();
    } finally {
      globalThis.fetch = original;
    }
  });
test("Google Speech discards buffered input at close", async () => {
  const { googleSpeech } = await import("../google-speech/src");
  const { adapter } = bind("googleSpeech", googleSpeech, {
    accessToken: "test",
  });
  let calls = 0;
  const original = globalThis.fetch;
  globalThis.fetch = (async () => {
    calls++;
    throw Error("denied");
  }) as never;
  try {
    const session = await adapter.open(options);
    await session.send(new Uint8Array([0, 0]));
    await session.close("revoked");
    expect(calls).toBe(0);
  } finally {
    globalThis.fetch = original;
  }
});
test("blocked providers and transport overrides fail before opening", async () => {
  const { neets } = await import("../neets/src");
  const { gladia } = await import("../gladia/src");
  const { lmnt } = await import("../lmnt/src");
  expect(() => bind("gladia", gladia)).toThrow();
  expect(() => bind("lmnt", lmnt)).toThrow();
  expect(() =>
    bind("neets", neets, { ...config, baseUrl: "https://fixture.invalid" }),
  ).toThrow();
});
test("AssemblyAI cannot release buffered audio after the grant is cancelled", async () => {
  const { assemblyai } = await import("../assemblyai/src");
  const saved = globalThis.WebSocket;
  let socket: EventTarget | undefined,
    count = 0;
  globalThis.WebSocket = class extends EventTarget {
    static OPEN = 1;
    readyState = 1;
    constructor() {
      super();
      socket = this;
    }
    send() {
      count++;
    }
    close() {}
  } as never;
  try {
    const { adapter } = bind("assemblyai", assemblyai, { apiKey: "fixture" });
    const c = new AbortController();
    const s = await adapter.open({ ...options, signal: c.signal });
    const pending = s.send(new Uint8Array([1, 2])).catch(() => {});
    await Bun.sleep(20);
    expect(socket).toBeDefined();
    c.abort();
    socket!.dispatchEvent(new Event("open"));
    await Bun.sleep(10);
    expect(count).toBe(0);
    await s.close();
    await pending;
  } finally {
    globalThis.WebSocket = saved;
  }
});
test("gRPC does not allow custom authorities or transports", async () => {
  const { googleSpeechStream } = await import("../google-speech/src");
  for (const override of [
    { authority: "fixture.invalid" },
    { path: "/proxy" },
    { transport: () => {} },
  ]) {
    expect(() =>
      bind("googleSpeechStream", googleSpeechStream, {
        project: "test",
        accessToken: "fixture",
        ...override,
      }),
    ).toThrow();
  }
});
test("Google gRPC checks each frame and destroys a revoked stream", async () => {
  const { mock } = await import("bun:test");
  const { EventEmitter } = await import("node:events");
  let connections = 0,
    writes = 0,
    closed = false;
  const stream = Object.assign(new EventEmitter(), {
    write() {
      writes++;
    },
    destroy() {
      closed = true;
    },
  });
  const client = Object.assign(new EventEmitter(), {
    request(h: Record<string, string>) {
      expect(h[":path"]).toBe(
        "/google.cloud.speech.v2.Speech/StreamingRecognize",
      );
      return stream;
    },
    destroy() {
      closed = true;
    },
  });
  const connect = (url: string) => {
    expect(url).toBe("https://speech.googleapis.com");
    connections++;
    return client;
  };
  mock.module("node:http2", () => ({ connect }));
  try {
    const http = await import("node:http2");
    expect(http.connect).toBe(connect as never);
    const { googleSpeechStream } = await import("../google-speech/src");
    const { adapter, revoke } = bind("googleSpeechStream", googleSpeechStream, {
      project: "fixture",
      accessToken: "test",
    });
    const session = await adapter.open(options);
    await session.send(new Uint8Array([1, 2]));
    revoke();
    await expect(session.send(new Uint8Array([3, 4]))).rejects.toThrow();
    await session.close();
    expect(connections).toBe(1);
    expect(writes).toBe(2);
    expect(closed).toBe(true);
  } finally {
    mock.restore();
  }
});
