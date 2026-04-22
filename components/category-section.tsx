import type { Category } from "@/types/catalog";
import { ProductCard } from "@/components/product-card";

interface CategorySectionProps {
  category: Category;
}

export function CategorySection({ category }: CategorySectionProps) {
  return (
    <section className="category-section" aria-labelledby={`${category.id}-title`}>
      <header className="category-section__header">
        <h2 id={`${category.id}-title`}>{category.title}</h2>
        <p>{category.description}</p>
      </header>
      <div className="product-grid" role="list" aria-label={`${category.title} products`}>
        {category.products.map((product) => (
          <div role="listitem" key={product.id}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

