import { installSyntheticSpendForTests } from "@absolutejs/billing/spend";
await installSyntheticSpendForTests({
  kind: "synthetic",
  maxMicros: 0,
  allow: () => true,
});

const entry=Bun.resolveSync("@absolutejs/voice/spend",process.cwd())
await (await import(entry)).installVoiceProviderFixtures()
