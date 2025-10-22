import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!name) return NextResponse.json({ error: "missing name" }, { status: 400 });
  const record = await prisma.mcp.findUnique({ where: { name } });
  if (!record) return NextResponse.json({ error: "not found" }, { status: 404 });
  try {
    return NextResponse.json(JSON.parse(record.manifest), { status: 200 });
  } catch {
    return NextResponse.json({ error: "invalid manifest" }, { status: 500 });
  }
}
