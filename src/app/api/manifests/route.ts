import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ManifestSchema } from "@/lib/manifest-schema";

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
    const body = await req.json();
    const parsed = ManifestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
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
