/**
 * OpenTelemetry setup is intentionally separate from Nest bootstrap.
 * Instrumentations must be registered before Nest/Express/undici are imported.
 */
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { NodeSDK } from "@opentelemetry/sdk-node";

let sdk: NodeSDK | undefined;

export async function startOpenTelemetry(): Promise<void> {
  if (process.env.OTEL_ENABLED !== "true") {
    console.info("[otel] Disabled. Set OTEL_ENABLED=true and configure an OTLP endpoint to export traces.");
    return;
  }

  const endpoint = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
  if (!endpoint) {
    console.warn("[otel] OTEL_ENABLED=true but OTEL_EXPORTER_OTLP_TRACES_ENDPOINT is empty.");
    return;
  }

  sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter({ url: endpoint }),
    instrumentations: [
      getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-fs": { enabled: false },
      }),
    ],
  });

  await sdk.start();
  console.info(`[otel] Node SDK started. OTLP traces -> ${endpoint}`);
}

export async function stopOpenTelemetry(): Promise<void> {
  if (!sdk) return;
  try {
    await sdk.shutdown();
    console.info("[otel] Node SDK shut down.");
  } catch (error) {
    console.error("[otel] Failed to shut down cleanly:", error);
  } finally {
    sdk = undefined;
  }
}
