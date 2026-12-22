export type OpenAIWhisperSTTOptions<
  G extends { turnId?: string; sha256: string } = {
    turnId?: string;
    sha256: string;
  },
> = {
  gateway: {
    mode: "turn" | "upload";
    transcribe(
      grant: G,
      input: { turnId: string; data: Uint8Array },
    ): Promise<{ text: string }>;
  };
  authorize: (turn: {
    turnId: string;
    sha256: string;
    sessionId: string;
    ordinal: number;
    samples: number;
  }) => Promise<G>;
  flushOnClose?: boolean;
  maxBufferedBytes?: number;
};
