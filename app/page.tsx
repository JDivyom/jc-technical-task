import { CategorySection } from "@/components/category-section";
import { getCatalog } from "@/lib/catalog";

export default function HomePage() {
  const catalog = getCatalog();

  return (
    <main className="page-shell">
      <header className="hero">
        <p className="hero__eyebrow">Moneybox Product Hub</p>
        <h1>Explore products by category</h1>
        <p>
          Compare product types in one place and quickly find an option that suits your
          goals.
        </p>
        <p className="hero__meta">Catalog last updated: {catalog.lastUpdated}</p>
      </header>

      {catalog.categories.map((category) => (
        <CategorySection key={category.id} category={category} />
      ))}
    </main>
  );
}

