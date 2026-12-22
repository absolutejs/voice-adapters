// Every adapter names itself and says what its provider's failures mean
// (`voiceFailure`), so @absolutejs/voice/health can fail speech at once for a
// refused key or used-up credit and name the provider. The HTTP adapters are
// driven through their `fetch` option; the streaming ones talk to a real
// local WebSocket server that refuses or closes the way each provider does.
import { afterAll, afterEach, describe, expect, test } from "bun:test";
import type { ServerWebSocket } from "bun";
import { assemblyai } from "../assemblyai/src/assemblyai";
import { azureTTS as azure } from "../azure/src/azure";
import { azureSTT as azureStt } from "../azure/src/azureStt";
import { cartesia } from "../cartesia/src/cartesia";
import { deepgram } from "../deepgram/src/deepgram";
import { deepgram as guardedDeepgram } from "../deepgram/src";
import { elevenlabs } from "../elevenlabs/src/elevenlabs";
import { gemini } from "../gemini/src/gemini";
import { gladia } from "../gladia/src/gladia";
import { googleSpeech } from "../google-speech/src/googleSpeech";
import { googleSpeechStream } from "../google-speech/src/googleSpeechStream";
import { lmnt } from "../lmnt/src/lmnt";
import { neets } from "../neets/src/neets";
import { openai } from "../openai/src/openai";
import { openaiWhisper } from "../openai-whisper/src/openaiWhisper";
import { playht } from "../playht/src/playht";
import { rime } from "../rime/src/rime";
import { smallest } from "../smallest/src/smallest";
import { soniox } from "../soniox/src/soniox";
import { speechmatics } from "../speechmatics/src/speechmatics";

const FORMAT = {
  channels: 1,
  container: "raw",
  encoding: "pcm_s16le",
  sampleRateHz: 16_000,
} as const;

const kindOf = (error: unknown) =>
  error instanceof Object ? Reflect.get(error, "voiceFailure") : undefined;

type ErrorSource = {
  on: (event: "error", handler: (payload: { error: Error }) => void) => unknown;
};

/* Google's REST session buffers audio until flush. */
type BufferedSession = ErrorSource & {
  flush: () => Promise<void>;
  send: (audio: Uint8Array) => Promise<void>;
};

const nextError = (session: ErrorSource) =>
  new Promise<Error>((resolve) => {
    session.on("error", ({ error }) => resolve(error));
  });

const answer =
  (status: number, body = "") =>
  async () =>
    new Response(body, { status, statusText: "" });

/* What the local server does with a connection, chosen by path. */
type Behavior =
  | { refuse: number }
  | { closeOnOpen: [number, string] }
  | { closeOnMessage: [number, string] }
  | { closeOnAudio: [number, string] }
  | { replyOnMessage: string }
  | { sendOnOpen: string };

const behaviors = new Map<string, Behavior>();
let nextPath = 0;

const server = Bun.serve<{ behavior: Behavior }>({
  fetch(request, bunServer) {
    // Adapters append their own path, so the case is the first segment.
    const [, caseName] = new URL(request.url).pathname.split("/");
    const behavior = behaviors.get(`/${caseName ?? ""}`);
    if (!behavior) return new Response("no such path", { status: 404 });
    if ("refuse" in behavior)
      return new Response('{"err_code":"INVALID_AUTH"}', {
        status: behavior.refuse,
      });
    if (bunServer.upgrade(request, { data: { behavior } })) return undefined;

    return new Response("upgrade failed", { status: 500 });
  },
  port: 0,
  websocket: {
    message(socket: ServerWebSocket<{ behavior: Behavior }>, message) {
      const { behavior } = socket.data;
      if ("closeOnAudio" in behavior && typeof message !== "string")
        socket.close(...behavior.closeOnAudio);
      if ("closeOnMessage" in behavior)
        socket.close(...behavior.closeOnMessage);
      if ("replyOnMessage" in behavior) socket.send(behavior.replyOnMessage);
    },
    open(socket: ServerWebSocket<{ behavior: Behavior }>) {
      const { behavior } = socket.data;
      if ("closeOnOpen" in behavior) socket.close(...behavior.closeOnOpen);
      if ("sendOnOpen" in behavior) socket.send(behavior.sendOnOpen);
    },
  },
});

const serve = (behavior: Behavior) => {
  nextPath += 1;
  const path = `/case-${String(nextPath)}`;
  behaviors.set(path, behavior);

  return `ws://localhost:${String(server.port)}${path}`;
};

/* For adapters with no base URL option: their real WebSocket, pointed here. */
const RealWebSocket = globalThis.WebSocket;
// Bun 1.4.2 omits the HTTP status. Verify this independently of each adapter.
const refusedUpgradeKind = () =>
  new Promise<"credentials" | "error">((resolve, reject) => {
    const socket = new RealWebSocket(serve({ refuse: 401 }));
    socket.onopen = () => {
      socket.close();
      reject(Error("Expected refusal"));
    };
    socket.onerror = (event) => {
      const message = (event as ErrorEvent).message;
      if (message.endsWith("Expected 101 status code")) resolve("error");
      else if (message.endsWith("Expected 101 status code: 401"))
        resolve("credentials");
      else reject(Error("Unexpected WebSocket refusal"));
    };
  });
const pointWebSocketAt = (target: string) => {
  globalThis.WebSocket = class extends RealWebSocket {
    constructor(_url: string | URL, options?: unknown) {
      super(target, options as never);
    }
  } as typeof WebSocket;
};

afterEach(() => {
  globalThis.WebSocket = RealWebSocket;
});

afterAll(() => server.stop(true));

describe("HTTP speech output", () => {
  const adapters = {
    azure: (fetch: typeof globalThis.fetch) =>
      azure({
        baseUrl: "https://azure.test",
        fetch,
        subscriptionKey: "k",
        voice: "en-US-JennyNeural",
      }),
    cartesia: (fetch: typeof globalThis.fetch) =>
      cartesia({
        apiKey: "k",
        fetch,
        model: "sonic-2",
        outputFormat: {
          container: "raw",
          encoding: "pcm_s16le",
          sampleRate: 24_000,
        },
        voice: "v",
      }),
    elevenlabs: (fetch: typeof globalThis.fetch) =>
      elevenlabs({ apiKey: "k", fetch, voiceId: "v" } as never),
    lmnt: (fetch: typeof globalThis.fetch) =>
      lmnt({ apiKey: "k", fetch, voice: "lily" }),
    neets: (fetch: typeof globalThis.fetch) =>
      neets({ apiKey: "k", fetch, voiceId: "v" }),
    playht: (fetch: typeof globalThis.fetch) =>
      playht({ apiKey: "k", fetch, userId: "u", voice: "v" }),
    rime: (fetch: typeof globalThis.fetch) =>
      rime({ apiKey: "k", fetch, speaker: "cove" }),
    smallest: (fetch: typeof globalThis.fetch) =>
      smallest({ apiKey: "k", fetch, voiceId: "v" }),
  };
  const cases: Array<[string, typeof globalThis.fetch, string]> = [
    ["a refused key", answer(401) as never, "credentials"],
    ["used-up credit", answer(402) as never, "allowance"],
    [
      "a used-up quota sent as 429",
      answer(429, '{"error":{"code":"insufficient_quota"}}') as never,
      "allowance",
    ],
    ["a provider that is down", answer(503) as never, "down"],
    [
      "an unreachable provider",
      (async () => {
        throw new TypeError("fetch failed");
      }) as never,
      "down",
    ],
  ];

  for (const [name, make] of Object.entries(adapters)) {
    test(`${name} names itself`, () => {
      expect(make(globalThis.fetch).name).toBe(name);
    });

    for (const [label, fetch, kind] of cases) {
      test(`${name}: ${label} is ${kind}`, async () => {
        const session = await make(fetch).open({ sessionId: "s" } as never);
        const failed = nextError(session);
        await session.send("Hello there.");
        expect(kindOf(await failed)).toBe(kind);
      });
    }
  }

  test("elevenlabs: a quota_exceeded body sent as 401 is allowance", async () => {
    const session = await elevenlabs({
      apiKey: "k",
      fetch: answer(
        401,
        '{"detail":{"status":"quota_exceeded","message":"This request exceeds your quota."}}',
      ) as never,
      voiceId: "v",
    } as never).open({ sessionId: "s" } as never);
    const failed = nextError(session);
    await session.send("Hello there.");
    expect(kindOf(await failed)).toBe("allowance");
  });
});

describe("streaming speech", () => {
  test("deepgram: a refused upgrade uses available HTTP evidence", async () => {
    pointWebSocketAt(serve({ refuse: 401 }));
    const failure = await Promise.resolve(
      deepgram({ apiKey: "k" } as never).open({
        format: FORMAT,
        sessionId: "s",
      } as never),
    ).catch((error: unknown) => error);
    expect(kindOf(failure)).toBe(await refusedUpgradeKind());
  });

  test("deepgram: its own account codes are read", async () => {
    pointWebSocketAt(
      serve({
        sendOnOpen: JSON.stringify({
          code: "ASR_PAYMENT_REQUIRED",
          message: "Project does not have enough credits",
          type: "Error",
        }),
      }),
    );
    const adapter = deepgram({ apiKey: "k", keepAliveMs: 0 } as never);
    const opening = adapter.open({ format: FORMAT, sessionId: "s" } as never);
    const session = await opening;
    // Let the first frame arrive before the host attaches its listener.
    await Bun.sleep(25);
    const failed = nextError(session);
    expect(kindOf(await failed)).toBe("allowance");
    await session.close();
  });

  test("deepgram's guarded export keeps its name", () => {
    expect(guardedDeepgram({ apiKey: "k" } as never).name).toBe("deepgram");
  });

  test("assemblyai: closing 4002 (insufficient funds) is reported as allowance", async () => {
    pointWebSocketAt(serve({ closeOnOpen: [4002, "Insufficient Funds"] }));
    const session = await assemblyai({ apiKey: "k" }).open({
      format: FORMAT,
      sessionId: "s",
    } as never);
    expect(kindOf(await nextError(session))).toBe("allowance");
  });

  test("assemblyai: closing 4001 (not authorized) is reported as credentials", async () => {
    pointWebSocketAt(serve({ closeOnOpen: [4001, "Not Authorized"] }));
    const session = await assemblyai({ apiKey: "k" }).open({
      format: FORMAT,
      sessionId: "s",
    } as never);
    expect(kindOf(await nextError(session))).toBe("credentials");
  });

  test("soniox: its HTTP-style error codes are read as statuses", async () => {
    const target = new URL(
      serve({
        replyOnMessage: JSON.stringify({
          error_code: 402,
          error_message: "Organization balance exhausted.",
        }),
      }),
    );
    const session = await soniox({
      apiKey: "k",
      baseUrl: `${target.origin}${target.pathname}`,
    } as never).open({ format: FORMAT, sessionId: "s" } as never);
    expect(kindOf(await nextError(session))).toBe("allowance");
    await session.close();
  });

  for (const [type, kind] of [
    ["not_authorised", "credentials"],
    ["insufficient_funds", "allowance"],
    ["quota_exceeded", "busy"],
  ] as const) {
    test(`speechmatics: an ${type} error is ${kind}`, async () => {
      const target = new URL(
        serve({
          replyOnMessage: JSON.stringify({
            message: "Error",
            reason: "refused",
            type,
          }),
        }),
      );
      const failure = await Promise.resolve(
        speechmatics({
          apiKey: "k",
          baseUrl: `${target.origin}${target.pathname}`,
        } as never).open({ format: FORMAT, sessionId: "s" } as never),
      ).catch((error: unknown) => error);
      expect(kindOf(failure)).toBe(kind);
    });
  }

  test("elevenlabs websocket: a quota_exceeded close fails the reply as allowance", async () => {
    pointWebSocketAt(
      serve({ closeOnMessage: [1008, "quota_exceeded: no characters left"] }),
    );
    const session = await elevenlabs({
      apiKey: "k",
      transport: "websocket",
      voiceId: "v",
    } as never).open({ sessionId: "s" } as never);
    const failure = await Promise.resolve(session.send("Hello there.")).catch(
      (error: unknown) => error,
    );
    expect(kindOf(failure)).toBe("allowance");
  });

  // The realtime adapters open at once and report readiness through send.
  test("openai realtime: a refused upgrade uses available HTTP evidence", async () => {
    pointWebSocketAt(serve({ refuse: 401 }));
    const session = await openai({ apiKey: "k" } as never).open({
      format: FORMAT,
      sessionId: "s",
    } as never);
    const failure = await session
      .send(new Uint8Array(320))
      .catch((error: unknown) => error);
    expect(kindOf(failure)).toBe(await refusedUpgradeKind());
  });

  test("gemini: a close that says the key is invalid fails as credentials", async () => {
    const session = await gemini({
      apiKey: "k",
      baseUrl: serve({
        closeOnMessage: [
          1008,
          "API key not valid. Please pass a valid API key.",
        ],
      }),
    } as never).open({ format: FORMAT, sessionId: "s" } as never);
    const failure = await session
      .send(new Uint8Array(320))
      .catch((error: unknown) => error);
    expect(kindOf(failure)).toBe("credentials");
  });

  test("gladia: a refused session request fails to open as credentials", async () => {
    const failure = await Promise.resolve(
      gladia({
        apiKey: "k",
        fetch: answer(401) as never,
      } as never).open({ format: FORMAT, sessionId: "s" } as never),
    ).catch((error: unknown) => error);
    expect(kindOf(failure)).toBe("credentials");
  });

  test("azure stt: a refused upgrade uses available HTTP evidence", async () => {
    const target = new URL(serve({ refuse: 401 }));
    const failure = await Promise.resolve(
      azureStt({
        baseUrl: `${target.origin}${target.pathname}`,
        subscriptionKey: "k",
      } as never).open({ format: FORMAT, sessionId: "s" } as never),
    ).catch((error: unknown) => error);
    expect(kindOf(failure)).toBe(await refusedUpgradeKind());
  });

  test("azure stt: a close that says the quota is used up is reported as allowance", async () => {
    const target = new URL(serve({ closeOnAudio: [1007, "Quota exceeded"] }));
    const session = await azureStt({
      baseUrl: `${target.origin}${target.pathname}`,
      subscriptionKey: "k",
    } as never).open({ format: FORMAT, sessionId: "s" } as never);
    const failed = nextError(session);
    await session.send(new Uint8Array(320));
    expect(kindOf(await failed)).toBe("allowance");
  });
});

describe("google speech", () => {
  test("REST: a refused key is credentials", async () => {
    const session = (await googleSpeech({
      apiKey: "k",
      fetch: answer(403) as never,
    }).open({
      format: FORMAT,
      sessionId: "s",
    } as never)) as unknown as BufferedSession;
    const failed = nextError(session);
    await session.send(new Uint8Array(320));
    await session.flush();
    expect(kindOf(await failed)).toBe("credentials");
  });

  const streamEndingWith = async (trailers: Record<string, string>) => {
    let end: ((trailers: Record<string, string>) => void) | undefined;
    const session = await googleSpeechStream({
      accessToken: "t",
      project: "p",
      transport: async () => ({
        close: async () => undefined,
        onData: () => () => undefined,
        onEnd: (handler) => {
          end = handler;
          return () => undefined;
        },
        onError: () => () => undefined,
        send: () => undefined,
      }),
    }).open({ format: FORMAT, sessionId: "s" } as never);
    const failed = nextError(session);
    end?.(trailers);

    return kindOf(await failed);
  };

  test("gRPC UNAUTHENTICATED is credentials", async () => {
    expect(await streamEndingWith({ "grpc-status": "16" })).toBe("credentials");
  });

  test("gRPC PERMISSION_DENIED that names billing is allowance", async () => {
    expect(
      await streamEndingWith({
        "grpc-message": "This API method requires billing to be enabled.",
        "grpc-status": "7",
      }),
    ).toBe("allowance");
  });

  test("gRPC RESOURCE_EXHAUSTED is busy", async () => {
    expect(await streamEndingWith({ "grpc-status": "8" })).toBe("busy");
  });

  test("a refusal with only an HTTP status is read from it", async () => {
    expect(await streamEndingWith({ "http-status": "401" })).toBe(
      "credentials",
    );
  });
});

test("openai whisper keeps the gateway's error private but carries its kind", async () => {
  const session = openaiWhisper({
    async authorize(turn) {
      return turn;
    },
    gateway: {
      mode: "turn",
      async transcribe() {
        throw Object.assign(new Error("Payment required"), { status: 402 });
      },
    },
  }).open({ format: FORMAT, sessionId: "s" });
  const failed = nextError(session);
  await session.send(new Uint8Array(4));
  await session.flush().catch(() => undefined);
  const error = await failed;
  expect(error.message).toBe("Turn requires review");
  expect(kindOf(error)).toBe("allowance");
});
