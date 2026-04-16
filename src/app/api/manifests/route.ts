import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ManifestSchema } from "@/lib/manifest-schema";

// Basic in-memory rate limiter for demo purposes
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 20; // 20 requests per window per IP
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  // NextRequest.ip may be undefined depending on runtime/deploy; fall back to unknown
  // @ts-expect-error: ip may exist in some runtimes
  return (req.ip as string | undefined) || "unknown";
}

function consumeRateLimit(key: string): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (b.count >= RATE_LIMIT_MAX) return false;
  b.count += 1;
  return true;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const where = q
    ? { OR: [{ name: { contains: q } }, { tags: { contains: q } }] }
    : {};
  const items = await prisma.mcp.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json(items, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    // Enforce a max body size (100KB) before JSON parse
    const raw = await req.text();
    const maxBytes = 100 * 1024;
    if (raw.length > maxBytes) {
      return NextResponse.json({ error: "payload too large" }, { status: 413 });
    }
    const body = raw ? JSON.parse(raw) : {};

    // Rate limit by IP (very simple, demo-only)
    const ip = getClientIp(req);
    if (!consumeRateLimit(`${ip}:publish`)) {
      return NextResponse.json({ error: "rate limit exceeded" }, { status: 429 });
    }

    const parsed = ManifestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        error: "validation failed",
        issues: parsed.error.issues,
      }, { status: 400 });
    }
    const data = parsed.data;
    const created = await prisma.mcp.upsert({
      where: { name: data.name },
      update: {
        version: data.version ?? "1.0.0",
        manifest: JSON.stringify(data),
        author: data.author ?? null,
        tags: Array.isArray(data.tags) ? data.tags.join(",") : null,
      },
      create: {
        name: data.name,
        version: data.version ?? "1.0.0",
        manifest: JSON.stringify(data),
        author: data.author ?? null,
        tags: Array.isArray(data.tags) ? data.tags.join(",") : null,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
}
