import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// Load the shared monorepo .env both in dev (src/) and after build (dist/).
loadEnv({ path: resolve(__dirname, "../../../.env") });

import "reflect-metadata";
import { startOpenTelemetry } from "./telemetry";

async function bootstrap(): Promise<void> {
  // Register HTTP/fetch instrumentation before importing NestJS or its adapter.
  await startOpenTelemetry();

  const [{ NestFactory }, { AppModule, ObserveInstrument }] = await Promise.all([
    import("@nestjs/core"),
    import("./app.module"),
  ]);

  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allowed?: boolean) => void,
    ) => {
      // No credentials are used in this public demo. '*' allows requests from any origin.
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} is not allowed by CORS`), false);
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "traceparent", "tracestate"],
  });

  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, "0.0.0.0");
  console.info(`[api] Listening on http://localhost:${port}`);
}

void bootstrap().catch((error: unknown) => {
  console.error("[api] Failed to start:", error);
  process.exitCode = 1;
});
