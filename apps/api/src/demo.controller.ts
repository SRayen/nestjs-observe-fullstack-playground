import { Controller, Get, Query } from "@nestjs/common";
import { DemoService } from "./demo.service";

@Controller("api/demo")
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Get("slow")
  slow(@Query("delay") delay?: string) {
    const parsedDelay = delay === undefined ? 3500 : Number(delay);
    const milliseconds = Number.isFinite(parsedDelay)
      ? Math.min(Math.max(Math.trunc(parsedDelay), 0), 5000)
      : 3500;
    return this.demoService.slow(milliseconds);
  }

  @Get("dashboard")
  dashboard() {
    return this.demoService.dashboard();
  }

  @Get("observe-spans")
  observeSpans() {
    return this.demoService.observeSpans();
  }

  @Get("otel-spans")
  otelSpans() {
    return this.demoService.otelSpans();
  }

  @Get("error")
  backendError(): Promise<never> {
    return this.demoService.simulateBackendError();
  }
}
