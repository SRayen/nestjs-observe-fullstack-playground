# Tracing guide

## 1. Browser request → NestJS → DummyJSON

1. Configure a Browser public key in `apps/frontend/.env.local`.
2. Configure the NestJS API key pair in the root `.env`.
3. Open the app and navigate to Products.
4. In Browser DevTools → Network, open `/api/products` and inspect Request Headers.
5. Expect `traceparent` and `tracestate: observe=b1` when Observe is configured.
6. Run **Parallel API calls** from the Playground. `clickSpans()` records the click/key press that caused the API calls and the requests it started.
7. Find the page view in the same Observe project and follow the browser request into NestJS.

## 2. Parallel fan-out

Call `GET /api/demo/dashboard`. The NestJS service concurrently fetches products, users, and posts. The trace should show an aggregate operation with separate outbound HTTP calls.

## 3. Simulated slow API

Call `GET /api/demo/slow?delay=3500`. NestJS waits locally for the requested duration (clamped to 0–5000 ms), creates the `demo.slow-api.simulated-latency` Observe span, and returns a fixed response. This is simulated latency, not a real upstream API, database, or network delay. Because the route makes no external call, it works without DummyJSON connectivity.

## 4. NestJS Observe manual spans

`ProductsService.runObserveSpanDemo()` uses `TracerService.createSpan()` to create an outer report span with nested fetch and calculation spans. `TracerService` is provided by `ObserveModule` and is a no-op outside an active trace.

## 5. OpenTelemetry manual spans

`ProductsService.withOtelSpan()` uses `trace.getTracer()` and `startActiveSpan()`. The callback is awaited, errors are recorded, and the span ends in `finally`.

With `OTEL_ENABLED=true` and a configured `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, the Node SDK exports HTTP/Undici auto-instrumentation and these custom spans to that OTLP/HTTP receiver. Export is optional; the spans are still exercised by the demo endpoint without a local collector.

For browser-to-backend correlation, configure the Browser and Nest applications in the same Observe project. The local Vite proxy keeps API requests same-origin; for a different API origin, configure `tracePropagationTargets` and allow `traceparent` and `tracestate` in API CORS. Confirm both headers in the browser's Network panel before looking for the joined trace in Observe Cloud.

## 6. Errors

- `/api/demo/error` throws an intentional NestJS HTTP 500 inside an OpenTelemetry span.
- The Frontend exception button throws during React render inside `ObserveErrorBoundary`.
- The `PlaygroundPage` also demonstrates a handled browser error capture for failed demo requests.

## How to read a trace

- **Trace:** the whole end-to-end operation.
- **Span:** one timed operation inside the trace.
- **Parent/child:** nested spans show which operation called another.
- **Attributes/tags:** key/value context attached to a span.
- **Propagation:** context headers connect separate services into one trace.
