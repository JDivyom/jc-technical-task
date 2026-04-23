import type { Catalog } from "@/types/catalog";

export interface CatalogValidationResult {
  errors: string[];
  isValid: boolean;
}

export const PRODUCT_DESCRIPTION_MAX_LENGTH = 180;
const PRODUCT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function hasValue(value: string): boolean {
  return value.trim().length > 0;
}

export function validateCatalog(catalog: Catalog): CatalogValidationResult {
  const errors: string[] = [];

  const categoryIdCounts = new Map<string, number>();
  const categoryTitleCounts = new Map<string, number>();
  const productIdCounts = new Map<string, number>();

  for (const category of catalog.categories) {
    const categoryId = category.id.trim();
    const categoryTitle = category.title.trim().toLowerCase();

    if (!hasValue(category.id)) {
      errors.push("Each category must have a non-empty id.");
    }

    if (!hasValue(category.title)) {
      errors.push("Each category must have a non-empty title.");
    }

    categoryIdCounts.set(categoryId, (categoryIdCounts.get(categoryId) ?? 0) + 1);
    categoryTitleCounts.set(categoryTitle, (categoryTitleCounts.get(categoryTitle) ?? 0) + 1);

    for (const product of category.products) {
      const productId = product.id.trim();

      if (!hasValue(product.id)) {
        errors.push(`Category "${category.title}" contains a product with an empty id.`);
      } else if (!PRODUCT_ID_PATTERN.test(product.id.trim())) {
        errors.push(
          `Product id "${product.id}" is invalid. Use lowercase letters, numbers, and hyphens only.`
        );
      }

      if (!hasValue(product.name)) {
        errors.push(`Product "${product.id || "unknown"}" must have a non-empty name.`);
      }

      if (!hasValue(product.description)) {
        errors.push(`Product "${product.id || "unknown"}" must have a non-empty description.`);
      } else if (product.description.trim().length > PRODUCT_DESCRIPTION_MAX_LENGTH) {
        errors.push(
          `Product "${product.id || "unknown"}" description must be ${PRODUCT_DESCRIPTION_MAX_LENGTH} characters or fewer.`
        );
      }

      if (!hasValue(product.image)) {
        errors.push(`Product "${product.id || "unknown"}" must have a non-empty image path.`);
      }

      productIdCounts.set(productId, (productIdCounts.get(productId) ?? 0) + 1);
    }
  }

  for (const [id, count] of categoryIdCounts) {
    if (id && count > 1) {
      errors.push(`Duplicate category id detected: "${id}".`);
    }
  }

  for (const [title, count] of categoryTitleCounts) {
    if (title && count > 1) {
      errors.push(`Duplicate category title detected: "${title}".`);
    }
  }

  for (const [id, count] of productIdCounts) {
    if (id && count > 1) {
      errors.push(`Duplicate product id detected: "${id}".`);
    }
  }

  return {
    errors,
    isValid: errors.length === 0
  };
}
