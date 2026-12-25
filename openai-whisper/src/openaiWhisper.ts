import type {
  STTAdapter,
  STTAdapterSession,
  STTSessionEventMap,
} from "@absolutejs/voice";
import type { OpenAIWhisperSTTOptions } from "./types";

type ListenerMap = {
  [K in keyof STTSessionEventMap]: Set<
    (payload: STTSessionEventMap[K]) => void | Promise<void>
  >;
};

const createListenerMap = (): ListenerMap => ({
  close: new Set(),
  endOfTurn: new Set(),
  error: new Set(),
  final: new Set(),
  partial: new Set(),
});

const emit = async <K extends keyof STTSessionEventMap>(
  listeners: ListenerMap,
  event: K,
  payload: STTSessionEventMap[K],
) => {
  for (const listener of listeners[event]) {
    await listener(payload);
  }
};

const toUint8Array = (chunk: ArrayBuffer | ArrayBufferView): Uint8Array => {
  if (chunk instanceof Uint8Array) return chunk;
  if (ArrayBuffer.isView(chunk)) {
    return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  }
  return new Uint8Array(chunk);
};

const concatBuffers = (buffers: readonly Uint8Array[]): Uint8Array => {
  let total = 0;
  for (const buffer of buffers) total += buffer.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const buffer of buffers) {
    out.set(buffer, offset);
    offset += buffer.byteLength;
  }
  return out;
};

import { markVoiceFailure } from "@absolutejs/voice";
import {
  delegateVoice,
  requireVoiceProviderFixture,
} from "@absolutejs/voice/spend";
export type OpenAIWhisperSession = STTAdapterSession & {
  flush: () => Promise<void>;
};
export function openaiWhisper<G extends { turnId?: string; sha256: string }>(
  config: OpenAIWhisperSTTOptions<G>,
) {
  const {
    gateway,
    authorize,
    maxBufferedBytes = 1920000,
    flushOnClose = false,
  } = config;
  if (
    gateway?.mode !== "turn" ||
    typeof gateway.transcribe !== "function" ||
    typeof authorize !== "function"
  )
    throw Error("A turn gateway and authorize callback are required");
  if (
    !Number.isSafeInteger(maxBufferedBytes) ||
    maxBufferedBytes < 2 ||
    maxBufferedBytes > 1920000 ||
    typeof flushOnClose !== "boolean"
  )
    throw Error("Invalid turn settings");
  requireVoiceProviderFixture();
  if (flushOnClose) throw Error("Use explicit flush");
  return delegateVoice({
    kind: "stt" as const,
    name: "openai-whisper",
    open: (
      options: Parameters<STTAdapter["open"]>[0],
    ): OpenAIWhisperSession => {
      const { sessionId, format } = options;
      if (
        typeof sessionId !== "string" ||
        !sessionId.trim() ||
        format.container !== "raw" ||
        format.encoding !== "pcm_s16le" ||
        format.channels !== 1 ||
        format.sampleRateHz !== 16000
      )
        throw Error("Provide a stable session ID and raw mono 16 kHz PCM16");
      const listeners = createListenerMap();
      const buffers: Uint8Array[] = [];
      let size = 0,
        ordinal = 0,
        failed = false,
        closed = false;
      let active: Promise<void> | undefined, closing: Promise<void> | undefined;
      function flush(): Promise<void> {
        if (failed) return Promise.reject(Error("Turn requires review"));
        if (active) return active;
        if (!size) return Promise.resolve();
        const data = concatBuffers(buffers);
        buffers.length = 0;
        size = 0;
        ordinal++;
        const turnId = new Bun.CryptoHasher("sha256")
          .update(JSON.stringify([sessionId, ordinal]))
          .digest("hex");
        const sha256 = new Bun.CryptoHasher("sha256")
          .update(data)
          .digest("hex");
        active = Promise.resolve()
          .then(async () => {
            if (closed || options.signal?.aborted || data.length % 2)
              throw Error();
            const grant = await authorize({
              sessionId,
              ordinal,
              sha256,
              turnId,
              samples: data.length / 2,
            });
            if (
              closed ||
              options.signal?.aborted ||
              grant.turnId !== turnId ||
              grant.sha256 !== sha256
            )
              throw Error();
            const { text } = await gateway.transcribe(grant, { turnId, data });
            if (typeof text !== "string" || !text.trim()) throw Error();
            await emit(listeners, "final", {
              receivedAt: Date.now(),
              transcript: {
                id: "openai-whisper:" + turnId,
                isFinal: true,
                text,
                vendor: "openai-whisper",
              },
              type: "final",
            });
            await emit(listeners, "endOfTurn", {
              reason: "vendor",
              receivedAt: Date.now(),
              type: "endOfTurn",
            });
          })
          .catch(async (cause: unknown) => {
            failed = true;
            // The gateway's error stays private; only what kind of failure
            // it was travels on, for speech health.
            const error = Object.assign(Error("Turn requires review"), {
              voiceFailure: Reflect.get(
                markVoiceFailure(cause),
                "voiceFailure",
              ),
            });
            await emit(listeners, "error", {
              error,
              recoverable: false,
              type: "error",
            }).catch(() => {});
            throw error;
          })
          .finally(() => {
            active = undefined;
          });
        return active;
      }
      return {
        on(event, handler) {
          listeners[event].add(handler as never);
          return () => {
            listeners[event].delete(handler as never);
          };
        },
        async send(audio) {
          if (active || failed || closed) throw Error("Turn unavailable");
          const bytes = toUint8Array(audio);
          if (bytes.length + size > maxBufferedBytes)
            throw Error("Turn buffer overflow");
          if (bytes.length) {
            buffers.push(new Uint8Array(bytes));
            size += bytes.length;
          }
        },
        flush,
        close(reason) {
          if (closing) return closing;
          closed = true;
          closing = Promise.resolve().then(async () => {
            try {
              if (active) await active;
              else if (failed) throw Error("Turn requires review");
            } finally {
              buffers.length = 0;
              size = 0;
              await emit(listeners, "close", {
                reason,
                recoverable: false,
                type: "close",
              });
            }
          });
          return closing;
        },
      };
    },
  });
}
