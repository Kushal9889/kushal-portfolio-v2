/**
 * Fails when the deployed agent has fewer than two working model providers, or
 * when a model it uses shuts down within 45 days. GitHub emails the owner when
 * the scheduled job that runs this fails.
 *
 *     node scripts/check-providers.mjs https://kushal-portfolio-223.netlify.app
 */
const site = process.argv[2];
if (!site) throw new Error("usage: check-providers.mjs <site url>");

const res = await fetch(new URL("/api/health?probe=1", site), { signal: AbortSignal.timeout(30_000) });
const body = await res.json();
if (typeof body.working !== "number") throw new Error("this deployment has no provider probe yet");

const problems = [];
if (body.working < 2) problems.push(`${body.working} working provider(s), need 2`);
for (const p of body.providers) {
  console.log(`${p.ok ? "ok  " : "FAIL"} ${p.name} ${p.model} ${p.ms}ms ${p.error ?? ""} ${p.shutdown ? `shuts down ${p.shutdown}` : ""}`);
  if (!p.ok) problems.push(`${p.name}: ${p.error}`);
  const days = p.shutdown ? (Date.parse(p.shutdown) - Date.now()) / 86_400_000 : Infinity;
  if (days < 45) problems.push(`${p.name}: ${p.model} shuts down ${p.shutdown}`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
