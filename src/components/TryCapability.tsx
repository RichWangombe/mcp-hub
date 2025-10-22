"use client";
import { useMemo, useState } from "react";

type Props = {
  methods: string[];
  defaultMethod?: string;
  defaultArgs?: unknown;
  endpoint?: string; // aggregator endpoint
};

export default function TryCapability({
  methods,
  defaultMethod = methods[0] ?? "summarize",
  defaultArgs = { text: "Try me: paste some text" },
  endpoint = "/api/call-mcp",
}: Props) {
  const [method, setMethod] = useState<string>(defaultMethod);
  const [argsText, setArgsText] = useState<string>(JSON.stringify(defaultArgs, null, 2));
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const methodOptions = useMemo(() => Array.from(new Set(methods)), [methods]);

  async function run() {
    setError("");
    setResult("");
    setLoading(true);
    let args: unknown;
    try {
      args = JSON.parse(argsText);
    } catch {
      setError("Invalid JSON for args");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method, args }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? `HTTP ${res.status}`);
      } else {
        setResult(JSON.stringify(data, null, 2));
      }
    } catch (e: any) {
      setError(e?.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 border rounded p-4">
      <div className="font-medium">Try a capability</div>
      <div className="flex gap-2 items-center">
        <label className="text-sm">Method</label>
        <select
          className="border rounded px-2 py-1"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          {methodOptions.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <div className="text-sm">Args (JSON)</div>
        <textarea
          className="w-full border rounded p-2 font-mono text-sm"
          rows={10}
          value={argsText}
          onChange={(e) => setArgsText(e.target.value)}
        />
      </div>
      <button disabled={loading} onClick={run} className="border rounded px-4 py-2">
        {loading ? "Running..." : "Run"}
      </button>
      {error && <div className="text-red-600 whitespace-pre-wrap">{error}</div>}
      {result && (
        <div className="space-y-1">
          <div className="text-sm">Response</div>
          <pre className="w-full border rounded p-2 font-mono text-sm overflow-auto">{result}</pre>
        </div>
      )}
    </div>
  );
}
