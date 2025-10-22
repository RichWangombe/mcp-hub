import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q: qRaw } = await searchParams;
  const q = (qRaw ?? "").toString();
  const where = q
    ? { OR: [{ name: { contains: q } }, { tags: { contains: q } }] }
    : {};
  const items = await prisma.mcp.findMany({ where, orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">MCP Hub</h1>
      <form className="flex gap-2" action="/" method="get">
        <input
          type="text"
          name="q"
          placeholder="Search name or tags"
          defaultValue={q}
          className="flex-1 border rounded px-3 py-2"
        />
        <button className="border rounded px-4 py-2">Search</button>
        <Link className="border rounded px-4 py-2" href="/publish">Publish</Link>
      </form>

      <ul className="divide-y rounded border">
        {items.map((m: (typeof items)[number]) => (
          <li key={m.id} className="p-4 flex justify-between items-center">
            <div>
              <div className="font-medium">{m.name}</div>
              <div className="text-sm text-gray-500">v{m.version} · {m.tags ?? "no tags"}</div>
            </div>
            <Link className="text-blue-600" href={`/mcp/${encodeURIComponent(m.name)}`}>Details</Link>
          </li>
        ))}
        {items.length === 0 && <li className="p-4 text-gray-500">No results</li>}
      </ul>
    </div>
  );
}
