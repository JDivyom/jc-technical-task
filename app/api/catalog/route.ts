import { NextResponse } from "next/server";
import { getCatalog, saveCatalog } from "@/lib/catalog";
import { validateCatalog } from "@/lib/catalog-validation";
import type { Catalog } from "@/types/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getCatalog();
  return NextResponse.json(catalog, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

function isValidCatalog(input: unknown): input is Catalog {
  if (!input || typeof input !== "object") {
    return false;
  }

  const catalog = input as Catalog;
  if (!Array.isArray(catalog.categories) || typeof catalog.lastUpdated !== "string") {
    return false;
  }

  return catalog.categories.every((category) => {
    if (
      typeof category.id !== "string" ||
      typeof category.title !== "string" ||
      typeof category.description !== "string" ||
      !Array.isArray(category.products)
    ) {
      return false;
    }

    return category.products.every(
      (product) =>
        typeof product.id === "string" &&
        typeof product.name === "string" &&
        typeof product.description === "string" &&
        typeof product.image === "string"
    );
  });
}

export async function PUT(request: Request) {
  try {
    const payload = (await request.json()) as unknown;

    if (!isValidCatalog(payload)) {
      return NextResponse.json({ message: "Invalid catalog payload." }, { status: 400 });
    }

    const catalogToSave: Catalog = {
      ...payload,
      lastUpdated: new Date().toISOString().slice(0, 10)
    };

    const validation = validateCatalog(catalogToSave);
    if (!validation.isValid) {
      return NextResponse.json(
        { message: "Validation failed.", errors: validation.errors },
        { status: 400 }
      );
    }

    await saveCatalog(catalogToSave);

    return NextResponse.json({ message: "Catalog updated.", catalog: catalogToSave });
  } catch {
    return NextResponse.json({ message: "Failed to update catalog." }, { status: 500 });
  }
}
