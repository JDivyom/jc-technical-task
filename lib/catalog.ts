import catalog from "@/data/catalog.json";
import type { Catalog } from "@/types/catalog";

export function getCatalog(): Catalog {
  return catalog as Catalog;
}

