import { NextResponse } from "next/server";
import { z } from "zod";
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

const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  image: z.string()
});

const categorySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  products: z.array(productSchema)
});

const catalogSchema = z.object({
  lastUpdated: z.string(),
  categories: z.array(categorySchema)
});

export async function PUT(request: Request) {
  try {
    const payload = (await request.json()) as unknown;
    const parsed = catalogSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid catalog payload.",
          errors: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        },
        { status: 400 }
      );
    }

    const catalogToSave: Catalog = {
      ...parsed.data,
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
