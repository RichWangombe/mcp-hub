export async function fetchManifest(apiBase: string, name: string) {
  const res = await fetch(`${apiBase}/api/manifests/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(`manifest fetch failed: ${res.status}`);
  return res.json();
}

export async function callCapability(entrypoint: string, method: string, args: any) {
  const res = await fetch(entrypoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ method, args }),
  });
  if (!res.ok) throw new Error(`capability call failed: ${res.status}`);
  return res.json();
}
