// Pluck MCP + x402 agent starter — live demo (zero dependencies, Node 18+).
// Calls Pluck's live preview endpoints (/api/v1/*) and the MCP server
// (https://plucklive.com/api/mcp) with a free trial key.
//
// Usage:
//   1. Mint a free 30-day key (100 calls/day, no wallet, no card):
//        curl -s -X POST "https://plucklive.com/api/keys/free" \
//          -H "Content-Type: application/json" \
//          -d '{"email":"you@brand.com"}'
//   2. Run the demo:
//        PLUCK_API_KEY=plk1... node examples/live-demo.mjs
//      (or put the key in a local .env file — never commit it)
//
// What it does, step by step:
//   1. Scores 3 TikTok opening hooks with Google Jev (/api/v1/score-hook)
//   2. Extracts clean Markdown from a product page (/api/v1/url-markdown)
//   3. Extracts grounded Shopify/store facts (/api/v1/shopify-extract)
//   4. Runs a technical SEO + AI/GEO audit (/api/v1/seo-meta-audit)
//   5. Calls the same URL extractor through the MCP server (tools/call)
// The combined JSON is printed and saved to examples/sample-output.json.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const API_BASE = "https://plucklive.com";
const MCP_URL = `${API_BASE}/api/mcp`;
const KEY = process.env.PLUCK_API_KEY;

if (!KEY) {
  console.error(
    "Missing PLUCK_API_KEY. Mint a free key first:\n" +
      '  curl -s -X POST "https://plucklive.com/api/keys/free" \\\n' +
      '    -H "Content-Type: application/json" \\\n' +
      '    -d \'{"email":"you@brand.com"}\'\n' +
      "Then run: PLUCK_API_KEY=plk1... node examples/live-demo.mjs",
  );
  process.exit(1);
}

const headers = { "x-pluck-key": KEY };

async function getJson(path) {
  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) {
    throw new Error(`GET ${path} -> HTTP ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function mcpCall(method, params = {}, id = 1) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  if (!res.ok) {
    throw new Error(`MCP ${method} -> HTTP ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

const HOOKS = [
  "Stop buying bitter matcha",
  "Your skin barrier called, it wants this serum",
  "3 reasons your TikTok Shop listing is not converting",
];

const PAGE_URL = "https://plucklive.com/for/skincare";

async function main() {
  const startedAt = new Date().toISOString();
  const output = { generatedAt: startedAt, apiBase: API_BASE, steps: {} };

  // 1. Score 3 TikTok hooks (0-3 retention score via Google Jev).
  output.steps.scoreHook = [];
  for (const hook of HOOKS) {
    const r = await getJson(`/api/v1/score-hook?hook=${encodeURIComponent(hook)}`);
    output.steps.scoreHook.push({ hook, ...r });
  }

  // 2. URL -> clean Markdown (title, headings, price, links, JSON-LD).
  output.steps.urlMarkdown = await getJson(
    `/api/v1/url-markdown?url=${encodeURIComponent(PAGE_URL)}`,
  );

  // 3. Shopify/store extractor (price, currency, variants, stock, facts).
  output.steps.shopifyExtract = await getJson(
    `/api/v1/shopify-extract?url=${encodeURIComponent(PAGE_URL)}`,
  );

  // 4. Technical SEO + AI/GEO readiness audit (0-100 score).
  output.steps.seoMetaAudit = await getJson(
    `/api/v1/seo-meta-audit?url=${encodeURIComponent("https://plucklive.com")}`,
  );

  // 5. Same extractor through the MCP server (JSON-RPC 2.0 over HTTP).
  await mcpCall("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "pluck-mcp-starter", version: "1.0.0" },
  });
  const mcpResult = await mcpCall(
    "tools/call",
    { name: "extract_url_markdown", arguments: { url: PAGE_URL } },
    2,
  );
  output.steps.mcpExtractUrlMarkdown = JSON.parse(
    mcpResult.result.content[0].text,
  );

  // Print + save.
  const here = dirname(fileURLToPath(import.meta.url));
  const outPath = join(here, "sample-output.json");
  writeFileSync(outPath, JSON.stringify(output, null, 2) + "\n");
  console.log(JSON.stringify(output, null, 2));
  console.error(`\nSaved to ${outPath}`);
}

main().catch((err) => {
  console.error("live-demo failed:", err.message);
  process.exit(1);
});
