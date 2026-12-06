export function ArchitecturePage() {
  return (
    <>
      <div className="page-title-row"><div><div className="eyebrow">SYSTEM DESIGN</div><h1>Architecture & trace flow</h1><p>A small, stateless system that makes the relationship between browser monitoring, NestJS and OpenTelemetry easy to inspect.</p></div><span className="source-chip">No database</span></div>

      <section className="panel architecture-panel">
        <div className="architecture-flow">
          <ArchitectureNode title="React + Vite" subtitle="Browser SDK · Web Vitals · JS errors · fetch spans" tag="Browser" tone="blue" />
          <div className="flow-arrow"><span>traceparent + tracestate</span><b>↓</b></div>
          <ArchitectureNode title="NestJS API" subtitle="Controllers · Services · Observe instrumentation · OTel spans" tag="Backend" tone="green" />
          <div className="flow-arrow"><span>Outbound HTTP + propagated context</span><b>↓</b></div>
          <ArchitectureNode title="DummyJSON" subtitle="Sample products · users · posts" tag="External API" tone="violet" />
        </div>
        <div className="flow-outputs"><div className="output-card observe-output"><strong>NestJS Observe Cloud</strong><span>Browser views + NestJS traces + errors</span></div><div className="output-card otel-output"><strong>Optional OTLP receiver</strong><span>OpenTelemetry traces when configured</span></div></div>
      </section>

      <div className="content-grid two-columns">
        <section className="panel"><div className="eyebrow">TRACE CONTEXT</div><h3>How the trace joins</h3><p className="muted-text">When the Browser SDK is configured, the page view creates a trace ID. Its API request carries W3C Trace Context headers:</p><pre className="code-block">{`traceparent: 00-<trace-id>-<span-id>-01
tracestate: observe=b1`}</pre><p className="muted-text">For a cross-origin API, the backend CORS policy must allow both headers, and the Browser SDK must list the API origin in <code>tracePropagationTargets</code>.</p></section>
        <section className="panel"><div className="eyebrow">TWO COMPLEMENTARY TOOLS</div><h3>Observe vs OpenTelemetry</h3><ul className="feature-list"><li><strong>NestJS Observe</strong><span>Framework-aware Nest request, provider-method and error telemetry.</span></li><li><strong>OpenTelemetry</strong><span>Vendor-neutral tracing API, auto-instrumentation and optional OTLP export.</span></li></ul></section>
      </div>

      <section className="panel local-run-panel"><div><div className="eyebrow">LOCAL RUN</div><h3>Node.js and npm only</h3><p className="muted-text">Install dependencies and run both workspaces with <code>npm run dev</code>. No database, Docker, or local tracing receiver is required.</p></div></section>

      <div className="references-row"><a href="https://www.observe.nestjs.com/documentation/frontend" target="_blank" rel="noreferrer">Observe frontend docs ↗</a><a href="https://www.observe.nestjs.com/documentation/sdk" target="_blank" rel="noreferrer">Observe SDK docs ↗</a><a href="https://opentelemetry.io/docs/languages/js/" target="_blank" rel="noreferrer">OpenTelemetry JS docs ↗</a><a href="https://dummyjson.com/docs" target="_blank" rel="noreferrer">DummyJSON docs ↗</a></div>
    </>
  );
}

function ArchitectureNode({ title, subtitle, tag, tone }: { title: string; subtitle: string; tag: string; tone: string }) {
  return <div className={`architecture-node ${tone}`}><span className="architecture-tag">{tag}</span><strong>{title}</strong><span>{subtitle}</span></div>;
}
