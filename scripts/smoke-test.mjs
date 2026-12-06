const apiBase = process.env.API_BASE_URL ?? "http://localhost:3000";
const checks = [
  ["health", "/api/health", (body) => body?.status === "ok"],
  ["products", "/api/products?limit=2", (body) => Array.isArray(body?.products) && body.products.length > 0],
  ["slow demo", "/api/demo/slow?delay=50", (body) => body?.requestedDelayMs === 50 && body?.simulatedLatencyMs === 50 && body?.source === "local-simulation"],
  ["parallel dashboard", "/api/demo/dashboard", (body) => Array.isArray(body?.products) && Array.isArray(body?.users) && Array.isArray(body?.posts)],
];

let failed = 0;
for (const [name, path, validate] of checks) {
  try {
    const response = await fetch(new URL(path, apiBase));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (!validate(body)) throw new Error("Response did not match the expected shape");
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failed) {
  console.error(`\n${failed} smoke check(s) failed. Is the API running, and can it reach DummyJSON for data-backed checks?`);
  process.exitCode = 1;
} else {
  console.log("\nAll smoke checks passed.");
}
