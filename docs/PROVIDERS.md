# AI providers and failover

![Failover](assets/failover.svg)

You do not need a paid plan. The router (`orchestrator/providers.py`) treats free tiers and local Ollama as first-class.

| Provider | Free? | Env var | Get a key |
|---|---|---|---|
| Google Gemini | free tier | `GEMINI_API_KEY` | aistudio.google.com/apikey |
| Groq | free tier | `GROQ_API_KEY` | console.groq.com/keys |
| OpenRouter | free models | `OPENROUTER_API_KEY` | openrouter.ai/keys |
| Mistral | free tier | `MISTRAL_API_KEY` | console.mistral.ai |
| Cerebras | free tier | `CEREBRAS_API_KEY` | cloud.cerebras.ai |
| GitHub Models | free | `GITHUB_MODELS_TOKEN` | github.com/settings/personal-access-tokens |
| Ollama | local, unlimited | none | ollama.com/download, then `ollama pull llama3.1` |
| Claude | paid | `ANTHROPIC_API_KEY` | console.anthropic.com |

Free limits and model names change. Override a model with `AGENCY_MODEL_<PROVIDER>` (e.g. `AGENCY_MODEL_GROQ`) and read each provider's current terms. Some free tiers may use prompts to improve their products; the pipeline only sends public idea data and generated code, never your secrets.

## How failover works
1. For each call the router lists connected providers in your order (`AGENCY_PROVIDER_ORDER`, default Claude, Gemini, OpenRouter, Groq, Mistral, Cerebras, GitHub Models, Ollama).
2. A failure is classified: **quota** (429, 402, "quota", "credit balance"...), **auth** (401/403), or **transient** (timeouts, 5xx, truncated output).
3. Quota with a long window marks the provider `exhausted` for the rest of the run; a short window sets a `cooldown`; auth failure marks it `dead`; transient failures retry once, then cool down.
4. The same task continues on the next provider with a hand-off note ("continue from the files already in the working directory"). Files already written stay in place.
5. The state is public-safe in `data/providers.json` (no keys) and shown on the dashboard.

`AGENCY_STRATEGY=free-first` uses free providers for light stages (scout, rank, decide, plan, design, marketing) and saves paid ones for build, fix, tests and review.

## Models without tools
Only the Claude CLI path has file tools. Other providers answer with `<file path="...">` blocks that `fileproto.py` applies safely (no `..`, no hidden folders, no key files, nothing secret-shaped, size limits). Public scouting data is fetched by the orchestrator (`sources.py`) and passed as untrusted text.

## Where keys live
Shell environment, GitHub Secrets, or the desktop app's OS keychain. Never in the repo, logs or dashboard.
