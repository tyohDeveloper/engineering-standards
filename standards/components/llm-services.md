# Hosted LLM Service Components

Status: Normative from release 1.2.0.0. Language-independent component rule set linked from the [coding core](../coding-core.md).

Covers calls from an application to hosted large-language-model services: generated answers, search-grounded answers, structured extraction, embeddings and agent runs. Neural models the application runs itself are [compute components](compute.md) (NN rules). Rules are numbered `LM-n`, add to the core rules and never weaken one. Departures are recorded under C-27.

## Interface and providers

**LM-1 One provider-neutral port.** LLM calls go through the `LanguageModel` port (PLATFORM-AMBIENT, profiles §3.6), mediated by CONTROLLER. The application defines the port's request and response in JSON Schema ([portability](../portability.md) PT-2): input messages, declared tools, the expected output schema, citations, usage and errors. Provider SDK types never appear outside the adapter. Check: C-2 import rules; review.

**LM-2 Providers are adapters.** Each provider is one adapter implementing the port. Changing provider is a recorded port substitution (profiles §3.6), not a code change outside the adapter. Provider order of preference:

| Provider | Status |
|---|---|
| Perplexity | Default adapter: the [Agent API](https://docs.perplexity.ai/docs/agent-api/quickstart) (`POST /v1/agent`, OpenAI Responses format), which also reaches third-party model families, plus the Search API for ranked results without generation. The Sonar Chat Completions API is not used; Perplexity ended its support on September 27, 2026 ([migration guide](https://docs.perplexity.ai/docs/agent-api/migrate-from-sonar/overview)). |
| Anthropic, OpenAI, others | Permitted direct adapters, recorded with reason |
| Amazon | Low likelihood; permitted on the same terms |
| xAI, Meta | Not planned; permitted on the same terms |

Check: adoption record `profile.ports[]` for `LanguageModel`.

**LM-3 Models are pinned.** Provider, model identifier and any version or effort setting are DATA, not literals in code. Floating aliases ("latest") are not used in released builds. Changing the model is a reviewed change that passes LM-9. Check: configuration schema; review.

## Inputs and outputs

**LM-4 Prompts are DATA.** Prompt templates are versioned files with an identifier, `schemaVersion` and declared variables (C-14). Code fills variables; it does not build prompts by string concatenation. Changing a prompt passes LM-9. Check: the C-14 data checks; review.

**LM-5 Output is untrusted input.** Responses are validated against the declared output schema before use (C-15); structured output is preferred to free text. Text is rendered as text and is never executed or interpolated into SQL, HTML, shell commands or file paths. The [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) is the reference for prompt injection and output handling. Check: boundary tests with hostile fixtures.

**LM-6 Domain values are not delegated.** An LLM may propose; PURE code decides (C-5). A value that domain logic depends on is validated by PURE rules, and its origin is recorded. Grounded answers keep their citations through to display, so C-49 holds. Check: review; a test that citations reach the VIEW.

**LM-7 Tools are allowlisted.** Tools offered to a model are an explicit list. Every tool call passes through CONTROLLER and is validated like any external input. Actions that change or delete data, send messages or spend money require user confirmation. In headless profiles (`os-tool`, `backend-service`), confirmation happens upstream: the invoking user's command or the calling service's authorized request is the confirmation, and the tool allowlist for those profiles excludes actions the caller has not authorized. Check: review; tests of rejected tool calls.

## Testing and evaluation

**LM-8 Tests use recorded responses.** Unit and integration tests run against a fake `LanguageModel` implementation that replays recorded responses; no network (C-23). Live-provider tests run in a separate, opt-in CI job that does not gate merge. Recordings are refreshed deliberately, with the model and prompt version noted. Check: CI configuration; fixtures directory.

**LM-9 Behavior is evaluated per version.** A versioned evaluation set with expected properties (schema validity, required facts, refusals, citation presence) runs for each model and prompt version. Each run records whether it ran live against the provider or against recorded responses. Results are recorded, and a regression beyond a declared threshold blocks release. The release gate may use the live opt-in job of LM-8; that job still does not gate merge, so the two rules are compatible. Check: an evaluation job; the release checklist.

## Data, secrets and cost

**LM-10 What may be sent is declared.** The architecture document lists the data classes each provider may receive. Secrets, credentials and personal data are excluded unless a basis is recorded; personal data sent to a provider appears in the PD-1 inventory. Redaction happens at the adapter boundary. The provider's data-retention terms are recorded. Check: review; adapter tests with redaction fixtures.

**LM-11 Keys stay out of clients.** API keys reach the adapter through the `Secrets` port (C-31). Browser-only profiles hold no secrets (profiles §3.6), so HTML5 applications call a `backend-service` or `hosted-web` server that holds the key. Native editions store only user-supplied keys, in the OS credential store. Check: secret scanning; review.

**LM-12 Cost and rate are bounded.** Each call has a timeout and a token or cost ceiling; each application declares a per-period budget. Rate-limit responses are retried with backoff, and retries are idempotent (profiles §3.8). Usage is logged as structured data. Check: adapter tests; review.

**LM-13 Failure is visible and graceful.** When the service is unavailable or over budget, the feature reports this and the rest of the application keeps working (profiles §3.5). Streaming and long runs go through `Jobs` with progress and cancellation. Check: tests with a failing fake.

**LM-14 Logging follows the data policy.** Prompts and responses are logged only as LM-10 allows, with a declared retention period (PD-4); logs that hold personal data follow PD-5. Check: review.

**LM-15 Untrusted content never grants authority.** Content the application did not author and the user did not type into the request (retrieved documents, web pages, files, email, tool results and earlier model output) goes into the input as labeled, delimited data, separate from the instructions, and the instructions say it is data. It never adds, enables or widens a tool. An action a model proposes after reading such content passes the same authorization and confirmation as the same action requested directly by the user (LM-7); the request's origin does not lower the bar. LM-5 covers the output side. Check: boundary tests in which a hostile fixture document instructs the model to call a tool, and the call is rejected or held for confirmation.
