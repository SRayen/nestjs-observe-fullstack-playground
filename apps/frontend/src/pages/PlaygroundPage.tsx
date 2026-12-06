import { useState } from "react";
import { observe } from "@nestjs/observe-browser";
import { ObserveErrorBoundary } from "@nestjs/observe-browser/react";
import { apiGet } from "../api";
import { observeConfigured } from "../observe";

interface ActionResult {
  title: string;
  status: "success" | "error";
  durationMs: number;
  data: unknown;
}

export function PlaygroundPage() {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [busy, setBusy] = useState("");

  async function runAction(id: string, title: string, request: () => Promise<unknown>, useBrowserSpan = false) {
    setBusy(id);
    setResult(null);
    const started = performance.now();
    try {
      const execute = async () => request();
      const data = useBrowserSpan && observeConfigured
        ? await observe.span("playground.click.generate-report", async (span) => {
            span.setTag("demo.action", id);
            span.setTag("demo.source", "playground-ui");
            return execute();
          }, { op: "ui.interaction", tags: { action: id } })
        : await execute();
      setResult({ title, status: "success", durationMs: Math.round(performance.now() - started), data });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (observeConfigured) {
        observe.captureError(error instanceof Error ? error : new Error(message), {
          handled: true,
          tags: { "demo.action": id },
        });
      }
      setResult({ title, status: "error", durationMs: Math.round(performance.now() - started), data: { message } });
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <div className="page-title-row"><div><div className="eyebrow">INTENTIONAL TELEMETRY</div><h1>Demo scenarios</h1><p>Click a scenario, then inspect browser and backend telemetry in NestJS Observe Cloud.</p></div><span className="experiment-chip">SAFE TO REPEAT</span></div>

      <div className="scenario-grid">
        <ScenarioCard number="01" title="Simulated slow API" description="Waits 3.5 seconds inside NestJS, then returns a fixed response. No upstream network call is involved." technology="Artificial latency + Observe span" actionLabel="Run slow request" loading={busy === "slow"} onRun={() => runAction("slow", "Simulated slow API", () => apiGet("/demo/slow?delay=3500"))} tone="amber" />
        <ScenarioCard number="02" title="Parallel API calls" description="One NestJS request fans out to products, users and posts with Promise.all. Inspect the three child HTTP spans." technology="Fan-out + parallel spans" actionLabel="Load dashboard data" loading={busy === "parallel"} onRun={() => runAction("parallel", "Parallel API calls", () => apiGet("/demo/dashboard"), true)} tone="blue" />
        <ScenarioCard number="03" title="NestJS Observe spans" description="Creates nested spans using NestJS Observe TracerService.createSpan(). Requires backend Observe credentials to appear in Observe." technology="TracerService.createSpan()" actionLabel="Create Observe spans" loading={busy === "observe"} onRun={() => runAction("observe", "NestJS Observe custom spans", () => apiGet("/demo/observe-spans"))} tone="violet" />
        <ScenarioCard number="04" title="OpenTelemetry spans" description="Creates nested spans with the OpenTelemetry API. Configure an OTLP endpoint to export them to a receiver." technology="@opentelemetry/api" actionLabel="Create OTel spans" loading={busy === "otel"} onRun={() => runAction("otel", "OpenTelemetry custom spans", () => apiGet("/demo/otel-spans"))} tone="green" />
        <ScenarioCard number="05" title="Backend exception" description="Throws an intentional HTTP 500 from NestJS. Inspect the error group and the failing trace." technology="NestJS error monitoring" actionLabel="Trigger backend error" loading={busy === "error"} onRun={() => runAction("error", "Intentional backend error", () => apiGet("/demo/error"))} tone="red" />
        <div className="scenario-card scenario-card-yellow">
          <div className="scenario-topline"><span className="scenario-number">06</span><span className="scenario-kind">React error boundary</span></div>
          <div className="scenario-icon yellow">⚠</div><h3>Frontend exception</h3><p>Throws during React rendering inside ObserveErrorBoundary. The boundary reports the error and displays a recovery panel.</p><div className="scenario-tech">React · ObserveErrorBoundary</div>
          <ObserveErrorBoundary fallback={<div className="inline-crash"><strong>React error captured</strong><span>The component failed and the boundary caught it. Reload this page to reset the demo.</span><button className="text-link" onClick={() => window.location.reload()}>Reload demo ↗</button></div>}>
            <CrashButton />
          </ObserveErrorBoundary>
        </div>
      </div>

      {result && <section className={`result-panel ${result.status}`}><div className="result-heading"><div><div className="eyebrow">LATEST RESULT</div><h3>{result.title}</h3></div><span className={`result-status ${result.status}`}>{result.status === "success" ? "SUCCESS" : "EXPECTED ERROR"}</span></div><div className="result-stats"><div><span>Browser elapsed time</span><strong>{result.durationMs} ms</strong></div><div><span>Request path</span><strong>/api/demo/*</strong></div><div><span>Observe SDK</span><strong>{observeConfigured ? "Enabled" : "Not configured"}</strong></div></div><pre className="json-result">{JSON.stringify(result.data, null, 2)}</pre><p className="result-hint">The browser elapsed time includes network transit and rendering around the request. Backend spans show server-side work separately.</p></section>}

      <div className="notice notice-info"><strong>How to inspect:</strong> Open your browser DevTools → Network, select a request to <code>/api/</code>, and check the Request Headers for <code>traceparent</code>. With a configured Browser application, follow the correlated trace in NestJS Observe Cloud. OpenTelemetry export is optional and requires a configured OTLP receiver.</div>
    </>
  );
}

function ScenarioCard({ number, title, description, technology, actionLabel, loading, onRun, tone }: { number: string; title: string; description: string; technology: string; actionLabel: string; loading: boolean; onRun: () => void; tone: string }) {
  return <article className="scenario-card"><div className="scenario-topline"><span className="scenario-number">{number}</span><span className="scenario-kind">{technology}</span></div><div className={`scenario-icon ${tone}`}>{tone === "amber" ? "◷" : tone === "blue" ? "⇄" : tone === "violet" ? "⌘" : tone === "green" ? "⌁" : "!"}</div><h3>{title}</h3><p>{description}</p><div className="scenario-tech">{technology}</div><button className="button button-secondary scenario-button" onClick={onRun} disabled={loading}>{loading ? <><span className="spinner" /> Running…</> : <>{actionLabel} <span>→</span></>}</button></article>;
}

function CrashButton() {
  const [crash, setCrash] = useState(false);
  if (crash) throw new Error("Intentional frontend demo error: ObserveErrorBoundary caught this render failure.");
  return <button className="button button-secondary scenario-button" onClick={() => setCrash(true)}>Throw React error <span>→</span></button>;
}
