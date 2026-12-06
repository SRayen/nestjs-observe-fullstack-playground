import { Module } from "@nestjs/common";
import { createObserveModule } from "@nestjs/observe";
import { DemoController } from "./demo.controller";
import { ProductsController } from "./products.controller";
import { DemoService } from "./demo.service";
import { ProductsService } from "./products.service";
import { TelemetryLifecycleService } from "./telemetry-lifecycle.service";

// Observe stays optional: the API and OpenTelemetry demo work without an Observe account.
export const { ObserveModule, ObserveInstrument } = createObserveModule();

const observeEnabled = Boolean(
  process.env.OBSERVE_APP_KEY && process.env.OBSERVE_APP_SECRET,
);
const observeOtlpEndpoint = process.env.OBSERVE_OTLP_ENDPOINT;

@Module({
  imports: [
    // Keep Observe first in the imports array so it initializes before other modules.
    ObserveModule.forRoot({
      enabled: observeEnabled,
      appKey: process.env.OBSERVE_APP_KEY ?? "",
      appSecret: process.env.OBSERVE_APP_SECRET ?? "",
      serviceId: "nestjs-observability-playground-api",
      openTelemetry: true,
      http: {
        ignore: ["/api/health"],
      },
      ...(observeOtlpEndpoint
        ? { otlp: { endpoint: observeOtlpEndpoint } }
        : {}),
    }),
  ],
  controllers: [ProductsController, DemoController],
  providers: [ProductsService, DemoService, TelemetryLifecycleService],
})
export class AppModule {}
