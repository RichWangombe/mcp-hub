# MCP Hub (MVP)

Central registry for MCP manifests with a simple UI and mock capability runner.

## Quickstart

1) Copy env and install
```powershell
Copy-Item env.example .env.local
npm install
```

2) Initialize Prisma (SQLite)
```powershell
npx prisma migrate dev --name init
```

3) Run the app
```powershell
npm run dev
# http://localhost:3000
```

4) Publish from UI
- Go to `http://localhost:3000/publish`
- Paste JSON manifest and click Publish

## API

- `POST /api/manifests` – Publish or update a manifest
```json
{
  "name": "research-mcp",
  "version": "1.0.0",
  "author": "you@example.com",
  "entrypoint": "https://demo-mcp.example/api/research",
  "tags": ["research", "summarize"],
  "schema": {
    "methods": {
      "summarize": {
        "args": { "text": "string" },
        "returns": { "summary": "string" }
      }
    }
  }
}
```

- `GET /api/manifests` – List/search (use `?q=term`)
- `GET /api/manifests/[name]` – Fetch one manifest
- `POST /api/call-mcp` – Mock capability runner
  - For local demo, you can call with `{ method: "summarize", args: { text } }` (no entrypoint required)

## Demo agent script

Run the TypeScript demo that fetches a manifest and calls the mock capability:

```powershell
npm run agent

# or without installing scripts
npx tsx examples/agent-demo.ts
```

## Supabase (optional)

1) Set `DATABASE_URL` to your Supabase Postgres URL in `.env.local`.
2) Apply schema in production:
```powershell
npx prisma migrate deploy
```

## Deploy (Vercel)

1) Push to GitHub and import the repo in Vercel.
2) Set env vars (copy from `env.example`).
3) Deploy. The UI is available at your Vercel URL.

## Troubleshooting

- **Windows curl alias**: PowerShell `curl` is an alias for `Invoke-WebRequest`. Use `Invoke-RestMethod`, or call `curl.exe` explicitly.
- **Prisma client not initialized**: run `npx prisma generate` and restart `npm run dev`.
- **Turbopack root warning**: We set `turbopack.root` in `next.config.ts`. Alternatively, remove global `C:\Users\Owner\pnpm-lock.yaml`.

## Project structure

- `src/app/page.tsx` – List/search UI
- `src/app/publish/page.tsx` – Publish UI
- `src/app/mcp/[name]/page.tsx` – Detail UI
- `src/app/api/manifests/route.ts` – Publish/list API
- `src/app/api/manifests/[name]/route.ts` – Fetch API
- `src/app/api/call-mcp/route.ts` – Mock capability runner
- `src/lib/prisma.ts` – Prisma client singleton
- `src/lib/mcp-client.ts` – Minimal client helper
- `examples/agent-demo.ts` – Demo script

## How ADK-TS fits

- **[Catalog for agents]** ADK-TS agents can discover tools by listing/searching manifests via `GET /api/manifests` and fetching specifics via `GET /api/manifests/[name]`.
- **[Validation]** Manifests are validated with Zod (`src/lib/manifest-schema.ts`) so agents consume predictable shapes.
- **[Easy integration]** Agents can use the tiny helper in `src/lib/mcp-client.ts` to fetch a manifest and call a capability.
- **[DX & Docs]** The Try-It panel on the detail page speeds development feedback; OpenAPI at `/api/openapi` enables typed client generation.
- **[Roadmap to production]** Turn `/api/call-mcp` into a secure aggregator proxy (provider auth headers, timeouts, retries), issue API keys, enforce quotas, and record call logs for analytics.

## Minimal ADK-TS agent integration (example)

This example shows how an ADK-TS agent step could use the provided helper functions. Adapt the wrapper to your ADK-TS task/step pattern.

```ts
// Inside your ADK-TS task or step
import { fetchManifest, callCapability } from "../src/lib/mcp-client";

type Ctx = { apiBase: string; input: string };

export async function summarizeStep(ctx: Ctx) {
  // 1) Discover the tool
  const manifest = await fetchManifest(ctx.apiBase, "research-mcp");

  // 2) Call via aggregator endpoint (local demo uses /api/call-mcp)
  const res = await callCapability(`${ctx.apiBase}/api/call-mcp`, "summarize", {
    text: ctx.input,
  });

  // 3) Return the result to your agent plan
  return res.summary;
}
```

Notes:
- In production, call the tool's real `entrypoint` from the manifest and forward auth headers as needed.
- Use the OpenAPI spec at `/api/openapi` to generate typed clients for deeper ADK-TS integration.
