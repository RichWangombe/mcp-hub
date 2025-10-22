import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { entrypoint, method, args } = await req.json();
    if (!method) {
      return NextResponse.json({ error: "method required" }, { status: 400 });
    }
    // Local demo: allow summarize without entrypoint
    if (method === "summarize") {
      const text: string = args?.text ?? "";
      const summary = text.length > 200 ? text.slice(0, 200) + "..." : text;
      return NextResponse.json({ summary }, { status: 200 });
    }
    // Back-compat: if entrypoint hints 'research', provide summarizer
    if (entrypoint && String(entrypoint).toLowerCase().includes("research") && method === "summarize") {
      const text: string = args?.text ?? "";
      const summary = text.length > 200 ? text.slice(0, 200) + "..." : text;
      return NextResponse.json({ summary }, { status: 200 });
    }
    return NextResponse.json({ error: "unknown entrypoint or method" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
}
