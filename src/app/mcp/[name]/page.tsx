import { prisma } from "@/lib/prisma";
import Link from "next/link";
import TryCapability from "@/components/TryCapability";

export default async function McpDetail({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const item = await prisma.mcp.findUnique({ where: { name: decodeURIComponent(name) } });
  if (!item) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <div className="text-xl">Not found</div>
        <Link className="text-blue-600" href="/">Back</Link>
      </div>
    );
  }
  const manifest = JSON.parse(item.manifest);
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <div className="text-2xl font-semibold">{item.name}</div>
          <div className="text-sm text-gray-500">v{item.version} · {item.tags ?? "no tags"}</div>
          {item.author && <div className="text-sm text-gray-500">{item.author}</div>}
        </div>
        <Link className="text-blue-600" href="/">Back</Link>
      </div>
      <div className="space-y-2">
        <div className="font-medium">Entrypoint</div>
        <div className="border rounded p-3 break-all">{manifest.entrypoint}</div>
      </div>
      <div className="space-y-2">
        <div className="font-medium">Manifest</div>
        <pre className="border rounded p-3 overflow-auto text-sm">{JSON.stringify(manifest, null, 2)}</pre>
      </div>
      <div className="space-y-2">
        <div className="font-medium">Try Capability</div>
        <TryCapability
          methods={Object.keys((manifest?.schema?.methods as Record<string, unknown>) ?? {})}
          defaultMethod={"summarize"}
          defaultArgs={{ text: "Paste text here to summarize" }}
          endpoint="/api/call-mcp"
        />
      </div>
    </div>
  );
}
