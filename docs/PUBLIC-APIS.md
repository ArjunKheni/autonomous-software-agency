# Public APIs

![Funnel](assets/public-apis.svg)

The agents use [public-apis/public-apis](https://github.com/public-apis/public-apis) (MIT) as an idea and integration source: a snapshot of **2,425 APIs** lives in `data/public-apis.json` ([categories](API-CATEGORIES.md)).

## Rules
- Scouts get a rotating sample of no-key APIs each day as inspiration.
- Builders get candidate APIs for the idea. **Static web apps may only use APIs that need no key and support HTTPS and CORS**, so a public site has nothing secret to leak.
- If a keyed API is unavoidable: `.env.example` placeholders, a server-side proxy, and `requires_key: true` in `agency.json`.
- The `api-check` stage validates the APIs a project declares in `agency.json` and sends violations back for one fix.
- The agents never collect, guess or reuse anyone's API keys.

## Commands
```bash
python3 -m orchestrator.apis refresh
python3 -m orchestrator.apis search "weather forecast"
python3 -m skills run api-search "weather" --arg safe=1
python3 -m skills list public-apis
```
