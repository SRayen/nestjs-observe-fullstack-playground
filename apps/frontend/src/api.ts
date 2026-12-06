import type { DashboardData, Product, ProductList } from "./types";

const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE_URL = configuredBase ? configuredBase.replace(/\/$/, "") : "/api";

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { accept: "application/json" },
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload?.message === "string"
        ? payload.message
        : `API request failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export const getProducts = (query = "") => {
  const params = new URLSearchParams({ limit: "12" });
  if (query.trim()) params.set("q", query.trim());
  return apiGet<ProductList>(`/products?${params.toString()}`);
};

export const getDashboard = () => apiGet<DashboardData>("/dashboard");
export const getProduct = (id: number) => apiGet<Product>(`/products/${id}`);
