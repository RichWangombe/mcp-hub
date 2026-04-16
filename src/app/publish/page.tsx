"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PublishPage() {
  const [json, setJson] = useState("{\n  \"name\": \"research-mcp\",\n  \"version\": \"1.0.0\",\n  \"author\": \"you@example.com\",\n  \"entrypoint\": \"https://example.com/api/research\",\n  \"tags\": [\"research\"],\n  \"schema\": {\n    \"methods\": {\n      \"summarize\": {\n        \"args\": { \"text\": \"string\" },\n        \"returns\": { \"summary\": \"string\" }\n      }\n    }\n  }\n}");
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<Array<{ path?: string[]; message: string }>>([]);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIssues([]);
    let data: any;
    try {
      data = JSON.parse(json);
    } catch {
      setError("Invalid JSON");
      return;
    }
    if (!data.name) {
      setError("Manifest must include name");
      return;
    }
    const res = await fetch("/api/manifests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      router.push(`/mcp/${encodeURIComponent(data.name)}`);
    } else {
      const err = await res.json().catch(() => ({}));
      setError(err.error ?? "Publish failed");
      if (Array.isArray(err.issues)) {
        setIssues(err.issues.map((i: any) => ({ path: i.path, message: i.message })));
      }
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Publish MCP Manifest</h1>
      {error && (
        <div className="text-red-600 space-y-2">
          <div>{error}</div>
          {issues.length > 0 && (
            <ul className="list-disc ml-5 text-sm">
              {issues.map((i, idx) => (
                <li key={idx}>
                  {i.path && i.path.length > 0 ? `${i.path.join(".")}: ` : ""}{i.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          rows={18}
          className="w-full border rounded p-3 font-mono text-sm"
        />
        <button type="submit" className="border rounded px-4 py-2">
          Publish
        </button>
      </form>
    </div>
  );
}
