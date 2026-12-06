import { Injectable, OnApplicationShutdown } from "@nestjs/common";
import { stopOpenTelemetry } from "./telemetry";

@Injectable()
export class TelemetryLifecycleService implements OnApplicationShutdown {
  async onApplicationShutdown(): Promise<void> {
    await stopOpenTelemetry();
  }
}
