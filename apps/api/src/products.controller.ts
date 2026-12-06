import { Controller, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller("api")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get("health")
  health() {
    return {
      status: "ok",
      service: "nestjs-observability-playground-api",
      timestamp: new Date().toISOString(),
      observability: {
        observeConfigured: Boolean(
          process.env.OBSERVE_APP_KEY && process.env.OBSERVE_APP_SECRET,
        ),
        openTelemetryEnabled: process.env.OTEL_ENABLED === "true",
      },
    };
  }

  @Get("products")
  getProducts(
    @Query("limit") limit?: string,
    @Query("q") query?: string,
  ) {
    const parsedLimit = Math.min(Math.max(Number(limit ?? 12) || 12, 1), 30);
    return this.productsService.getProducts({ limit: parsedLimit, query });
  }

  @Get("products/:id")
  getProduct(@Param("id", ParseIntPipe) id: number) {
    return this.productsService.getProduct(id);
  }

  @Get("dashboard")
  getDashboard() {
    return this.productsService.getDashboard();
  }
}
