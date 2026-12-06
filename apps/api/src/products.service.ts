import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { trace, SpanStatusCode } from "@opentelemetry/api";
import { TracerService } from "@nestjs/observe";
import {
  DummyPostList,
  DummyProduct,
  DummyProductList,
  DummyUserList,
} from "./products.types";

const otelTracer = trace.getTracer("playground.catalog");

@Injectable()
export class ProductsService {
  private readonly baseUrl = (
    process.env.DUMMYJSON_BASE_URL ?? "https://dummyjson.com"
  ).replace(/\/$/, "");

  constructor(private readonly observeTracer: TracerService) {}

  async getProducts(options: { limit?: number; query?: string } = {}) {
    return this.withOtelSpan("catalog.get-products", async () => {
      const url = new URL(`${this.baseUrl}/products`);
      url.searchParams.set("limit", String(options.limit ?? 12));
      if (options.query) url.searchParams.set("q", options.query);
      const data = await this.getJson<DummyProductList>(url);
      return data;
    }, { "catalog.operation": "list" });
  }

  async getProduct(id: number): Promise<DummyProduct> {
    return this.withOtelSpan("catalog.get-product", async () => {
      return this.getJson<DummyProduct>(new URL(`${this.baseUrl}/products/${id}`));
    }, { "catalog.product_id": id });
  }

  async getDashboard() {
    return this.observeTracer.createSpan("dashboard.aggregate", async (observeSpan) => {
      observeSpan.addTags({ source: "dummyjson", aggregation: "parallel" });

      return this.withOtelSpan("dashboard.fetch-three-resources", async () => {
        // Promise.all intentionally creates parallel outbound HTTP calls.
        const [products, users, posts] = await Promise.all([
          this.withOtelSpan("dashboard.products", () =>
            this.getJson<DummyProductList>(new URL(`${this.baseUrl}/products?limit=8`)),
          ),
          this.withOtelSpan("dashboard.users", () =>
            this.getJson<DummyUserList>(new URL(`${this.baseUrl}/users?limit=5`)),
          ),
          this.withOtelSpan("dashboard.posts", () =>
            this.getJson<DummyPostList>(new URL(`${this.baseUrl}/posts?limit=5`)),
          ),
        ]);

        return {
          products: products.products,
          users: users.users,
          posts: posts.posts,
          totals: {
            products: products.total,
            users: users.total,
            posts: posts.total,
          },
        };
      }, { "dashboard.resources": "products,users,posts" });
    });
  }

  /** Demonstrates nested, framework-native NestJS Observe spans. */
  async runObserveSpanDemo() {
    return this.observeTracer.createSpan("demo.report.generate", async (outerSpan) => {
      outerSpan.addTags({ demo: "observe-tracer-service", report: "catalog-summary" });

      const products: DummyProduct[] = await this.observeTracer.createSpan(
        "demo.report.fetch-products",
        async (span) => {
          span.addTags({ source: "DummyJSON", limit: "12" });
          const result = await this.getProducts({ limit: 12 });
          return result.products;
        },
      );

      const summary = await this.observeTracer.createSpan(
        "demo.report.calculate-summary",
        async (span) => {
          span.addTags({ productCount: String(products.length) });
          // A small deterministic CPU task makes this step visible in a trace.
          const totalValue = products.reduce((sum, product) => sum + product.price, 0);
          const averagePrice = products.length ? totalValue / products.length : 0;
          return {
            count: products.length,
            totalValue: Number(totalValue.toFixed(2)),
            averagePrice: Number(averagePrice.toFixed(2)),
          };
        },
      );

      return { summary, message: "Observe TracerService spans completed." };
    });
  }

  /** Demonstrates OpenTelemetry API spans, optionally exported by the NodeSDK over OTLP. */
  async runOpenTelemetrySpanDemo() {
    return this.withOtelSpan("demo.otel.checkout-flow", async () => {
      const product = await this.withOtelSpan(
        "demo.otel.load-featured-product",
        () => this.getProduct(1),
        { "demo.step": "load-product" },
      );

      const calculation = await this.withOtelSpan(
        "demo.otel.calculate-checkout",
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 120));
          return {
            productId: product.id,
            price: product.price,
            estimatedTax: Number((product.price * 0.19).toFixed(2)),
            total: Number((product.price * 1.19).toFixed(2)),
          };
        },
        { "demo.step": "calculate-total" },
      );

      return {
        calculation,
        message: "OpenTelemetry custom spans completed. Configure an OTLP endpoint to export traces.",
      };
    }, { "demo.flow": "checkout" });
  }

  private async getJson<T>(url: URL): Promise<T> {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `DummyJSON returned HTTP ${response.status} for ${url.pathname}`,
      );
    }

    return (await response.json()) as T;
  }

  private async withOtelSpan<T>(
    name: string,
    work: () => Promise<T>,
    attributes: Record<string, string | number | boolean> = {},
  ): Promise<T> {
    return otelTracer.startActiveSpan(name, { attributes }, async (span) => {
      try {
        const result = await work();
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.recordException(error instanceof Error ? error : String(error));
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : String(error),
        });
        throw error;
      } finally {
        span.end();
      }
    });
  }
}
