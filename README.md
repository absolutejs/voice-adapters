# AbsoluteJS Voice Adapters

Provider adapters for `@absolutejs/voice`.

These releases support Voice >=0.17.0 and <0.18.0. When adopting Voice 0.2, classify every tool and configure durable write approvals before enabling call actions. See the [Voice migration guide](https://github.com/absolutejs/voice#migrating-to-voice-02). Adapter compatibility does not authorize tool calls or paid sessions.

## Speech to text

- `@absolutejs/voice-azure`

- `@absolutejs/voice-assemblyai`
- `@absolutejs/voice-deepgram`
- `@absolutejs/voice-gladia`
- `@absolutejs/voice-google-speech`
- `@absolutejs/voice-openai-whisper`
- `@absolutejs/voice-soniox`
- `@absolutejs/voice-speechmatics`

## Text to speech

- `@absolutejs/voice-azure`
- `@absolutejs/voice-cartesia`
- `@absolutejs/voice-elevenlabs`
- `@absolutejs/voice-lmnt`
- `@absolutejs/voice-neets`
- `@absolutejs/voice-playht`
- `@absolutejs/voice-rime`
- `@absolutejs/voice-smallest`

## Realtime speech-to-speech

- `@absolutejs/voice-gemini`
- `@absolutejs/voice-openai`

Each adapter remains an independently versioned npm package. This repository is the source monorepo.

## Installation

Install the core voice contracts and only the providers used by a deployment:

```sh
bun add @absolutejs/voice @absolutejs/voice-deepgram @absolutejs/voice-elevenlabs
```

Each adapter page documents credentials, supported streaming modes, audio formats, provider-specific options, limitations, and a minimal construction example.

## Doctor

Run `absolute doctor --voice --production` for a project review or select a direct package with a flag such as `--voice-deepgram`. Doctor 0.25 reads the generated package declarations without contacting vendors. The manifest generator shares credential and required setting names with setup recipes and adds runtime alternatives, model-specific options and raw audio constraints. Run `bun run verify:manifests` after changes. See [Voice diagnostics](https://github.com/absolutejs/doctor/blob/main/docs/voice-review.md).

## Session authorization in 0.1

Install the Voice 0.1 peer and Billing 0.27 alongside each adapter. Keep one [authorized spending run](https://github.com/absolutejs/billing/blob/main/docs/spend.md) open from the initial provider selection through final close.

```ts
import { withSpendRun } from "@absolutejs/billing/spend";

await withSpendRun(policy, async () => {
  const session = await adapter.open(options);
  try {
    await handleSession(session);
  } finally {
    await session.close();
  }
});
```

The host must verify and enforce one maximum over the entire session, including reconnects, streamed data and buffered flushes. Reject routes without this capability. Never use the test preload on a live provider.

## WebSocket errors

Use BVM with the repository’s `.bun-version` to run the offline tests on `1.4.5+absolute.2`. CI and publishing use the same build. The Deepgram, OpenAI Realtime and Azure STT tests require a refused WebSocket upgrade with HTTP 401 to produce a credentials failure. Older runtimes such as Bun 1.4.2 omit the status, so applications on those runtimes can still receive a generic error. Deepgram preserves the first error received before a listener attaches.

## Voice 0.3 compatibility

These adapters accept Voice 0.5, 0.4 and 0.3 alongside earlier compatible releases. Hosts using recording must migrate to managedVoiceRecordings and supply a verified session permit before enabling capture. Follow the [Voice migration instructions](https://github.com/absolutejs/voice#recording-migration-for-voice-03). Provider compatibility does not attest service availability. LMNT remains retired.

## Voice 0.4 campaigns

Use managedVoiceCampaigns for live dialing. Stop legacy workers and complete the reviewed migration before enabling calls. Speech adapters do not establish carrier authorization.

## Voice 0.5 campaigns

Use the reviewed campaign authority and signed callbacks for live calls. See the [Voice operations guide](https://github.com/absolutejs/voice#voice-05-campaign-operations). The adapter peer range does not verify carrier account terms.

## Voice 0.7

Use managedVoiceInbound for carrier routes. Stop legacy writers and review event fences before activation. See the Voice 0.7 carrier operations instructions. Provider adapters do not authorize carrier sessions.

Voice 0.7 requires reviewed offline activation, whole-call spending protection and an independent supervisor. All seventeen adapter packages are checked against 0.7.0.

## Voice 0.8

Use managedBrowserVoice for live browser sessions. The host must enforce the full session cap and verify final charges. See the Voice 0.8 browser cutover instructions.
## Voice 0.9 provider cutover

Stop legacy adapter workers. Inventory grants and outstanding requests offline, preserve old Billing reservations and independently verify stopped providers and final charges. Quarantine every historical ID with managedVoiceProviders.quarantine and reviewed evidence. Deny unknown legacy namespaces in host authorization. Never replay missing submissions. Install voiceProviderDDL and Billing provider tables before issuing new grants. Use postgresVoiceProviderLedger or an equivalent serialized transaction store. Keep grant data private. The ledger retains operation digests and non-secret evidence references. Store full supporting evidence separately under access control.

Use the same installed @absolutejs/voice/spend module for authority and adapters. Create managedVoiceProviders({ledger, authorize, live, statement, review}). Bind the factory synchronously with authority.bind(grant, () => neets(config)), then await adapter.open({sessionId, signal}). The grant includes verified tenant, actor, account, session, revision, unique grantId, provider factory name, voiceProviderConfigDigest(provider, config), maxOperations and an absolute deadline within one hour. Preserve exact input order when reconstructing the grant. The host must check the immutable grant and credential account inside authorize on each operation under the transaction lock, enforce a real all-in provider limit and independently supervise termination. live must synchronously reject local revocation. Keep grant IDs stable across crashes. Budget for both public calls and wire operations. The transaction log records a claim before dispatch. It cannot prove acceptance.

Use standalone cost with budget, period and maximumMicros or outer cost with the exact existing Billing request. For browser and carrier sessions require the same owner, session, deadline and outer reservation through host authorization. Enforce the aggregate limit across every leg. Require independent final all-charges evidence tied to inspect's binding and operation chain and verify provider shutdown before reconcile. Reconciliation of a crashed active worker also requires operator review. The outer owner must verify all legs before settling the shared reservation. Missing evidence keeps spend held. Only a reviewed zero-charge no-effect outcome permits a fresh grant for fallback. There is no automatic retry.

Pass an AbortSignal and close explicitly. Close discards unsent input. Call Google Speech flush explicitly before close when authorized. HTTP responses are capped at 16 MiB. Streaming WebSockets require patched Bun 1.4.5+absolute.2. Use built-in transports only. Custom endpoints, fetch and socket factories and automatic credential refresh are unavailable live. LMNT, Gladia's dynamic socket and the callback-only Whisper gateway remain fixture-only. Use installVoiceProviderFixtures and Billing's synthetic test setup only in Bun tests. This change does not enable live providers for any application.

## Voice 0.10 routing

Use managedVoiceRouting with a fresh bound adapter factory for each approved render or transcription. Keep offline fixtures isolated. See the Voice 0.10 routing cutover before enabling traffic.

## Voice 0.11 context

Review the Voice 0.11 caller memory cutover before reconnecting existing sessions. Use verified context for retrieval and cross-session history.

## Voice 0.12 diagnostics

Use managedVoiceDiagnostics for operational exports. Stop old sink workers and review legacy copies before activation. See the [Voice migration guide](https://github.com/absolutejs/voice#voice-012-diagnostics).

## Voice 0.13 workflows

Use managedVoiceWorkflows for post-call work. Review legacy tasks, webhook and integration history offline before activation. See the [Voice migration guide](https://github.com/absolutejs/voice#voice-013-post-call-workflows).

## Voice 0.14 managed handoffs

Review legacy queues offline before enabling managedVoiceHandoffs. See the [Voice migration guide](https://github.com/absolutejs/voice#voice-014-managed-handoffs).

## Voice 0.15 managed interruption

Drain browser sockets, preserve pending receipts and upgrade controls with the server. See the [Voice migration guide](https://github.com/absolutejs/voice#voice-015-managed-interruption).

## Voice 0.16 managed capture

Require a current grant before microphone or manual frames. See the [Voice migration guide](https://github.com/absolutejs/voice#voice-016-managed-capture).

### Offline Doctor checks

Each adapter ships its own `./diagnostics` export. From a consuming project,
run `absolute-doctor --voice-azure --production` or substitute the adapter
package name. Doctor 0.146.0 or later also applies shared credentials, peer
and wiring checks. The provider checks literal transport options, skips
dynamic values and never contacts the service. Run live tests separately.

Edit the adapter's `diagnostics.ts` and the examples in `diagnostics/check.ts`.
The manifest generator maintains the exports and build steps. The scanner
is bundled only in the diagnostics subpath. Run `bun run verify:manifests`
and the adapter's `bun run check:package` before release.
