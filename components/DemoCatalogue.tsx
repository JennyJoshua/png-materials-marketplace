"use client";

import { useMemo, useState } from "react";
import catalogue from "@/docs/demo-catalogue-import-review.json";

type DemoProduct = (typeof catalogue.products)[number];

const products: DemoProduct[] = catalogue.products;
const categories = [...new Set(products.map((product) => product.categoryName))].sort();

function formatDemoPrice(price: string, unit: string) {
  return `PGK ${Number(price).toLocaleString("en-PG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} / ${unit}`;
}

export function DemoCatalogue() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    return products.filter((product) => {
      const matchesCategory = !category || product.categoryName === category;
      const searchableText = `${product.name} ${product.description}`.toLocaleLowerCase();
      const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  function resetFilters() {
    setQuery("");
    setCategory("");
  }

  return (
    <section className="demo-catalogue" aria-labelledby="demo-catalogue-title">
      <header className="demo-intro">
        <p className="eyebrow">Explore the catalogue</p>
        <h1 id="demo-catalogue-title">30 construction materials examples</h1>
        <p>
          Browse a sample of the kinds of materials that can be presented on the PNG
          Materials Marketplace.
        </p>
      </header>

      <aside className="demo-disclaimer" aria-label="Important demonstration notice">
        <div className="demo-disclaimer-heading">
          <span className="demo-label">DEMO CATALOGUE</span>
          <strong>Demonstration examples only — not live supplier offers</strong>
        </div>
        <ul>
          <li>Prices are illustrative examples in PGK, not supplier quotations or confirmed selling prices.</li>
          <li>Product dimensions, grades, availability and specifications may be assumptions and must be confirmed.</li>
          <li>No supplier, brand, stock level, certification or delivery promise is represented as verified.</li>
        </ul>
        <p className="demo-disclaimer-foot">
          These examples are separate from live marketplace listings. They cannot be ordered or used to submit an enquiry.
        </p>
      </aside>

      <div className="demo-filter-panel">
        <div className="demo-filter-grid">
          <label htmlFor="demo-search">
            Search examples
            <input
              id="demo-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try cement, roofing, timber…"
              autoComplete="off"
            />
          </label>
          <label htmlFor="demo-category">
            Filter by category
            <select
              id="demo-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="demo-filter-actions">
          <p className="demo-result-count" aria-live="polite">
            Showing <strong>{filteredProducts.length}</strong> of {products.length} examples
          </p>
          <button className="btn secondary" type="button" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="demo-product-grid">
          {filteredProducts.map((product) => (
            <article className="demo-product-card" key={product.demoSku}>
              <div className="demo-product-image-wrap">
                <img
                  className="demo-product-image"
                  src={product.imageUrl}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                />
                <span className="demo-card-label">DEMO</span>
              </div>
              <div className="demo-product-content">
                <p className="demo-category">{product.categoryName}</p>
                <h2>{product.name}</h2>
                <p className="demo-price">{formatDemoPrice(product.pricePGK, product.unit)}</p>
                <p className="demo-description">{product.description}</p>
                <p className="demo-sku">{product.demoSku} · Example only</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty-state demo-empty-state" role="status">
          <h2>No examples match those filters</h2>
          <p>Try a different search term or reset the filters to see all 30 examples.</p>
          <button className="btn" type="button" onClick={resetFilters}>Show all examples</button>
        </div>
      )}
    </section>
  );
}
