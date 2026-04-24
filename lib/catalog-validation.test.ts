import { describe, expect, it } from "vitest";
import { validateCatalog } from "@/lib/catalog-validation";
import type { Catalog } from "@/types/catalog";

function baseCatalog(): Catalog {
  return {
    lastUpdated: "2026-04-22",
    categories: [
      {
        id: "savings",
        title: "Savings",
        description: "Savings products",
        products: [
          {
            id: "simple-saver",
            name: "Simple Saver",
            description: "Easy access",
            image: "/assets/simple_saver.svg"
          }
        ]
      },
      {
        id: "retirement",
        title: "Retirement",
        description: "Retirement products",
        products: [
          {
            id: "personal-pension",
            name: "Personal Pension",
            description: "Long-term pension",
            image: "/assets/personal_pension.svg"
          }
        ]
      }
    ]
  };
}

describe("validateCatalog", () => {
  it("passes for a valid catalog", () => {
    const result = validateCatalog(baseCatalog());
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("fails when category ids are duplicated", () => {
    const catalog = baseCatalog();
    catalog.categories[1].id = "savings";

    const result = validateCatalog(catalog);
    expect(result.isValid).toBe(false);
    expect(result.errors.join(" ")).toContain("Duplicate category id");
  });

  it("fails when product ids are duplicated across categories", () => {
    const catalog = baseCatalog();
    catalog.categories[1].products[0].id = "simple-saver";

    const result = validateCatalog(catalog);
    expect(result.isValid).toBe(false);
    expect(result.errors.join(" ")).toContain("Duplicate product id");
  });

  it("fails when a product id is not lowercase kebab-case", () => {
    const catalog = baseCatalog();
    catalog.categories[0].products[0].id = "Simple Saver";

    const result = validateCatalog(catalog);
    expect(result.isValid).toBe(false);
    expect(result.errors.join(" ")).toContain("invalid");
  });

  it("fails when a product description exceeds max length", () => {
    const catalog = baseCatalog();
    catalog.categories[0].products[0].description = "a".repeat(181);

    const result = validateCatalog(catalog);
    expect(result.isValid).toBe(false);
    expect(result.errors.join(" ")).toContain("180");
  });

  it("allows empty optional fields like descriptions and image paths", () => {
    const catalog = baseCatalog();
    catalog.categories[0].description = "";
    catalog.categories[0].products[0].description = "";
    catalog.categories[0].products[0].image = "";

    const result = validateCatalog(catalog);
    expect(result.isValid).toBe(true);
  });
});
