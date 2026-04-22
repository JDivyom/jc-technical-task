import { promises as fs } from "node:fs";
import path from "node:path";
import type { Catalog } from "@/types/catalog";

const catalogFilePath = path.join(process.cwd(), "data", "catalog.json");

export async function getCatalog(): Promise<Catalog> {
  const rawContent = await fs.readFile(catalogFilePath, "utf8");
  return JSON.parse(rawContent) as Catalog;
}

export async function saveCatalog(catalog: Catalog): Promise<void> {
  const content = JSON.stringify(catalog, null, 2);
  await fs.writeFile(catalogFilePath, `${content}\n`, "utf8");
}
