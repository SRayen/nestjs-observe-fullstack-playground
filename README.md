# nestjs-observe-fullstack-playground

[![CI](https://github.com/SRayen/nestjs-observe-fullstack-playground/actions/workflows/ci.yml/badge.svg)](https://github.com/SRayen/nestjs-observe-fullstack-playground/actions/workflows/ci.yml)
[![Node.js 22.16](https://img.shields.io/badge/Node.js-22.16%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![NestJS 11](https://img.shields.io/badge/NestJS-11-ea2845?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![App source license](https://img.shields.io/badge/App%20source-MIT-green)](LICENSE)

> Explore end-to-end observability with NestJS Observe, OpenTelemetry, and React. Follow a user interaction from the browser through NestJS to an external API using distributed tracing.

This local-first educational playground accompanies a walkthrough of NestJS Observe **Frontend Monitoring**. It shows why connecting browser telemetry to backend traces matters: a slow page or failed interaction can be followed from the user-visible request to the NestJS operation and, for data-backed calls, the outbound HTTP request that handled it.

This is a learning project, not a production application. It needs Node.js, npm, and internet access to DummyJSON. It has no database, Docker, or local tracing-backend requirement.

This is an independent community-built educational project. It is not an official NestJS project and is not affiliated with or endorsed by the NestJS team.

![NestJS Observe Fullstack Playground Demo](docs/assets/demo.gif)

*A real walkthrough of Products Explorer, simulated API latency, parallel requests, and custom spans in the running app.*

## What You Will Learn

- **Observability:** Logs describe events, metrics summarize behavior over time, and traces show the path and timing of one operation.
- **Distributed tracing:** A trace is the end-to-end journey; spans are timed operations within it. A trace ID groups the journey, and each span has its own span ID.
- **W3C Trace Context:** `traceparent` carries trace and span identifiers between services; `tracestate` carries vendor-specific context. The Browser and Nest applications must belong to the same Observe project for their telemetry to meet there.
- **Browser and backend instrumentation:** Observe's browser SDK records page activity while NestJS Observe instruments the API.
- **OpenTelemetry:** A vendor-neutral API and Node SDK for automatic instrumentation, manual spans, and optional OTLP export.
- **Custom spans:** Add useful names and attributes around business operations that built-in instrumentation cannot describe.

## Architecture

```mermaid
flowchart TD
   Browser[React + Vite]
   BrowserSDK[@nestjs/observe-browser]
   API[NestJS API]
   Observe[@nestjs/observe]
   OTel[OpenTelemetry Node SDK]
   Dummy[DummyJSON external API]
   Cloud[NestJS Observe Cloud]
   OTLP[Optional generic OTLP receiver]

   Browser --> BrowserSDK
   BrowserSDK -->|Page Views, Web Vitals, errors| Cloud
   Browser -->|HTTP + traceparent + tracestate| API
   API --> Observe
   Observe -->|Correlated NestJS telemetry| Cloud
   API --> OTel
   API -->|Outbound HTTP| Dummy
   OTel -.->|Optional OTLP export| OTLP
```

NestJS Observe Cloud is the primary dashboard for this project. NestJS Observe reports framework-aware API telemetry; OpenTelemetry supplies its own instrumentation and custom spans. OpenTelemetry data sent to a separate OTLP receiver is not automatically imported into Observe Cloud. Both exports are optional, and the application runs without a collector.

## Feature Showcase

Use the sidebar to open **Products explorer**, **Demo scenarios**, and **Architecture**. Browser monitoring starts when a Browser public key is configured. Page Views and Web Vitals are recorded by the browser SDK; the React Router adapter names views with matched route templates.

| Scenario | What happens | What to inspect |
|---|---|---|
| Products Explorer | Load products and search through the NestJS API; the API fetches real product data from DummyJSON. | Browser Page View, API wait, and fetch span. If both telemetry sides are accepted, confirm the matching NestJS and outbound HTTP spans in the same trace. |
| Slow API | Run **Simulated slow API**. NestJS waits locally for 3.5 seconds, then returns a fixed response. | The browser wait and `demo.slow-api.simulated-latency` Observe span. This is simulated latency, not a real upstream, database, or network delay. |
| Parallel API Calls | Run **Parallel API calls**. One request fetches products, users, and posts concurrently. | The aggregate operation and its three outbound HTTP calls. |
| NestJS Observe Custom Spans | Run **NestJS Observe spans**. `TracerService.createSpan()` wraps product loading and summary calculation. | Nested Observe spans within the request trace. Backend Observe credentials are needed to see them in the cloud dashboard. |
| OpenTelemetry Custom Spans | Run **OpenTelemetry spans**. The API creates nested spans around a product lookup and checkout calculation. | The returned calculation; with OTLP configured, inspect the exported spans in your chosen receiver. |
| Frontend Errors | In the Playground, click **Throw React error**. | The error boundary catches the render failure and shows a recovery panel; the browser SDK reports it when configured. |
| Backend Errors | Click **Trigger backend error**. | The intentional HTTP 500, recorded exception, and failed-request/browser error telemetry. |

The browser SDK also records Web Vitals, page views, fetch/XHR calls, and error breadcrumbs. `clickSpans()` attributes requests to the click or key press that started them; `failedRequests()` reports failed requests. Observe Cloud can relate API waiting and LCP to backend operations, show which pages call an endpoint, and estimate backend cost per click when it has suitable correlated telemetry. These dashboard findings depend on real traffic and successful ingestion; this repository does not claim a particular measured LCP or latency result.

### Optional MCP Integration

NestJS Observe provides an MCP server for compatible coding agents. Tools such as `get_frontend_overview`, `get_paint_waits`, `list_costly_clicks`, `get_endpoint_callers`, and `get_frontend_error` can investigate Web Vitals, LCP waits, backend cost per interaction, endpoint callers, and readable error frames. This is an external Observe integration, not an application dependency; the current Observe documentation says MCP is included on Pro and above. An account with access to a project and a supported MCP client are required. See the [MCP setup guide](https://www.observe.nestjs.com/documentation/mcp).

For VS Code, a workspace MCP config can use the hosted endpoint and complete its browser sign-in flow:

```json
{
   "servers": {
      "observe": {
         "type": "http",
         "url": "https://observe-api.nestjs.com/mcp"
      }
   }
}
```

Use read-only access for investigation. Do not put an MCP token or Observe secret in this repository.

## Quick Start

### Requirements

- Node.js **22.16.0** (the minimum declared by the project is 22.15.0).
- npm **10.8 or later** (the repository package manager is npm 10.9.2).
- Internet access for DummyJSON.

```bash
# 1. Clone the repository
git clone https://github.com/SRayen/nestjs-observe-fullstack-playground.git

# 2. Enter the project directory
cd nestjs-observe-fullstack-playground

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp .env.example .env
cp apps/frontend/.env.example apps/frontend/.env.local

# 5. Start frontend and backend
npm run dev
```

Open the frontend at <http://localhost:5173>, the backend at <http://localhost:3000>, and its health check at <http://localhost:3000/api/health>. The Vite development server proxies `/api` to the NestJS API. No Observe credentials, Docker, database, or local collector are needed for the basic app; internet access to DummyJSON is needed for API-backed pages and scenarios.

## Configure NestJS Observe

The playground works without an Observe account, but telemetry appears in the dashboard only after the backend and browser applications are configured. Create an account or project at [NestJS Observe](https://www.observe.nestjs.com/), then consult the official [Frontend Monitoring](https://www.observe.nestjs.com/documentation/frontend) and [NestJS SDK](https://www.observe.nestjs.com/documentation/sdk) guides as needed.

1. In NestJS Observe, create or select a project and create a **NestJS Server** application for this API.
2. Put its key pair in the repository-root `.env`:

    ```dotenv
    OBSERVE_APP_KEY=...
    OBSERVE_APP_SECRET=...
    ```

    These backend credentials are secrets. Keep them out of source control and never use a `VITE_` prefix.

3. In the same Observe project, create a **Browser** application and add `http://localhost:5173` as an allowed origin.
4. Put the Browser application's public key in `apps/frontend/.env.local`:

    ```dotenv
    VITE_OBSERVE_PUBLIC_KEY=pk_...
    VITE_OBSERVE_ENABLED=true
    ```

    The `pk_...` key is designed for browser use and restricted by allowed origins. The API secret is not.

5. Restart `npm run dev`. Navigate between pages, then inspect browser and backend telemetry in the same Observe project.

The development proxy makes browser requests same-origin. For a different local API origin, set `VITE_API_BASE_URL` and allow that frontend origin in API `CORS_ORIGINS`; the browser SDK adds the configured API origin to its trace propagation targets.

### Verify a Browser-to-Backend Trace

1. Confirm the Browser application and NestJS Server application are in the same Observe project, and the Browser application allows `http://localhost:5173`.
2. With both keys configured, restart `npm run dev`, open the app, and navigate to Products Explorer or run **Parallel API calls**.
3. In browser DevTools → Network, open the `/api/...` request. Confirm it has `traceparent` and `tracestate: observe=b1`; note the 32-character trace ID in `traceparent` (the value between its first and second hyphens).
4. In that same Observe project, open the corresponding Browser Page View/trace and inspect its trace waterfall. Confirm the NestJS request appears in the same trace and compare the trace ID shown for both browser and server spans. For a DummyJSON-backed request, inspect the outbound HTTP span beneath the NestJS request as well.
5. If the headers are present but no NestJS span appears, check the API credentials, Observe agent startup/collector logs, project/application selection, and the time range. Headers prove propagation from the browser, not successful backend ingestion by themselves.

The API uses `@nestjs/observe` with `openTelemetry: true`; its default trace-context handling adopts the browser's W3C context. In the latest local run the Observe agent accepted an initial telemetry batch, but a prior session later logged an `ETIMEDOUT` to the Observe collector. That indicates network/collector reachability can be intermittent; it does not establish dashboard ingestion or a credential problem. Dashboard comparison remains a manual verification step.

### Readable Browser Error Stacks

The Vite config includes the Observe source-map upload plugin. To upload maps for a build, set the Browser application's upload token as `OBSERVE_UPLOAD_TOKEN` in `apps/frontend/.env.local` (never prefix it with `VITE_`) and set `VITE_APP_RELEASE` to a unique release label. The same release label is sent with browser telemetry. Run `npm run build`; the plugin uploads maps and deletes them from the build output afterward. Without an upload token, the app still builds and reports errors, but production stack frames may remain minified. Source-map upload is not verified without a valid upload token.

## OpenTelemetry

The API uses the OpenTelemetry Node SDK, Node HTTP/Undici auto-instrumentation, `@opentelemetry/api`, and nested manual spans. The SDK initializes before NestJS and its adapter. W3C context continues across browser requests and backend operations; OpenTelemetry instrumentation remains available even when exporting is off.

Export is disabled by default. To send traces to any compatible OTLP/HTTP receiver, set these values in the root `.env`:

```dotenv
OTEL_ENABLED=true
OTEL_SERVICE_NAME=observability-playground-api
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://your-collector.example.com/v1/traces
```

Restart the API and run **OpenTelemetry spans**. The endpoint must be reachable from the API process. You can also configure `OBSERVE_OTLP_ENDPOINT` to export NestJS Observe spans to a compatible receiver; this is separate from the OpenTelemetry exporter. Neither setting is required to run the project, and OTLP exports are not automatically ingested into NestJS Observe Cloud.

## Verify the Project

Run the API first with `npm run dev` in one terminal, then use these commands from the repository root:

```bash
npm run typecheck
npm run build
npm run smoke
```

- `typecheck` checks the API and frontend TypeScript projects.
- `build` creates the NestJS API and Vite frontend production builds.
- `smoke` checks API health, the deterministic slow endpoint, products, and parallel dashboard calls. DummyJSON access is required for products and dashboard data, but not for the slow endpoint.

### Troubleshooting

- **Observe says not configured:** Confirm both API credentials are in root `.env`, and that the browser public key and `VITE_OBSERVE_ENABLED=true` are in `apps/frontend/.env.local`; restart the dev server.
- **Browser telemetry is refused:** Add the exact origin, including scheme and port, to the Browser application's allowed origins.
- **The browser trace does not reach NestJS:** Check that the request has `traceparent` and `tracestate`; for cross-origin API calls, confirm `tracePropagationTargets` and API CORS allow both headers.
- **No page view appears yet:** Views are sent when they end, such as on navigation or when the page is hidden. Check browser DevTools for collector/network errors.
- **Readable source frames are missing:** Configure the Browser upload token and matching `VITE_APP_RELEASE`, then build again.
- **Product data fails to load:** Check that the API is running on port `3000` and can reach DummyJSON.
- **OTLP export is absent:** Set `OTEL_ENABLED=true` and a reachable `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`; the app does not bundle a receiver.

## Project Structure

```text
apps/
   api/                  NestJS controllers, services, Observe, OpenTelemetry
   frontend/             React pages, Browser SDK, Vite configuration
docs/
   architecture.md       Runtime components and trace propagation
   demo-walkthrough.md   Suggested hands-on scenario order
   tracing-guide.md      Trace and span walkthrough
scripts/
   smoke-test.mjs        Local API smoke checks
.github/workflows/      Typecheck and build CI
.env.example            Local API environment template
package.json             Workspace scripts and Node/npm requirements
```

## Scope and Limitations

- There is no database. DummyJSON supplies external sample data; SQL-level tracing is a platform capability when a database and its instrumentation are present, but this project does not exercise it.
- The Slow API scenario uses a local NestJS timer and a custom span; it does not simulate a real upstream service or database operation.
- NestJS Observe Cloud telemetry requires an account, configured application credentials, and network access to the collector.
- Browser-to-backend correlation requires the Browser and Nest applications to belong to the same Observe project, plus allowed-origin configuration. Dashboard correlation depends on telemetry being accepted; it has not been independently confirmed here.
- MCP is an optional hosted integration, subject to Observe plan and project access. It is not bundled into this app.
- OpenTelemetry custom spans work without a collector; exporting them requires a configured generic OTLP receiver.
- This educational API intentionally includes delayed requests and error scenarios. Do not treat it as a production service.

## License

The application source is MIT-licensed; see [LICENSE](LICENSE). Dependencies retain their own licenses. In particular, `@nestjs/observe` 0.3.x is source-available under the NestJS Observe Agent License rather than MIT. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and each package's license before redistribution or commercial use.
