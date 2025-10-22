import { fetchManifest, callCapability } from "../src/lib/mcp-client";

(async () => {
  const apiBase = "http://localhost:3000";
  const manifest = await fetchManifest(apiBase, "research-mcp");
  // Call local aggregator mock endpoint for a self-contained demo
  const result = await callCapability(`${apiBase}/api/call-mcp`, "summarize", {
    text: "This is a long article about MCPs and agents...",
  });
  console.log(result);
})();
