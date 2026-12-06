import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { TracerService } from "@nestjs/observe";
import { trace } from "@opentelemetry/api";
import { ProductsService } from "./products.service";

const tracer = trace.getTracer("playground.demo-controller");

@Injectable()
export class DemoService {
  constructor(
    private readonly productsService: ProductsService,
    private readonly observeTracer: TracerService,
  ) {}

  slow(delay: number) {
    return this.observeTracer.createSpan(
      "demo.slow-api.simulated-latency",
      async (span) => {
        span.addTags({
          source: "local-simulation",
          simulatedLatencyMs: String(delay),
        });
        await new Promise<void>((resolve) => setTimeout(resolve, delay));
        return {
          requestedDelayMs: delay,
          simulatedLatencyMs: delay,
          source: "local-simulation",
          message: "Artificial latency completed without an external request.",
        };
      },
    );
  }

  dashboard() {
    return this.productsService.getDashboard();
  }

  observeSpans() {
    return this.productsService.runObserveSpanDemo();
  }

  otelSpans() {
    return this.productsService.runOpenTelemetrySpanDemo();
  }

  async simulateBackendError(): Promise<never> {
    return tracer.startActiveSpan("demo.intentional-backend-error", async (span) => {
      try {
        span.setAttribute("demo.intentional_error", true);
        span.setAttribute("demo.error_kind", "InternalServerErrorException");
        throw new InternalServerErrorException(
          "Intentional demo error: this endpoint exists to demonstrate backend error monitoring.",
        );
      } catch (error) {
        span.recordException(error instanceof Error ? error : String(error));
        throw error;
      } finally {
        span.end();
      }
    });
  }
}
