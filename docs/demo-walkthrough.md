# Demo Walkthrough

This sequence is designed for a short hands-on session. Configure the Browser and Nest applications in the same Observe project first if you want to inspect telemetry in the dashboard.

1. **Open the app:** Start with the Overview and note the external DummyJSON data and browser-to-backend architecture.
2. **Browse products:** Open Products Explorer, search for `phone`, and inspect the browser request to `/api/products`. With Observe configured, check its `traceparent` and `tracestate` headers and follow the trace in Observe Cloud.
3. **Run the slow API scenario:** In Demo scenarios, click **Run slow request**. Follow the browser wait to the NestJS `demo.slow-api.simulated-latency` span. The delay runs locally and makes no outbound request.
4. **Run parallel calls:** Click **Load dashboard data** and inspect the aggregate API operation and its products, users, and posts requests.
5. **Create Observe spans:** Click **Create Observe spans** to create nested report, fetch, and calculation spans with `TracerService.createSpan()`.
6. **Create OpenTelemetry spans:** Click **Create OTel spans** to run nested manual spans. To export them, configure a generic `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` receiver first.
7. **Trigger errors:** Use **Trigger backend error** and **Throw React error**. The former returns an intentional HTTP 500; the latter is caught by `ObserveErrorBoundary` and displays a recovery panel.
8. **Review browser signals:** Inspect Page Views, Web Vitals, API wait, click attribution, and JavaScript errors in Observe Cloud. These dashboard views require telemetry ingestion and may depend on the account plan.

This project uses no database, so its outbound work is HTTP to DummyJSON rather than SQL queries. See the [tracing guide](tracing-guide.md) for trace context and span details.