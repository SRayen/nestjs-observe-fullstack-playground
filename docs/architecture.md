# Architecture

## Runtime components

```mermaid
flowchart TD
  Browser[React + Vite]
  BrowserSDK[@nestjs/observe-browser]
  API[NestJS API]
  Observe[@nestjs/observe]
  OTel[OpenTelemetry Node SDK]
  Dummy[DummyJSON external API]
  ObserveCloud[NestJS Observe Cloud]
  OtlpReceiver[Optional generic OTLP receiver]

  Browser --> BrowserSDK
  BrowserSDK -->|Page Views, Web Vitals, errors| ObserveCloud
  Browser -->|HTTP + traceparent + tracestate| API
  API --> Observe
  API --> OTel
  API -->|Outbound HTTP| Dummy
  Observe --> ObserveCloud
  OTel -.->|Optional OTLP export| OtlpReceiver
  Observe -.->|Optional OTLP export| OtlpReceiver
```

## Trace propagation

When a Browser application is configured, the page view owns a trace id. The browser SDK attaches W3C headers to same-origin API requests automatically. For a separate API origin, `tracePropagationTargets` must include that API origin, and the API CORS policy must allow `traceparent` and `tracestate`.

The API uses `@nestjs/observe` 0.3.30 with `openTelemetry: true`, so it understands W3C trace context and can continue the browser trace. OpenTelemetry's Node SDK can also create server and outbound HTTP spans in the same trace. Do not replace the SDK's default `traceIdGenerator` unless you intentionally preserve the browser/OpenTelemetry context.

## Two exporters, two views

- NestJS Observe reports framework-aware spans and errors to the Observe hosted project. Its `otlp` option can additionally export Observe spans to an OTLP/HTTP receiver.
- OpenTelemetry's Node SDK can export its instrumented and manual spans to a configured OTLP/HTTP receiver.

NestJS Observe Cloud is the primary dashboard for this project. The Observe platform does not automatically ingest spans sent to a separate OpenTelemetry receiver; the two export paths are independent.
