import { describe, expect, it } from "vitest";
import { getCatalog } from "@/lib/catalog";

describe("getCatalog", () => {
  it("returns at least one category with products", async () => {
    const catalog = await getCatalog();

    expect(catalog.categories.length).toBeGreaterThan(0);
    expect(catalog.categories[0].products.length).toBeGreaterThan(0);
  });
});
