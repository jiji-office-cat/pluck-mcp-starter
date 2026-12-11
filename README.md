# Pluck MCP + x402 Ecommerce Agent Starter

> Built as an open-source example for a Pluck Taskmarket bounty.

A clean, working, MIT-licensed starter kit for
[Pluck](https://plucklive.com) — the ecommerce / TikTok Shop agent APIs
([docs](https://plucklive.com/agents)). One runnable Node.js script, zero
dependencies, real live output. No wallet, no card, no subscription needed
to try it: Pluck's free trial key covers 100 calls/day for 30 days.

## What Pluck is

- **MCP server** (23 tools) at `https://plucklive.com/api/mcp` — official
  registry name `com.plucklive/pluck`.
- **Pay-per-call APIs** on Base USDC via x402 v2 and on Tempo via MPP
  (`/api/x402/*`), plus free preview endpoints (`/api/v1/*`).
- Tools include: URL-to-Markdown, Shopify extract, SEO/GEO audit, TikTok
  3-second hook scorer, store tech-stack detection, buyer-intent
  classification, TikTok Shop compliance scan, and more.

## Quickstart

```bash
# 1. Mint a free 30-day key (100 calls/day, no wallet, no card)
curl -s -X POST "https://plucklive.com/api/keys/free" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@brand.com"}'
# -> { "apiKey": "plk1..." }

# 2. Run the live demo (Node 18+, no npm install needed)
PLUCK_API_KEY=plk1... node examples/live-demo.mjs
```

The demo calls, live against https://plucklive.com:

| Step | Call | What it returns |
| --- | --- | --- |
| 1 | `GET /api/v1/score-hook?hook=...` (x3) | 0–3 TikTok retention score + verdict via Google Jev |
| 2 | `GET /api/v1/url-markdown?url=...` | Clean Markdown, title, headings, price, links, JSON-LD |
| 3 | `GET /api/v1/shopify-extract?url=...` | Grounded store facts: price, currency, variants, stock |
| 4 | `GET /api/v1/seo-meta-audit?url=...` | Technical SEO + AI/GEO readiness score (0–100) |
| 5 | MCP `tools/call` → `extract_url_markdown` | Same extractor through the MCP server (JSON-RPC 2.0) |

Output is printed as JSON and saved to
[`examples/sample-output.json`](examples/sample-output.json) — captured live
on 2026-12-11, so you can see the exact shape before running anything.

## Use it from Claude Code / Cursor

One-line install in Claude Code:

```bash
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

Or paste into Claude Desktop / Cursor / Codex (see [`.mcp.json`](.mcp.json)):

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp"
    }
  }
}
```

With a free key, add the header:

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp",
      "headers": { "x-pluck-key": "plk1..." }
    }
  }
}
```

## Pay-per-call (optional)

When you outgrow the free key, the same endpoints accept payment instead of
a key:

- **Base USDC (x402 v2)** — e.g. with `@agentcash/cli` or `@x402/fetch`:
  `npx @agentcash/cli fetch "https://plucklive.com/api/x402/domain-intel?domain=plucklive.com"`
- **Tempo OUSD / USDC.e (MPP)** — `npx mppx "https://plucklive.com/api/x402/url-markdown?url=..."`
- **$5 one-time Pro key** — unlimited `x-pluck-key` via
  [Pluck pricing](https://plucklive.com/pricing)

Per-call prices (from https://plucklive.com/agents): url-markdown $0.002,
score-hook $0.01, seo-meta-audit $0.005, shopify-extract $0.005.

## Repo layout

```text
.
├── .mcp.json                 # MCP server config for Claude Code / Cursor / Codex
├── LICENSE                   # MIT
├── README.md
├── package.json              # "npm run demo" — no dependencies
└── examples/
    ├── live-demo.mjs         # the runnable demo (Node 18+, zero deps)
    └── sample-output.json    # real output captured live on 2026-12-11
```

## Notes

- Never commit your `PLUCK_API_KEY` — pass it as an environment variable
  (or a local `.env`, which is gitignored).
- The demo only reads public pages; it makes no purchases and sends no
  payments. The free key covers every call it makes.

## Links

- Pluck: https://plucklive.com
- Agent docs: https://plucklive.com/agents
- MCP server: https://plucklive.com/api/mcp
- OpenAPI: https://plucklive.com/openapi.json
