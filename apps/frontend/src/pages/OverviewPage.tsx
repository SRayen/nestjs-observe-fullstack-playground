import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api";
import type { DashboardData } from "../types";

export function OverviewPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getDashboard()
      .then((result) => { if (active) setData(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load dashboard"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <>
      <div className="hero-row">
        <div>
          <div className="eyebrow">FULL-STACK OBSERVABILITY DEMO</div>
          <h1>See the whole request.<br /><span>Not just the endpoint.</span></h1>
          <p className="hero-copy">Follow a real browser interaction into NestJS, through outbound API calls, and into OpenTelemetry traces.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/playground">Run a demo <span>→</span></Link>
            <Link className="button button-secondary" to="/architecture">Explore architecture</Link>
          </div>
        </div>
        <div className="hero-visual" aria-label="Browser to backend trace illustration">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-node browser-node"><span>◎</span><small>BROWSER</small></div>
          <div className="visual-node api-node"><span>⌘</span><small>NESTJS</small></div>
          <div className="visual-node data-node"><span>↗</span><small>API</small></div>
          <div className="visual-path path-one" />
          <div className="visual-path path-two" />
          <div className="visual-center">TRACE<br /><b>01</b></div>
        </div>
      </div>

      <div className="section-heading">
        <div><div className="eyebrow">LIVE DEMO DATA</div><h2>External API snapshot</h2></div>
        <span className="live-label"><span className="status-dot online" /> {loading ? "Loading data" : error ? "API unavailable" : "Connected to DummyJSON"}</span>
      </div>

      {error && <div className="notice notice-warning">Could not load the dashboard data: {error}. Check that the API is running and that DummyJSON is reachable.</div>}

      <div className="stats-grid">
        <StatCard label="Products available" value={data?.totals.products ?? "—"} detail="From DummyJSON" icon="◇" tone="violet" />
        <StatCard label="Sample users" value={data?.totals.users ?? "—"} detail="Fetched by the API" icon="◉" tone="blue" />
        <StatCard label="Sample posts" value={data?.totals.posts ?? "—"} detail="Parallel outbound call" icon="▤" tone="amber" />
        <StatCard label="Database required" value="No" detail="Stateless demo" icon="✓" tone="green" />
      </div>

      <div className="content-grid two-columns">
        <section className="panel">
          <div className="panel-heading"><div><div className="eyebrow">TRACE JOURNEY</div><h3>One click, multiple spans</h3></div><span className="panel-icon">⌁</span></div>
          <div className="journey-list">
            <JourneyStep number="01" title="User interaction" detail="Click a button or navigate to a page" tone="blue" />
            <JourneyStep number="02" title="Browser SDK" detail="Page view, Web Vitals and fetch span" tone="blue" />
            <JourneyStep number="03" title="NestJS API" detail="Controller, service and custom spans" tone="green" />
            <JourneyStep number="04" title="External API" detail="Outbound HTTP request to DummyJSON" tone="violet" />
          </div>
          <Link to="/architecture" className="text-link">See how trace context flows <span>→</span></Link>
        </section>

        <section className="panel quickstart-panel">
          <div className="panel-heading"><div><div className="eyebrow">TRY IT YOURSELF</div><h3>Choose a scenario</h3></div><span className="panel-icon">⚡</span></div>
          <QuickLink to="/products" number="01" title="Browse products" detail="Generate page views and API spans" />
          <QuickLink to="/playground" number="02" title="Trigger a slow request" detail="Inspect simulated NestJS latency" />
          <QuickLink to="/playground" number="03" title="Create custom spans" detail="Compare Observe and OpenTelemetry" />
          <QuickLink to="/playground" number="04" title="Trigger an error" detail="See frontend and backend failures" />
        </section>
      </div>

      <div className="info-banner"><div className="info-symbol">i</div><div><strong>NestJS Observe Cloud is the primary dashboard</strong><p>Observe receives browser monitoring and framework-aware NestJS telemetry. OpenTelemetry remains available for instrumentation and can export traces to a configured OTLP receiver. The app runs without a local tracing backend.</p></div></div>
    </>
  );
}

function StatCard({ label, value, detail, icon, tone }: { label: string; value: string | number; detail: string; icon: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}

function JourneyStep({ number, title, detail, tone }: { number: string; title: string; detail: string; tone: string }) {
  return <div className="journey-step"><span className={`journey-number ${tone}`}>{number}</span><div><strong>{title}</strong><span>{detail}</span></div></div>;
}

function QuickLink({ to, number, title, detail }: { to: string; number: string; title: string; detail: string }) {
  return <Link to={to} className="quick-link"><span>{number}</span><div><strong>{title}</strong><small>{detail}</small></div><b>↗</b></Link>;
}
