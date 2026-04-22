"use client";

import { useState } from "react";
import type { Catalog } from "@/types/catalog";

interface AdminCatalogEditorProps {
  initialCatalog: Catalog;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function AdminCatalogEditor({ initialCatalog }: AdminCatalogEditorProps) {
  const [catalog, setCatalog] = useState<Catalog>(initialCatalog);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  function updateCategory(
    categoryIndex: number,
    field: "title" | "description",
    value: string
  ) {
    setCatalog((current) => {
      const categories = [...current.categories];
      categories[categoryIndex] = {
        ...categories[categoryIndex],
        [field]: value,
        ...(field === "title" ? { id: slugify(value) || categories[categoryIndex].id } : {})
      };
      return { ...current, categories };
    });
  }

  function updateProduct(
    categoryIndex: number,
    productIndex: number,
    field: "name" | "description" | "image",
    value: string
  ) {
    setCatalog((current) => {
      const categories = [...current.categories];
      const products = [...categories[categoryIndex].products];
      products[productIndex] = {
        ...products[productIndex],
        [field]: value,
        ...(field === "name" ? { id: slugify(value) || products[productIndex].id } : {})
      };
      categories[categoryIndex] = { ...categories[categoryIndex], products };
      return { ...current, categories };
    });
  }

  function addCategory() {
    setCatalog((current) => ({
      ...current,
      categories: [
        ...current.categories,
        {
          id: `category-${current.categories.length + 1}`,
          title: "New Category",
          description: "Add a short category description.",
          products: []
        }
      ]
    }));
  }

  function addProduct(categoryIndex: number) {
    setCatalog((current) => {
      const categories = [...current.categories];
      const category = categories[categoryIndex];
      categories[categoryIndex] = {
        ...category,
        products: [
          ...category.products,
          {
            id: `${category.id}-product-${category.products.length + 1}`,
            name: "New Product",
            description: "Add product details for customers.",
            image: "/assets/simple_saver.svg"
          }
        ]
      };
      return { ...current, categories };
    });
  }

  async function saveChanges() {
    setIsSaving(true);
    setStatusMessage("");
    try {
      const response = await fetch("/api/catalog", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(catalog)
      });

      if (!response.ok) {
        throw new Error("Save request failed");
      }

      setStatusMessage("Catalog saved successfully.");
    } catch {
      setStatusMessage("Could not save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl rounded-xl border border-slate-300 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-2xl font-bold text-slate-800">Admin Catalog Editor</h2>
        <button
          type="button"
          onClick={addCategory}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Add Category
        </button>
      </div>

      <div className="grid gap-4">
        {catalog.categories.map((category, categoryIndex) => {
          const theme = categoryThemes[categoryIndex % categoryThemes.length];

          return (
          <article
            key={`${category.id}-${categoryIndex}`}
            className={`rounded-lg border-2 p-4 ${theme.border} ${theme.bg}`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p
                className={`m-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-white ${theme.chip}`}
              >
                Category {categoryIndex + 1}
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold text-slate-700">
                Category Title
                <input
                  value={category.title}
                  onChange={(event) =>
                    updateCategory(categoryIndex, "title", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2"
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-slate-700">
                Category Description
                <input
                  value={category.description}
                  onChange={(event) =>
                    updateCategory(categoryIndex, "description", event.target.value)
                  }
                  className="rounded-md border border-slate-300 px-3 py-2"
                />
              </label>
            </div>

            <div className="mt-3 grid gap-3">
              {category.products.map((product, productIndex) => (
                <div
                  key={`${product.id}-${productIndex}`}
                  className="rounded-md border border-slate-300 bg-white p-3"
                >
                  <div className="grid gap-2 md:grid-cols-3">
                    <label className="grid gap-1 text-sm font-semibold text-slate-700">
                      Product Name
                      <input
                        value={product.name}
                        onChange={(event) =>
                          updateProduct(categoryIndex, productIndex, "name", event.target.value)
                        }
                        className="rounded-md border border-slate-300 px-3 py-2"
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold text-slate-700">
                      Product Description
                      <input
                        value={product.description}
                        onChange={(event) =>
                          updateProduct(
                            categoryIndex,
                            productIndex,
                            "description",
                            event.target.value
                          )
                        }
                        className="rounded-md border border-slate-300 px-3 py-2"
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold text-slate-700">
                      Product Image Path
                      <input
                        value={product.image}
                        onChange={(event) =>
                          updateProduct(categoryIndex, productIndex, "image", event.target.value)
                        }
                        className="rounded-md border border-slate-300 px-3 py-2"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addProduct(categoryIndex)}
              className="mt-3 rounded-md border border-slate-700 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              Add Product
            </button>
          </article>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={saveChanges}
          disabled={isSaving}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
        <p className="m-0 text-sm text-slate-700" role="status">
          {statusMessage}
        </p>
      </div>
    </section>
  );
}
  const categoryThemes = [
    { border: "border-[#2f5f8f]", bg: "bg-[#f1f6fb]", chip: "bg-[#2f5f8f]" },
    { border: "border-[#2d6f64]", bg: "bg-[#eef8f6]", chip: "bg-[#2d6f64]" },
    { border: "border-[#6d5a2e]", bg: "bg-[#faf6ec]", chip: "bg-[#6d5a2e]" },
    { border: "border-[#6b3d79]", bg: "bg-[#f7eefb]", chip: "bg-[#6b3d79]" }
  ];

