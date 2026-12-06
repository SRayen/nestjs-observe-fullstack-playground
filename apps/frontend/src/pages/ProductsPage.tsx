import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getProducts } from "../api";
import type { Product } from "../types";

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (search: string) => {
    setLoading(true);
    setError("");
    try {
      const result = await getProducts(search);
      setProducts(result.products);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(""); }, [load]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(query);
  }

  return (
    <>
      <div className="page-title-row"><div><div className="eyebrow">REAL HTTP REQUESTS</div><h1>Products explorer</h1><p>Browse a real external REST API through your NestJS backend. Every request is visible to the browser monitoring SDK.</p></div><span className="source-chip">↗ DummyJSON API</span></div>

      <form className="search-bar" onSubmit={submitSearch}>
        <span>⌕</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, e.g. phone, laptop, beauty..." aria-label="Search products" />
        <button type="submit" className="button button-primary" disabled={loading}>Search</button>
      </form>

      <div className="results-toolbar"><span>{loading ? "Loading products…" : `${products.length} products shown`}</span><span>GET /api/products</span></div>

      {error && <div className="notice notice-warning">{error}</div>}
      {loading ? <div className="product-grid">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-card" key={index}><div className="skeleton-image"/><div className="skeleton-line"/><div className="skeleton-line short"/></div>)}</div> : (
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap"><img src={product.thumbnail} alt={product.title} loading="lazy" /><span className="product-category">{product.category}</span></div>
              <div className="product-card-body"><div className="product-meta"><span>#{product.id}</span><span>★ {product.rating?.toFixed(1) ?? "—"}</span></div><h3>{product.title}</h3><p>{product.description}</p><div className="product-card-bottom"><strong>${product.price.toFixed(2)}</strong><span>{product.stock ?? "—"} in stock</span></div></div>
            </article>
          ))}
          {products.length === 0 && <div className="empty-state">No products matched that search. Try another keyword.</div>}
        </div>
      )}
    </>
  );
}
